/* Forward new visitor feedback to the owner, then delete it from the site.
   Called by tools/health.mjs every 6 hours. The notes wait in R2 under
   feedback/new/ (functions/api/feedback.js); once the email has gone, they
   are deleted, so the site keeps nothing longer than it takes to forward it.
   A failed send throws before the delete, so nothing is lost. */
import { EMAIL, sendMail } from "./mail.mjs";

const FACES = { 1: "😞 not good", 2: "😐 okay", 3: "🙂 good", 4: "😍 love it" };

function describe(n) {
  const lines = [`${n.at.slice(0, 16).replace("T", " ")} UTC · ${n.page || "?"}${n.rating ? ` · ${FACES[n.rating]}` : ""}`];
  if (n.text) lines.push(n.text.replace(/^/gm, "  "));
  if (n.contact) lines.push(`  ↩ wants a reply: ${n.contact.name ? `${n.contact.name} <${n.contact.email}>` : n.contact.email}`);
  if (n.survey) {
    const s = n.survey, list = (a) => (a?.length ? a.join(", ") : "—");
    lines.push(`  survey: here for ${list(s.brings)} · observes with ${list(s.observes)} · wants more ${list(s.missing)}${s.other ? ` · "${s.other}"` : ""}`);
  }
  return lines.join("\n");
}

export async function forwardFeedback(site, headers, dry) {
  const r = await fetch(`${site}/api/feedback`, { headers, signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!r?.ok) { console.error(`warning: could not read feedback (${r ? r.status : "unreachable"})`); return; }
  const { items } = await r.json();
  if (!items.length) return console.log("  no new feedback");

  const subject = `💬 AstroLAB feedback: ${items.length} new${items.some((n) => n.contact) ? " (someone wants a reply)" : ""}`;
  const body = items.map(describe).join("\n\n") + "\n\n(Forwarded by tools/health.mjs and now deleted from the site.)";
  console.log(`${dry ? "would send" : "sending"}: ${subject}\n${body.replace(/^/gm, "    ")}`);
  if (dry) return;
  if (!EMAIL) throw new Error("email not configured — feedback left on the site for the next run");
  sendMail(subject, body);
  const d = await fetch(`${site}/api/feedback`, { method: "DELETE", headers, body: JSON.stringify({ ids: items.map((n) => n.id) }) }).catch(() => null);
  if (!d?.ok) console.error("warning: feedback emailed but not deleted — the next run will send it again");
}
