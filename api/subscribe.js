// Vercel serverless function — called by the newsletter signup form (js/main.js).
// Adds the submitted email as a Resend contact, then sends a one-off welcome
// email with this week's gift ideas. Requires RESEND_API_KEY to be set as an
// environment variable in the Vercel project.
//
// Without a verified sending domain in Resend, the welcome email can only
// actually reach the Resend account's own email address — any other
// recipient will silently fail to send (logged, but doesn't fail the
// subscribe request itself, since adding the contact is what matters most).

import { loadCatalog, pickWeeklyIdeas, buildEmailHtml } from "./_lib/newsletter.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendWelcomeEmail(email, apiKey) {
  const from = process.env.NEWSLETTER_FROM || "CadeauPile <onboarding@resend.dev>";
  const { GIFTS, CATEGORIES } = loadCatalog();
  const ideas = pickWeeklyIdeas(GIFTS, CATEGORIES);
  const html = buildEmailHtml(ideas, { welcome: true });

  const emailRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "🎁 Bienvenue sur CadeauPile !",
      html,
    }),
  });

  if (!emailRes.ok) {
    const detail = await emailRes.text();
    throw new Error(`Resend welcome email failed (${emailRes.status}): ${detail}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const honeypot = typeof body.company === "string" ? body.company.trim() : "";

  // Honeypot field: bots tend to fill every input. Pretend success, do nothing.
  if (honeypot) {
    return res.status(200).json({ ok: true });
  }

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: "invalid_email" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Missing RESEND_API_KEY");
    return res.status(500).json({ ok: false, error: "not_configured" });
  }

  try {
    const resendRes = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    });

    if (!resendRes.ok) {
      const detail = await resendRes.text();
      console.error("Resend contact create failed", resendRes.status, detail);
      return res.status(502).json({ ok: false, error: "resend_error" });
    }

    // Awaited (not fire-and-forget): a serverless function can be frozen the
    // instant it responds, which would kill an in-flight request to Resend.
    try {
      await sendWelcomeEmail(email, apiKey);
    } catch (err) {
      console.error("Welcome email failed", err);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Subscribe error", err);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
