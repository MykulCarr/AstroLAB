/* Plain-text email to the owner through Gmail SMTP, using curl (no dependency).
   Shared by alerts.mjs (sky alerts, weekly digest) and health.mjs (site health).
   Needs SMTP_USER (sending Gmail), SMTP_PASS (a Google *app password*) and
   ALERT_TO; SMTP_URL overrides the server (default smtps://smtp.gmail.com:465). */
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";

const { SMTP_USER, SMTP_PASS, ALERT_TO } = process.env;
const SMTP_URL = process.env.SMTP_URL || "smtps://smtp.gmail.com:465";
const LOCAL_SINK = /^smtp:\/\/(localhost|127\.)/.test(SMTP_URL);   // plain SMTP is only allowed to a local test sink

export const EMAIL = Boolean(SMTP_USER && SMTP_PASS && ALERT_TO);
export { ALERT_TO };

const b64 = (s, wrap) => { const x = Buffer.from(s, "utf8").toString("base64"); return wrap ? x.replace(/(.{76})/g, "$1\r\n") : x; };

// The message goes to a temp file because curl reads its config (the password) from stdin.
// The password never appears on the command line, where any process on the runner could read it.
export function sendMail(subject, text) {
  const b = `From: AstroLAB <${SMTP_USER}>\r\nTo: ${ALERT_TO}\r\nSubject: =?UTF-8?B?${b64(subject)}?=\r\nDate: ${new Date().toUTCString()}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(text, true)}\r\n`;
  const f = `${process.env.RUNNER_TEMP || process.env.TEMP || "/tmp"}/astrolab-alert-${process.pid}.eml`;
  writeFileSync(f, b);
  try {
    execFileSync("curl", ["--silent", "--show-error", "--fail", ...(LOCAL_SINK ? [] : ["--ssl-reqd"]), "--url", SMTP_URL, "--mail-from", SMTP_USER, "--mail-rcpt", ALERT_TO, "--upload-file", f, "-K", "-"],
      { input: `user = "${SMTP_USER}:${SMTP_PASS}"\n`, stdio: ["pipe", "inherit", "inherit"] });
  } finally { unlinkSync(f); }
}
