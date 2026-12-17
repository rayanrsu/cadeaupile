// Vercel serverless function — called by the "Décris la personne" box on the
// homepage. Sends the user's free-text description to Mistral and asks it
// to invent 4-6 realistic, purchasable gift ideas that fit — deliberately
// not limited to this site's own catalog, since the point of real AI here
// is to go beyond what a fixed list can offer.
//
// Requires MISTRAL_API_KEY as an environment variable. Without it (or on
// any failure), the client falls back to the free keyword heuristic that
// searches this site's own catalog — the feature never breaks completely.
//
// The description length is capped to keep the prompt (and therefore the
// cost and abuse surface) bounded; there is no per-visitor rate limiting
// beyond that, since this project has no database to track it with — the
// Mistral account owner should set a spending cap/alert on their side.
//
// Every field Mistral returns is treated as untrusted free text and capped
// in length here; the client also renders it with textContent rather than
// innerHTML, never trusting it as markup.

const MAX_DESCRIPTION_LENGTH = 300;
const MODEL = "mistral-small-latest";
const MAX_PICKS = 6;

function sanitizeString(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

const SYSTEM_PROMPT = `Tu es un assistant qui trouve des idées cadeaux originales et réalistes, en français, pour un site qui aide les gens à trouver un cadeau rapidement.

On te donne une description libre d'une personne et/ou d'une occasion. Propose entre 4 et 6 idées de cadeaux concrètes et achetables (pas de concept vague). Ce ne sont pas forcément des idées classiques : sois créatif et pertinent, en tenant compte des goûts, de l'âge, du budget et de l'occasion mentionnés si précisés.

Pour chaque idée, donne :
- "name" : le nom du produit, précis et court (ex. "Casque audio sans fil à réduction de bruit"), jamais une marque précise ni un lien.
- "price" : un prix réaliste en euros (nombre, sans symbole).
- "icon" : un seul emoji qui représente bien l'idée.
- "why" : une phrase courte, en tutoiement, qui explique pourquoi ça correspond.

Réponds UNIQUEMENT avec un JSON valide de cette forme, rien d'autre avant ou après :
{"picks": [{"name": "...", "price": 25, "icon": "🎧", "why": "..."}, ...]}`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const body = req.body || {};
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!description) {
    return res.status(400).json({ ok: false, error: "missing_description" });
  }
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return res.status(400).json({ ok: false, error: "description_too_long" });
  }

  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    console.error("Missing MISTRAL_API_KEY");
    return res.status(500).json({ ok: false, error: "not_configured" });
  }

  try {
    const mistralRes = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Description : ${description}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
      }),
    });

    if (!mistralRes.ok) {
      const detail = await mistralRes.text();
      console.error("Mistral API call failed", mistralRes.status, detail);
      return res.status(502).json({ ok: false, error: "mistral_error" });
    }

    const data = await mistralRes.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      console.error("Mistral response had no content", JSON.stringify(data));
      return res.status(502).json({ ok: false, error: "mistral_empty_response" });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (err) {
      console.error("Mistral response was not valid JSON", content);
      return res.status(502).json({ ok: false, error: "mistral_invalid_json" });
    }

    const rawPicks = Array.isArray(parsed.picks) ? parsed.picks : [];

    const picks = rawPicks
      .map(p => {
        const name = sanitizeString(p.name, 80);
        if (!name) return null;
        const price = Number(p.price);
        return {
          name,
          price: Number.isFinite(price) && price > 0 && price < 5000 ? Math.round(price) : null,
          icon: sanitizeString(p.icon, 8) || "🎁",
          why: sanitizeString(p.why, 200),
        };
      })
      .filter(Boolean)
      .slice(0, MAX_PICKS);

    if (!picks.length) {
      return res.status(502).json({ ok: false, error: "no_valid_picks" });
    }

    return res.status(200).json({ ok: true, picks });
  } catch (err) {
    console.error("ai-search error", err);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
