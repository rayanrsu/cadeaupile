// Vercel serverless function — called by the newsletter signup form (js/main.js).
// Adds the submitted email to a Resend Audience. Requires RESEND_API_KEY and
// RESEND_AUDIENCE_ID to be set as environment variables in the Vercel project.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!apiKey || !audienceId) {
    console.error("Missing RESEND_API_KEY or RESEND_AUDIENCE_ID");
    return res.status(500).json({ ok: false, error: "not_configured" });
  }

  try {
    const resendRes = await fetch(`https://api.resend.com/audiences/${audienceId}/contacts`, {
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

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Subscribe error", err);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
