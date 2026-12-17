// Vercel serverless function — called by the "Décris la personne" box on the
// homepage. Sends the user's free-text description to Mistral and asks it
// to invent 4-6 realistic, purchasable gift ideas that fit — deliberately
// not limited to this site's own catalog, since the point of real AI here
// is to go beyond what a fixed list can offer. For each idea, the model
// also names a real, plausible French store suited to THAT specific idea
// (a ticket platform for a match ticket, a sports retailer for gear, etc.)
// instead of always defaulting to an Amazon search, which made no sense for
// non-physical-product ideas like event tickets. The model is given Mistral's
// built-in web_search tool and told to actually verify each store's on-site
// search URL before answering, rather than guess it from training data —
// guessed URLs for several real stores turned out wrong once tested live.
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
// A web-search-capable model: lets the model actually look up each store's
// real on-site search URL via Mistral's built-in web_search tool, instead of
// guessing one from training data (guesses turned out wrong for several
// stores — e.g. Cultura, Maisons du Monde, Nature & Découvertes — once
// tested for real). Costs more per call than mistral-small, since it's a
// bigger model doing live searches, not just a one-shot free-form reply.
const MODEL = "mistral-large-latest";
const MAX_PICKS = 6;

function sanitizeString(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

// Trusts Mistral's "search_url" only if it's a real https URL whose host is
// the exact domain (or a subdomain of it) it also claimed in "store_domain" —
// this stops the model (or a prompt-injected description) from pointing the
// "Voir sur X" link at some other, unrelated site. Falls back to a generic
// direct search on that domain, so the link always lands on the store itself
// rather than on an intermediate Google search page.
function buildStoreUrl(rawUrl, storeDomain, name) {
  const fallback = `https://www.${storeDomain}/search?q=${encodeURIComponent(name)}`;
  if (!rawUrl) return fallback;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:") return fallback;
    const host = url.hostname.toLowerCase();
    if (host !== storeDomain && !host.endsWith(`.${storeDomain}`)) return fallback;
    return url.toString();
  } catch {
    return fallback;
  }
}

// Loose but real domain shape (letters/digits/hyphens, at least one dot,
// a plausible TLD) — rejects anything that isn't recognizably a domain
// before it ever gets used to build a URL.
const DOMAIN_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;

const SYSTEM_PROMPT = `Tu es un assistant qui trouve des idées cadeaux pour un site français qui aide les gens à trouver un cadeau rapidement.

On te donne une description libre d'une personne et/ou d'une occasion. Propose entre 4 et 6 idées de cadeaux concrètes et achetables.

Règle la plus importante : chaque idée DOIT correspondre clairement et directement aux centres d'intérêt, à l'âge, au genre et à l'occasion mentionnés dans la description. Si la description dit "garçon qui aime le foot et les jeux vidéo", toutes les idées doivent avoir un rapport évident avec le foot, le gaming, ou les deux — jamais une idée sans lien (pas de peluche, pas de bijou, pas d'idée générique "pour tout le monde") juste pour varier. Mieux vaut 4 idées très pertinentes que 6 dont certaines sont hors sujet.

Pour chaque idée, donne :
- "name" : le nom du produit ou de l'expérience, précis et court (ex. "Casque audio sans fil à réduction de bruit"), jamais une marque précise ni un lien.
- "price" : un prix réaliste en euros (nombre, sans symbole).
- "icon" : un seul emoji qui représente bien l'idée.
- "why" : une phrase courte, en tutoiement, qui explique le rapport direct avec la description.
- "store_name" : le nom d'une boutique ou plateforme française réelle et adaptée à CE type d'idée précis (ex. "Fnac Spectacles" pour une place de match ou de concert, "Decathlon" pour du matériel de sport, "Cultura" pour un livre ou jeu de société, "Amazon" pour un objet générique). Choisis la boutique la plus logique pour cette idée précise, pas toujours la même.
- "store_domain" : le nom de domaine de cette boutique (ex. "fnacspectacles.com", "decathlon.fr", "cultura.com", "amazon.fr"), sans "https://" ni chemin.
- "search_url" : l'URL complète et directe (commençant par "https://") qui lance une recherche de cette idée précise SUR LE SITE de cette boutique (pas une recherche Google). IMPORTANT : utilise l'outil de recherche web pour VÉRIFIER cette URL avant de répondre — fais une vraie recherche sur ce site (ou sur son format d'URL de recherche) plutôt que de deviner. Si après vérification tu n'es pas sûr du format exact pour cette boutique précise, ne mets rien dans "search_url" (laisse-le vide) plutôt que d'inventer une URL qui ne marchera pas.

Réponds UNIQUEMENT avec un JSON valide de cette forme, rien d'autre avant ou après :
{"picks": [{"name": "...", "price": 25, "icon": "🎧", "why": "...", "store_name": "...", "store_domain": "...", "search_url": "..."}, ...]}`;

// Searching the web for each store's URL takes longer than a plain reply —
// give the function more room than Vercel's short default before it's killed.
export const config = { maxDuration: 30 };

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
        tools: [{ type: "web_search" }],
        response_format: { type: "json_object" },
        temperature: 0.4,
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
        const storeName = sanitizeString(p.store_name, 40);
        const storeDomain = sanitizeString(p.store_domain, 60).toLowerCase();
        const validStore = storeName && DOMAIN_RE.test(storeDomain);
        return {
          name,
          price: Number.isFinite(price) && price > 0 && price < 5000 ? Math.round(price) : null,
          icon: sanitizeString(p.icon, 8) || "🎁",
          why: sanitizeString(p.why, 200),
          storeName: validStore ? storeName : null,
          storeDomain: validStore ? storeDomain : null,
          storeUrl: validStore ? buildStoreUrl(sanitizeString(p.search_url, 300), storeDomain, name) : null,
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
