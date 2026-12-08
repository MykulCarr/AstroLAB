#!/usr/bin/env node
/**
 * prune-deploys — list and delete old Cloudflare Pages deployments.
 *
 *   node tools/prune-deploys.mjs <pages-project> [more projects] [--keep N] [--yes]
 *
 * Dry run by default: prints every deployment with its HTTP status and what
 * would happen. Add --yes to actually delete. Keeps the newest N (default 5)
 * per project, plus whatever is live in production, so rollback still works.
 * --check is the dry run that exits 1 if anything is left to prune (the
 * Projects Dashboard's maintenance check runs it).
 *
 * WHY: every `wrangler pages deploy` leaves a permanent copy at
 * https://<hash>.<project>.pages.dev, running that build's code against the
 * project's CURRENT bindings (live D1/KV). Cloudflare Access on the custom
 * domain does NOT cover those URLs. So a copy built before a project added its
 * own host guard keeps serving live data publicly, forever. The STATUS column
 * is the check: for a private app, anything but 401/403/404 on an old copy is
 * a leak; for a public site 200 is normal.
 *
 * HOW (portable to any project — copy this file, no dependencies, Node 18+):
 *  - Auth: uses $CLOUDFLARE_API_TOKEN if set, else asks wrangler for its own
 *    sign-in token (`npx wrangler auth token`). The token is held in memory
 *    and never printed. If wrangler's session expired, run `npx wrangler login`.
 *  - Account: $CLOUDFLARE_ACCOUNT_ID, else the only account the token sees.
 *  - API (v4, https://api.cloudflare.com/client/v4):
 *      GET    /accounts/{acct}/pages/projects/{proj}            → canonical_deployment.id (live prod)
 *      GET    /accounts/{acct}/pages/projects/{proj}/deployments?per_page=25&page=N
 *      DELETE /accounts/{acct}/pages/projects/{proj}/deployments/{id}
 *    `wrangler pages deployment list` only shows the newest page, so it can
 *    miss old copies — that's why this talks to the API directly.
 *  - A deployment that still has a branch alias refuses deletion; it's
 *    reported and skipped rather than forced.
 */
import { spawnSync } from 'node:child_process';

const API = 'https://api.cloudflare.com/client/v4';
const args = process.argv.slice(2);
const keepIdx = args.indexOf('--keep');
const keep = keepIdx >= 0 ? Number(args[keepIdx + 1]) : 5;
const apply = args.includes('--yes');
let leftover = 0; // deployments a dry run would delete; --check fails on any
const projects = args.filter((a, i) => !a.startsWith('--') && (keepIdx < 0 || i !== keepIdx + 1));
if (!projects.length || !(keep >= 1)) {
  console.error('usage: prune-deploys.mjs <pages-project>... [--keep N] [--yes]');
  process.exit(1);
}

function getToken() {
  if (process.env.CLOUDFLARE_API_TOKEN) return process.env.CLOUDFLARE_API_TOKEN;
  // shell:true only so Windows finds npx.cmd; the arguments are fixed strings.
  const r = spawnSync('npx wrangler auth token', { shell: true, encoding: 'utf8' });
  const token = r.stdout.trim().split(/\s+/).pop();
  if (r.status !== 0 || !token) throw new Error('No Cloudflare token — run `npx wrangler login` first.');
  return token;
}
const token = getToken();

async function cf(path, method = 'GET') {
  const res = await fetch(API + path, { method, headers: { Authorization: `Bearer ${token}` } });
  const body = await res.json().catch(() => ({}));
  if (!body.success) throw new Error(`${method} ${path}: ${JSON.stringify(body.errors ?? res.status)}`);
  return body;
}

async function accountId() {
  if (process.env.CLOUDFLARE_ACCOUNT_ID) return process.env.CLOUDFLARE_ACCOUNT_ID;
  const { result } = await cf('/accounts');
  if (result.length !== 1) throw new Error(`Token sees ${result.length} accounts — set CLOUDFLARE_ACCOUNT_ID.`);
  return result[0].id;
}

// HTTP status of a deployment URL (no redirects followed, so an Access login
// redirect shows as 302 rather than the login page's 200).
async function probe(url) {
  try {
    return (await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10_000) })).status;
  } catch {
    return 'err';
  }
}

const acct = await accountId();
for (const proj of projects) {
  const base = `/accounts/${acct}/pages/projects/${proj}`;
  const live = (await cf(base)).result.canonical_deployment?.id;

  const all = [];
  for (let page = 1; ; page++) {
    const { result, result_info } = await cf(`${base}/deployments?per_page=25&page=${page}`);
    all.push(...result);
    if (page >= (result_info?.total_pages ?? 1)) break;
  }
  all.sort((a, b) => b.created_on.localeCompare(a.created_on));

  console.log(`\n${proj}: ${all.length} deployments (keeping newest ${keep} + live)`);
  let deleted = 0;
  for (const [i, d] of all.entries()) {
    const keepIt = i < keep || d.id === live;
    const status = await probe(d.url);
    if (!keepIt && !apply) leftover++;
    let action = d.id === live ? 'keep (live)' : keepIt ? 'keep' : apply ? 'delete' : 'would delete';
    if (!keepIt && apply) {
      try {
        await cf(`${base}/deployments/${d.id}`, 'DELETE');
        deleted++;
        action = 'deleted';
      } catch (e) {
        action = `skipped: ${e.message.slice(0, 80)}`;
      }
    }
    console.log(`  ${d.created_on.slice(0, 10)}  ${d.environment.padEnd(10)} ${String(status).padEnd(4)} ${d.url}  ${action}`);
  }
  if (apply) console.log(`  → deleted ${deleted}`);
}
if (!apply) console.log('\nDry run — nothing deleted. Add --yes to delete.');
if (args.includes('--check') && leftover) process.exit(1);
