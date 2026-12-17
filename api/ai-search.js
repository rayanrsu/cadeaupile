// Vercel serverless function — called by the "Décris la personne" box on the
// homepage. Sends the user's free-text description, plus a compact version
// of the whole catalog, to Mistral's API, and asks it to pick the best
// matching gift ids with a short "why".
//
// Requires MISTRAL_API_KEY as an environment variable. Without it (or on
// any failure), this returns a clear error and the client falls back to the
// free keyword heuristic — it never leaves the feature fully broken.
//
// The description length is capped to keep the prompt (and therefore the
// cost and abuse surface) bounded; there is no per-visitor rate limiting
// beyond that, since this project has no database to track it with — the
// Mistral account owner should set a spending cap/alert on their side.

import { loadCatalog } from "./_lib/newsletter.js";

const MAX_DESCRIPTION_LENGTH = 300;
const MODEL = "mistral-small-latest";

// Grouped by category and encoded as [id, name, price, who] tuples instead
// of repeating field names per item — cuts the payload roughly in half
// compared to an array of objects, which matters since this gets sent on
// every request (≈20k tokens for the full 1500-item catalog this way).
function compactCatalog(GIFTS) {
  const grouped = {};
  GIFTS.forEach(g => {
    (grouped[g.category] ||= []).push([g.id, g.name, g.price, g.who]);
  });
  return grouped;
}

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
    const { GIFTS } = loadCatalog();
    const catalog = compactCatalog(GIFTS);

    const systemPrompt = `Tu aides à choisir des idées cadeaux. On te donne une description libre d'une personne/occasion, et un catalogue JSON du magasin : un objet où chaque clé est une catégorie, et la valeur une liste d'idées sous la forme [id, nom, prix_en_euros, pour_qui].

Choisis entre 4 et 6 idées du catalogue qui correspondent le mieux à la description. Tu DOIS seulement utiliser des ids qui existent réellement dans le catalogue fourni — n'invente jamais d'idée ni d'id. Pour chaque choix, donne une explication très courte (une phrase, en français, tutoiement) de pourquoi ça correspond.

Réponds UNIQUEMENT avec un JSON valide de cette forme, rien d'autre avant ou après :
{"picks": [{"id": 123, "why": "..."}, ...]}`;

    const userPrompt = `Description : ${description}\n\nCatalogue (JSON) :\n${JSON.stringify(catalog)}`;

    const mistralRes = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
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
    const giftById = new Map(GIFTS.map(g => [g.id, g]));

    const picks = rawPicks
      .map(p => {
        const gift = giftById.get(Number(p.id));
        if (!gift) return null;
        return {
          id: gift.id,
          name: gift.name,
          price: gift.price,
          icon: gift.icon,
          why: typeof p.why === "string" ? p.why.slice(0, 200) : "",
        };
      })
      .filter(Boolean)
      .slice(0, 6);

    if (!picks.length) {
      return res.status(502).json({ ok: false, error: "no_valid_picks" });
    }

    return res.status(200).json({ ok: true, picks });
  } catch (err) {
    console.error("ai-search error", err);
    return res.status(500).json({ ok: false, error: "server_error" });
  }
}
