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

import { loadCatalog, pickWeeklyIdeas, buildEmailHtml } from "./_lib/newsletter.js";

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
    const html = buildEmailHtml(ideas, { welcome: false });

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
