import "server-only";
import { createTranslator } from "next-intl";
import { getSite } from "@/lib/site";
import { isLocale } from "@/i18n/routing";
import { isLocal } from "./env";

type Mail = { to: string; subject: string; heading: string; lines: string[]; code?: string; button?: { label: string; url: string }; attachment?: { filename: string; content: Buffer } };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function send(m: Mail) {
  const site = await getSite();
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (!isLocal) throw new Error("RESEND_API_KEY is required in production.");
    console.log(
      `\n──────── email (not sent: no RESEND_API_KEY) ────────\nTo:      ${m.to}\nSubject: ${m.subject}\n${m.lines.join("\n")}` +
        `${m.code ? `\nCODE:    ${m.code}` : ""}${m.button ? `\nLINK:    ${m.button.url}` : ""}${m.attachment ? `\nFILE:    ${m.attachment.filename}` : ""}\n─────────────────────────────────────────────────────\n`,
    );
    return;
  }
  const html = `<div style="background:#f5f3ee;padding:24px;font-family:Arial,sans-serif;color:#1b1f1c"><div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:28px">
<p style="margin:0 0 16px;font-weight:700;color:#1f6b45">${esc(site.name)}</p><h1 style="margin:0 0 12px;font-size:22px">${esc(m.heading)}</h1>
${m.lines.map((l) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.6">${esc(l)}</p>`).join("")}
${m.code ? `<p style="margin:16px 0;font-size:32px;font-weight:700;letter-spacing:8px">${m.code}</p>` : ""}
${m.button ? `<p style="margin:20px 0 4px"><a href="${esc(m.button.url)}" style="background:#1f6b45;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700">${esc(m.button.label)}</a></p>` : ""}
</div></div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: m.to,
      subject: m.subject,
      html,
      text: [m.heading, ...m.lines, m.code, m.button?.url].filter(Boolean).join("\n\n"),
      attachments: m.attachment && [{ filename: m.attachment.filename, content: m.attachment.content.toString("base64") }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

async function mailText(lang: string) {
  const locale = isLocale(lang) ? lang : "en";
  const messages = (await import(`../messages/${locale}.json`)).default as typeof import("../messages/en.json");
  return createTranslator({ locale, messages, namespace: "emails" });
}

export async function sendCode(to: string, code: string, lang = "en") {
  const t = await mailText(lang);
  await send({ to, subject: t("codeSubject", { code }), heading: t("codeHeading"), lines: [t("codeBody")], code });
}

export async function sendResetLink(to: string, url: string, lang = "en") {
  const t = await mailText(lang);
  await send({ to, subject: t("resetSubject"), heading: t("resetSubject"), lines: [t("resetBody")], button: { label: t("resetButton"), url } });
}

export async function sendReceipt(to: string, lang: string, d: { name: string; amount: string; drive: string; trackUrl: string; filename: string; pdf: Buffer }) {
  const t = await mailText(lang);
  await send({
    to,
    subject: t("receiptSubject", { amount: d.amount }),
    heading: t("receiptHeading", { name: d.name }),
    lines: [t("receiptBody", { amount: d.amount, drive: d.drive })],
    button: { label: t("receiptButton"), url: d.trackUrl },
    attachment: { filename: d.filename, content: d.pdf },
  });
}

export async function sendCelebrationUpdate(to: string, d: { name: string; status: "approved" | "declined" | "in_poll"; note: string }, lang = "en") {
  const t = await mailText(lang);
  await send({ to, subject: t(`celebrate_${d.status}`), heading: t("celebrateHello", { name: d.name }), lines: [t(`celebrate_${d.status}`), d.note].filter(Boolean) });
}

export async function sendNote(to: string, lang: string, kind: "pledge" | "volunteer" | "celebrate", d: { name: string; detail: string }) {
  const t = await mailText(lang);
  await send({ to, subject: t(`${kind}Subject`), heading: t("noteHeading", { name: d.name }), lines: [d.detail, t(`${kind}Body`)] });
}
