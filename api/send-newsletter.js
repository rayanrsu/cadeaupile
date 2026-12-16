// Vercel serverless function — triggered weekly by the cron job defined in
// vercel.json. Picks one gift idea per category and sends it as a Resend
// Broadcast to the newsletter segment.
//
// Requires RESEND_API_KEY (same as api/subscribe.js) and RESEND_SEGMENT_ID —
// the id of the Resend segment (under Public > Segments) to send to.
// NEWSLETTER_FROM is optional — defaults to the Resend test sender, which can
// only deliver to the Resend account's own email. Once a custom domain is
// verified in Resend, set NEWSLETTER_FROM to an address on that domain
// (e.g. "CadeauPile <newsletter@tondomaine.fr>") to send to real subscribers.
//
// If CRON_SECRET is set, requests must carry "Authorization: Bearer <value>" —
// this is how Vercel Cron authenticates its own calls once that env var exists.
// Without CRON_SECRET set, this endpoint has NO protection: set it.

import fs from "fs";
import path from "path";

const SITE_URL = "https://cadeaupile.vercel.app";

function loadCatalog() {
  const src = fs.readFileSync(path.join(process.cwd(), "js", "data.js"), "utf8");
  return new Function(src + "; return { GIFTS, CATEGORIES };")();
}

function pickWeeklyIdeas(GIFTS, CATEGORIES) {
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

function buildEmailHtml(ideas) {
  const rows = ideas.map(giftRowHtml).join("\n");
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
              <div style="font-family:Arial,sans-serif;font-size:14px;color:#ffffff;opacity:.9;margin-top:4px;">Quelques idées cadeaux de la semaine</div>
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
                Tu reçois cet email car tu es inscrit·e à la newsletter CadeauPile.
                <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#6B6560;">Se désinscrire</a>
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

export default async function handler(req, res) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.authorization !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ ok: false, error: "unauthorized" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const segmentId = process.env.RESEND_SEGMENT_ID;
  if (!apiKey || !segmentId) {
    console.error("Missing RESEND_API_KEY or RESEND_SEGMENT_ID");
    return res.status(500).json({ ok: false, error: "not_configured" });
  }
  const from = process.env.NEWSLETTER_FROM || "CadeauPile <onboarding@resend.dev>";

  try {
    const { GIFTS, CATEGORIES } = loadCatalog();
    const ideas = pickWeeklyIdeas(GIFTS, CATEGORIES);
    const html = buildEmailHtml(ideas);

    const createRes = await fetch("https://api.resend.com/broadcasts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        segment_id: segmentId,
        from,
        subject: "🎁 Les idées cadeaux de la semaine",
        html,
      }),
    });

    if (!createRes.ok) {
      const detail = await createRes.text();
      console.error("Resend broadcast create failed", createRes.status, detail);
      return res.status(502).json({ ok: false, error: "resend_create_error" });
    }

    const created = await createRes.json();
    const sendRes = await fetch(`https://api.resend.com/broadcasts/${created.id}/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!sendRes.ok) {
      const detail = await sendRes.text();
      console.error("Resend broadcast send failed", sendRes.status, detail);
      return res.status(502).json({ ok: false, error: "resend_send_error" });
    }

    return res.status(200).json({ ok: true, broadcastId: created.id, ideaCount: ideas.length });
  } catch (err) {
    console.error("send-newsletter error", err);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
