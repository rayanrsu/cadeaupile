// Shared helpers for building the newsletter email, used by both
// api/subscribe.js (welcome email on signup) and api/send-newsletter.js
// (weekly broadcast). Prefixed folder (_lib) so Vercel doesn't treat this
// as its own route.

import fs from "fs";
import path from "path";

export const SITE_URL = "https://cadeaupile.vercel.app";

export function loadCatalog() {
  const src = fs.readFileSync(path.join(process.cwd(), "js", "data.js"), "utf8");
  return new Function(src + "; return { GIFTS, CATEGORIES };")();
}

export function pickWeeklyIdeas(GIFTS, CATEGORIES) {
  return CATEGORIES
    .map(cat => {
      const items = GIFTS.filter(g => g.category === cat.name);
      if (!items.length) return null;
      return items[Math.floor(Math.random() * items.length)];
    })
    .filter(Boolean);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function giftRowHtml(gift) {
  const name = escapeHtml(gift.name);
  const url = `${SITE_URL}/?gift=${gift.id}`;
  return `
  <tr>
    <td style="padding:14px 0;border-bottom:1px solid #EDE9E4;">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
        <tr>
          <td style="font-size:24px;width:40px;vertical-align:top;">${gift.icon}</td>
          <td style="padding-left:12px;">
            <div style="font-family:Arial,sans-serif;font-size:16px;font-weight:600;color:#1F1D1B;">${name}</div>
            <div style="font-family:Arial,sans-serif;font-size:14px;color:#C73A26;margin-top:2px;">≈ ${gift.price} €</div>
            <a href="${url}" style="display:inline-block;margin-top:8px;font-family:Arial,sans-serif;font-size:13.5px;font-weight:600;color:#C73A26;text-decoration:none;">Voir l'idée →</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
}

export function buildEmailHtml(ideas, { welcome = false } = {}) {
  const rows = ideas.map(giftRowHtml).join("\n");
  const subtitle = welcome
    ? "Bienvenue ! Voici quelques idées pour commencer"
    : "Quelques idées cadeaux de la semaine";
  // The {{{RESEND_UNSUBSCRIBE_URL}}} merge tag only resolves on a real
  // Broadcast send — on a one-off transactional email (the welcome email),
  // it's left as literal unparsed text, so it can't be used there.
  const unsubscribeLine = welcome
    ? `Tu reçois cet email car tu viens de t'inscrire à la newsletter CadeauPile. Tu pourras te désinscrire directement depuis les prochains emails.`
    : `Tu reçois cet email car tu es inscrit·e à la newsletter CadeauPile. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#6B6560;">Se désinscrire</a>`;
  return `<!doctype html>
<html lang="fr">
<body style="margin:0;padding:0;background:#FAF8F5;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#FAF8F5;padding:24px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" role="presentation" style="background:#ffffff;border-radius:16px;overflow:hidden;max-width:560px;width:100%;">
          <tr>
            <td style="background:#C73A26;padding:24px 28px;">
              <div style="font-family:Arial,sans-serif;font-size:20px;font-weight:700;color:#ffffff;">🎁 CadeauPile</div>
              <div style="font-family:Arial,sans-serif;font-size:14px;color:#ffffff;opacity:.9;margin-top:4px;">${subtitle}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 28px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                ${rows}
              </table>
              <div style="text-align:center;margin-top:24px;">
                <a href="${SITE_URL}/" style="display:inline-block;background:#C73A26;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:600;font-size:15px;padding:12px 24px;border-radius:8px;">Voir toutes les idées</a>
              </div>
              <div style="text-align:center;margin-top:20px;font-family:Arial,sans-serif;font-size:12px;color:#6B6560;">
                ${unsubscribeLine}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
