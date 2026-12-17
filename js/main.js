(() => {

  function budgetBucket(price) {
    if (price < 10) return "moins de 10 €";
    if (price <= 20) return "10 à 20 €";
    if (price <= 30) return "20 à 30 €";
    if (price <= 50) return "30 à 50 €";
    if (price <= 75) return "50 à 75 €";
    if (price <= 100) return "75 à 100 €";
    if (price <= 150) return "100 à 150 €";
    return "plus de 150 €";
  }

  const CATALOG_COUNT = GIFTS.length;

  const TWEMOJI_BASE = "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/";

  function parseEmoji(el) {
    if (window.twemoji && el) window.twemoji.parse(el, { folder: "svg", ext: ".svg", base: TWEMOJI_BASE });
  }

  const FAVS_KEY = "cadeaupile:favs";

  function loadFavs() {
    try { return JSON.parse(localStorage.getItem(FAVS_KEY)) || {}; }
    catch { return {}; }
  }

  function saveFavs(favs) {
    try { localStorage.setItem(FAVS_KEY, JSON.stringify(favs)); }
    catch { /* private browsing or storage disabled: favorites just won't persist */ }
  }

  const sharedFavParam = new URLSearchParams(location.search).get("favs");
  const sharedFavIndices = sharedFavParam
    ? new Set(sharedFavParam.split(",").map(Number).filter(n => Number.isInteger(n)))
    : null;

  const catParam = new URLSearchParams(location.search).get("cat");
  const initialCategory = catParam && CATEGORIES.some(c => c.name === catParam) ? catParam : null;

  const giftParam = new URLSearchParams(location.search).get("gift");
  const initialGift = giftParam !== null && /^\d+$/.test(giftParam)
    ? GIFTS.find(g => g.id === Number(giftParam)) || null
    : null;

  function isGiftFavorite(gift, favs) {
    return sharedFavIndices ? sharedFavIndices.has(gift.id) : (favs[gift.name] ?? !!gift.fav);
  }

  function renderGiftCard(gift, favs, openGiftModal) {
    const isFav = isGiftFavorite(gift, favs);
    const card = document.createElement("article");
    card.className = "gift-card";
    card.dataset.index = gift.id;
    card.dataset.budget = budgetBucket(gift.price);
    card.dataset.who = gift.who;
    card.dataset.occ = gift.occ;
    card.dataset.category = gift.category;
    card.dataset.gender = gift.gender || "Mixte";
    card.dataset.fav = isFav ? "true" : "false";
    card.innerHTML = `
      <div class="gift-image ${gift.swatch}">
        <span class="gift-icon">${gift.icon}</span>
        <button class="fav-btn${isFav ? " active" : ""}" aria-label="Ajouter aux favoris" aria-pressed="${isFav ? "true" : "false"}">♥</button>
      </div>
      <div class="gift-body">
        <h3 class="gift-name">${gift.name}</h3>
        <div class="gift-price">≈ ${gift.price} €</div>
        <div class="gift-tags">
          <span class="tag-who">${gift.who}</span>
          <span class="tag-occ">${gift.occ}</span>
        </div>
        <button class="gift-cta" type="button">Voir l'idée</button>
      </div>
    `;
    const favBtn = card.querySelector(".fav-btn");
    favBtn.addEventListener("click", () => {
      const active = favBtn.classList.toggle("active");
      favBtn.setAttribute("aria-pressed", active ? "true" : "false");
      card.dataset.fav = active ? "true" : "false";
      favs[gift.name] = active;
      saveFavs(favs);
      document.dispatchEvent(new Event("cadeaupile:favchange"));
    });
    card.querySelector(".gift-cta").addEventListener("click", () => openGiftModal(gift));
    parseEmoji(card.querySelector(".gift-icon"));
    return card;
  }

  function buildCategoryGrid() {
    const grid = document.getElementById("cat-grid");
    const frag = document.createDocumentFragment();

    CATEGORIES.forEach(cat => {
      const tile = document.createElement("a");
      tile.href = CATEGORY_PAGES[cat.name] || "#idees";
      tile.className = "cat-tile";
      tile.dataset.category = cat.name;
      tile.innerHTML = `
        <span class="cat-bg ${cat.swatch}"></span>
        <span class="cat-overlay"></span>
        <span class="cat-icon">${cat.icon}</span>
        <span class="cat-name">${cat.name}</span>
      `;
      parseEmoji(tile.querySelector(".cat-icon"));
      frag.appendChild(tile);
    });

    grid.appendChild(frag);
  }

  function setupHeaderShadow() {
    const header = document.getElementById("site-header");
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function setupMobileMenu() {
    const btn = document.getElementById("menu-btn");
    const nav = document.getElementById("nav-mobile");

    const closeMenu = () => {
      nav.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    };

    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
    window.addEventListener("resize", () => { if (window.innerWidth >= 860) closeMenu(); });
  }

  function normalizeText(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function setupFilters(openGiftModal) {
    const grid = document.getElementById("gift-grid");
    const resultLine = document.getElementById("result-line");
    const emptyState = document.getElementById("gift-grid-empty");
    const activeCategoryBadge = document.getElementById("active-category");
    const activeCategoryLabel = document.getElementById("active-category-label");
    const searchInput = document.getElementById("keyword-search");
    const seeAllLink = document.getElementById("see-all-link");
    const favoritesToggle = document.getElementById("favorites-toggle");
    const shareFavoritesBtn = document.getElementById("share-favorites");
    const rows = ["budget", "who", "gender", "occ"];
    const PREVIEW_LIMIT = 6;
    const favs = loadFavs();
    let activeCategory = null;
    let showAll = false;
    let favoritesOnly = false;

    const selectedByRow = row =>
      Array.from(document.querySelectorAll(`.filter-chips[data-row="${row}"] .chip.selected`))
        .map(chip => chip.dataset.value);

    const setActiveCategory = category => {
      activeCategory = category;
      document.querySelectorAll(".cat-tile").forEach(tile => {
        tile.classList.toggle("active", tile.dataset.category === activeCategory);
      });
      activeCategoryBadge.style.display = activeCategory ? "" : "none";
      activeCategoryLabel.textContent = activeCategory ? `Catégorie : ${activeCategory}` : "";
      applyFilters();
    };

    const applyFilters = () => {
      const selections = rows.map(row => ({ row, values: selectedByRow(row) }));
      const keyword = normalizeText(searchInput.value.trim());
      const nSel = selections.reduce((total, { values }) => total + values.length, 0)
        + (activeCategory ? 1 : 0) + (keyword ? 1 : 0);

      const matchingGifts = GIFTS.filter(gift => {
        const valuesByRow = {
          budget: budgetBucket(gift.price),
          who: gift.who,
          gender: gift.gender || "Mixte",
          occ: gift.occ,
        };
        const matchesChips = selections.every(({ row, values }) =>
          values.length === 0 || values.includes(valuesByRow[row])
        );
        const matchesCategory = !activeCategory || gift.category === activeCategory;
        const matchesKeyword = !keyword || normalizeText(gift.name).includes(keyword);
        const matchesFavorites = !favoritesOnly || isGiftFavorite(gift, favs);
        return matchesChips && matchesCategory && matchesKeyword && matchesFavorites;
      });

      const visibleCount = matchingGifts.length;
      const shownCount = showAll ? visibleCount : Math.min(visibleCount, PREVIEW_LIMIT);
      grid.innerHTML = "";
      const frag = document.createDocumentFragment();
      matchingGifts.slice(0, shownCount).forEach(gift => {
        frag.appendChild(renderGiftCard(gift, favs, openGiftModal));
      });
      grid.appendChild(frag);

      const hasMore = !showAll && visibleCount > PREVIEW_LIMIT;
      seeAllLink.style.display = hasMore ? "" : "none";

      emptyState.style.display = visibleCount === 0 ? "" : "none";
      if (visibleCount === 0) {
        emptyState.textContent = favoritesOnly
          ? "Tu n'as pas encore de favoris — clique sur le ♥ d'une idée pour l'ajouter ici."
          : "Aucune idée ne correspond à ces filtres pour l'instant — essaie d'en retirer un.";
      }
      const verb = visibleCount > 1 ? "correspondent" : "correspond";
      const shownNote = hasMore ? ` (${shownCount} affichées)` : "";
      const base = nSel > 0
        ? `${CATALOG_COUNT} idées dans notre catalogue · ${visibleCount} ${verb} à tes filtres`
        : `${CATALOG_COUNT} idées dans notre catalogue`;
      resultLine.textContent = base + shownNote;
    };

    document.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const selected = chip.classList.toggle("selected");
        chip.setAttribute("aria-pressed", selected ? "true" : "false");
        showAll = false;
        applyFilters();
      });
    });

    document.querySelectorAll(".cat-tile").forEach(tile => {
      tile.addEventListener("click", e => {
        e.preventDefault();
        showAll = false;
        setActiveCategory(activeCategory === tile.dataset.category ? null : tile.dataset.category);
        document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
      });
    });

    document.getElementById("clear-category").addEventListener("click", () => {
      showAll = false;
      setActiveCategory(null);
    });

    searchInput.addEventListener("input", () => { showAll = false; applyFilters(); });

    favoritesToggle.addEventListener("click", () => {
      favoritesOnly = !favoritesOnly;
      favoritesToggle.setAttribute("aria-pressed", favoritesOnly ? "true" : "false");
      shareFavoritesBtn.style.display = favoritesOnly ? "" : "none";
      showAll = false;
      applyFilters();
      document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
    });

    shareFavoritesBtn.addEventListener("click", () => {
      const indices = GIFTS.filter(gift => isGiftFavorite(gift, favs)).map(gift => gift.id);
      if (!indices.length) return;
      const url = `${location.origin}${location.pathname}?favs=${indices.join(",")}`;
      const original = shareFavoritesBtn.textContent;
      navigator.clipboard.writeText(url)
        .then(() => { shareFavoritesBtn.textContent = "Lien copié ✓"; })
        .catch(() => { shareFavoritesBtn.textContent = url; })
        .finally(() => { setTimeout(() => { shareFavoritesBtn.textContent = original; }, 2500); });
    });

    document.addEventListener("cadeaupile:favchange", () => applyFilters());

    document.querySelector(".cta-btn").addEventListener("click", () => {
      document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
    });

    seeAllLink.addEventListener("click", e => {
      e.preventDefault();
      showAll = true;
      applyFilters();
    });

    if (sharedFavIndices) {
      document.querySelectorAll(".chip.selected").forEach(chip => {
        chip.classList.remove("selected");
        chip.setAttribute("aria-pressed", "false");
      });
      favoritesOnly = true;
      favoritesToggle.setAttribute("aria-pressed", "true");
      shareFavoritesBtn.style.display = "none";
      document.getElementById("shared-favorites-banner").style.display = "";
    }

    if (initialCategory) {
      document.querySelectorAll(".chip.selected").forEach(chip => {
        chip.classList.remove("selected");
        chip.setAttribute("aria-pressed", "false");
      });
      setActiveCategory(initialCategory);
    } else {
      applyFilters();
    }

    document.querySelectorAll(".chip.selected").forEach(chip => {
      const row = chip.closest(".filter-chips");
      if (row && row.scrollWidth > row.clientWidth) {
        row.scrollLeft = chip.offsetLeft - row.offsetLeft;
      }
    });
  }

  // Best-known direct search URL for each store used in CATEGORY_STORES,
  // so "Voir sur [Store]" lands on that store's own search results instead
  // of going through an intermediate Google "site:" search. Falls back to
  // a generic /search?q= on the store's domain for any store not listed
  // here (keeps working even if a pattern below turns out wrong or a store
  // changes its URL scheme — just slightly less precise).
  const STORE_SEARCH_PATTERNS = {
    "boulanger.com": query => `https://www.boulanger.com/resultats?tr=${query}`,
    "cultura.com": query => `https://www.cultura.com/search/results.html?search_query=${query}`,
    "natureetdecouvertes.com": query => `https://www.natureetdecouvertes.com/?query=${query}`,
    "maisonsdumonde.com": query => `https://www.maisonsdumonde.com/FR/fr/q/${query}`,
    "action.com": query => `https://www.action.com/fr-fr/search?q=${query}`,
    "nike.com": query => `https://www.nike.com/fr/w?q=${query}`,
  };

  function buildStoreSearchUrl(domain, name) {
    const query = encodeURIComponent(name);
    const pattern = STORE_SEARCH_PATTERNS[domain];
    return pattern ? pattern(query) : `https://www.${domain}/search?q=${query}`;
  }

  function setupGiftModal() {
    const overlay = document.getElementById("gift-modal");
    const titleEl = document.getElementById("modal-title");
    const priceEl = document.getElementById("modal-price");
    const whoEl = document.getElementById("modal-who");
    const occEl = document.getElementById("modal-occ");
    const imageEl = document.getElementById("modal-image");
    const iconEl = document.getElementById("modal-icon");
    const amazonLink = document.getElementById("modal-buy-amazon");
    const storeLink = document.getElementById("modal-buy-store");
    const shoppingLink = document.getElementById("modal-buy-shopping");
    const similarWrap = document.getElementById("modal-similar");
    const similarList = document.getElementById("modal-similar-list");
    const shareBtn = document.getElementById("modal-share");
    let lastFocused = null;
    let currentGift = null;

    const close = () => {
      overlay.style.display = "none";
      if (lastFocused) lastFocused.focus();
    };

    const open = gift => {
      currentGift = gift;
      lastFocused = document.activeElement;
      titleEl.textContent = gift.name;
      priceEl.textContent = `≈ ${gift.price} €`;
      whoEl.textContent = gift.who;
      occEl.textContent = gift.occ;
      imageEl.className = `modal-image ${gift.swatch}`;
      iconEl.textContent = gift.icon;
      parseEmoji(iconEl);
      const query = encodeURIComponent(gift.name);
      amazonLink.href = `https://www.amazon.fr/s?k=${query}`;
      shoppingLink.href = `https://www.google.com/search?tbm=shop&q=${query}`;
      const store = CATEGORY_STORES[gift.category];
      storeLink.textContent = store.name;
      storeLink.href = buildStoreSearchUrl(store.domain, gift.name);

      const similar = GIFTS
        .filter(g => g.category === gift.category && g.name !== gift.name)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      similarList.innerHTML = "";
      similar.forEach(g => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "modal-similar-item";
        item.innerHTML = `
          <span class="modal-similar-icon">${g.icon}</span>
          <span class="modal-similar-name">${g.name}</span>
          <span class="modal-similar-price">≈ ${g.price} €</span>
        `;
        parseEmoji(item.querySelector(".modal-similar-icon"));
        item.addEventListener("click", () => open(g));
        similarList.appendChild(item);
      });
      similarWrap.style.display = similar.length ? "" : "none";

      overlay.style.display = "flex";
      document.getElementById("modal-close").focus();
    };

    overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
    document.getElementById("modal-close").addEventListener("click", close);
    shareBtn.addEventListener("click", () => {
      if (!currentGift) return;
      const url = `${location.origin}${location.pathname}?gift=${currentGift.id}#idees`;
      const original = shareBtn.textContent;
      navigator.clipboard.writeText(url)
        .then(() => {
          shareBtn.textContent = "✓";
          shareBtn.classList.add("copied");
        })
        .catch(() => { window.prompt("Copie ce lien :", url); })
        .finally(() => {
          setTimeout(() => { shareBtn.textContent = original; shareBtn.classList.remove("copied"); }, 2000);
        });
    });
    document.addEventListener("keydown", e => {
      if (overlay.style.display === "none") return;
      if (e.key === "Escape") { close(); return; }
      if (e.key !== "Tab") return;

      const focusable = Array.from(overlay.querySelectorAll("a[href], button"))
        .filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    return open;
  }

  function setupProposerForm() {
    const form = document.getElementById("proposer-form");
    const errorEl = document.getElementById("proposer-error");
    const successEl = document.getElementById("proposer-success");
    const submitBtn = form.querySelector(".proposer-submit");

    form.addEventListener("submit", e => {
      e.preventDefault();
      errorEl.style.display = "none";
      submitBtn.disabled = true;

      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(res => {
          if (!res.ok) throw new Error("network");
          form.style.display = "none";
          successEl.style.display = "block";
        })
        .catch(() => {
          errorEl.style.display = "block";
          submitBtn.disabled = false;
        });
    });
  }

  function setupNewsletterForm() {
    const form = document.getElementById("newsletter-form");
    if (!form) return;
    const errorEl = document.getElementById("newsletter-error");
    const successEl = document.getElementById("newsletter-success");
    const submitBtn = form.querySelector(".newsletter-submit");
    const emailInput = document.getElementById("newsletter-email");
    const honeypot = form.querySelector('[name="company"]');

    form.addEventListener("submit", e => {
      e.preventDefault();
      errorEl.style.display = "none";
      submitBtn.disabled = true;

      fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput.value.trim(), company: honeypot.value }),
      })
        .then(res => {
          if (!res.ok) throw new Error("network");
          form.style.display = "none";
          successEl.style.display = "block";
        })
        .catch(() => {
          errorEl.style.display = "block";
          submitBtn.disabled = false;
        });
    });
  }

  // "Décris la personne" tries a real AI call first (api/ai-search.js) and
  // falls back to a free, offline keyword heuristic — reusing the existing
  // chip/category/search filters by simulating clicks on them, so it stays
  // in sync with applyFilters() for free instead of duplicating its logic —
  // whenever the AI call fails or isn't configured.
  function setupSmartSearch() {
    const form = document.getElementById("smart-search-form");
    if (!form) return;
    const input = document.getElementById("smart-search-input");
    const feedbackEl = document.getElementById("smart-search-feedback");
    const aiLoadingEl = document.getElementById("ai-search-loading");
    const aiResultsEl = document.getElementById("ai-search-results");
    const aiHintEl = document.getElementById("ai-search-hint");
    const submitBtn = form.querySelector(".smart-search-btn");
    let applyingSmartSearch = false;

    // These picks are the model's own invented ideas, not necessarily items
    // from GIFTS — built with createElement/textContent throughout (never
    // innerHTML) since every field is untrusted free text from an LLM that
    // processed the visitor's own input.
    function makeAIPickLink(label, href) {
      const a = document.createElement("a");
      a.className = "ai-search-pick-link";
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer nofollow";
      a.textContent = label;
      return a;
    }

    function renderAIPicks(picks) {
      if (!aiResultsEl) return;
      aiResultsEl.innerHTML = "";
      picks.forEach(pick => {
        if (!pick.name) return;
        const query = encodeURIComponent(pick.name);

        const card = document.createElement("div");
        card.className = "ai-search-pick";

        const icon = document.createElement("span");
        icon.className = "ai-search-pick-icon";
        icon.textContent = pick.icon || "🎁";

        const body = document.createElement("span");
        body.className = "ai-search-pick-body";

        const nameEl = document.createElement("span");
        nameEl.className = "ai-search-pick-name";
        nameEl.textContent = pick.name;
        body.appendChild(nameEl);

        if (pick.price) {
          const priceEl = document.createElement("span");
          priceEl.className = "ai-search-pick-price";
          priceEl.textContent = `≈ ${pick.price} €`;
          body.appendChild(priceEl);
        }

        if (pick.why) {
          const whyEl = document.createElement("p");
          whyEl.className = "ai-search-pick-why";
          whyEl.textContent = pick.why;
          body.appendChild(whyEl);
        }

        const linksRow = document.createElement("div");
        linksRow.className = "ai-search-pick-links";
        // A store the model picked specifically for this idea (e.g. a
        // ticket platform for a match ticket) comes first — it's the most
        // relevant link when present. Amazon stays as the reliable fallback.
        if (pick.storeName && pick.storeUrl) {
          linksRow.appendChild(makeAIPickLink(`Voir sur ${pick.storeName}`, pick.storeUrl));
        }
        linksRow.appendChild(makeAIPickLink("Amazon", `https://www.amazon.fr/s?k=${query}`));
        body.appendChild(linksRow);

        card.appendChild(icon);
        card.appendChild(body);
        parseEmoji(icon);
        aiResultsEl.appendChild(card);
      });
      aiResultsEl.style.display = picks.length ? "" : "none";
      if (aiHintEl) aiHintEl.style.display = picks.length ? "" : "none";
    }

    // The "Compris : ..." line should disappear the moment the user tweaks
    // a filter by hand afterward — otherwise it keeps describing a search
    // that no longer matches what's actually selected.
    const hideFeedbackIfManual = () => {
      if (!applyingSmartSearch && feedbackEl) feedbackEl.style.display = "none";
    };
    document.querySelectorAll(".chip, .cat-tile").forEach(el => el.addEventListener("click", hideFeedbackIfManual));
    const keywordInputEl = document.getElementById("keyword-search");
    if (keywordInputEl) keywordInputEl.addEventListener("input", hideFeedbackIfManual);

    const WHO_KEYWORDS = [
      { match: ["jeune adulte"], value: "jeune adulte" },
      { match: ["soi meme", "soi-meme", "pour moi", "moi-meme"], value: "soi-même" },
      { match: ["ado", "adolescent", "adolescente"], value: "ado" },
      { match: ["enfant", "gamin", "gamine", "petit garcon", "petite fille"], value: "enfant" },
      { match: ["couple"], value: "couple" },
      { match: ["ami", "copain", "copine", "pote"], value: "ami·e" },
      { match: ["collegue", "boulot"], value: "collègue" },
      { match: ["maman", "papa", "mere", "pere", "parent", "mamie", "papy", "grand-mere", "grand-pere"], value: "parent" },
      { match: ["adulte"], value: "adulte" },
    ];

    const OCC_KEYWORDS = [
      { match: ["noel"], value: "Noël" },
      { match: ["anniversaire", "anniv"], value: "anniversaire" },
      { match: ["valentin"], value: "Saint-Valentin" },
      { match: ["cremaillere", "emmenagement", "nouvelle maison"], value: "crémaillère" },
      { match: ["pot de depart", "depart a la retraite"], value: "pot de départ" },
      { match: ["merci", "remercier", "remerciement"], value: "remerciement" },
    ];

    const GENDER_KEYWORDS = [
      { match: ["garcon"], value: "Garçon" },
      { match: ["fille"], value: "Fille" },
      { match: ["homme", "monsieur", "mari", "frere"], value: "Homme" },
      { match: ["femme", "madame", "epouse", "soeur"], value: "Femme" },
    ];

    const CATEGORY_KEYWORDS = [
      { match: ["gamer", "jeu video", "jeux video", "gaming", "manette", "console"], value: "Pour les gamers" },
      { match: ["cuisine", "gourmand", "the", "cafe", "chocolat", "patisserie", "vin"], value: "Gourmands" },
      { match: ["creatif", "dessin", "peinture", "bricolage", "diy", "manuel", "artisanat"], value: "Créatifs & DIY" },
      { match: ["tech", "gadget", "geek", "high-tech", "connecte", "informatique"], value: "Tech & gadgets" },
      { match: ["maison", "cocooning", "deco", "bougie", "relax", "bien-etre", "spa", "cosy"], value: "Cocooning maison" },
      { match: ["pas cher", "petit budget", "petit prix"], value: "Petit prix, grand effet" },
    ];

    // Chosen from the words that actually recur most often in GIFTS' names
    // (checked against the real catalog), so the resulting keyword-search
    // term is likely to actually match something instead of guessing blind.
    const INTEREST_KEYWORDS = [
      ["randonnee", "randonnée"], ["jardinage", "jardin"], ["yoga", "yoga"], ["musique", "musique"],
      ["voyage", "voyage"], ["photo", "photo"], ["lecture", "livre"], ["livre", "livre"],
      ["sport", "sport"], ["velo", "vélo"], ["chat", "chat"], ["chien", "chien"],
      ["cuisine", "cuisine"], ["peinture", "peinture"], ["cafe", "café"], ["chocolat", "chocolat"],
      ["parfum", "parfum"], ["montre", "montre"], ["bougie", "bougie"], ["vin", "vin"],
    ];

    function escapeRegExp(s) {
      return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    // Word-boundary matching, not a plain substring check: "the" (≈ "thé")
    // as a bare substring would also fire inside "esthétique" or
    // "authentique", wrongly pulling in the Gourmands category. A trailing
    // "s?" tolerates the most common French plural ("jeux video" also
    // matching "jeux videos") without reopening that false-positive.
    function keywordRegExp(k) {
      return new RegExp(`\\b${escapeRegExp(k)}s?\\b`);
    }

    function findMatch(text, list) {
      for (const { match, value } of list) {
        if (match.some(k => keywordRegExp(k).test(text))) return value;
      }
      return null;
    }

    function findChipByValue(row, value) {
      return Array.from(document.querySelectorAll(`.filter-chips[data-row="${row}"] .chip`))
        .find(c => c.dataset.value === value);
    }

    function inferWhoFromAge(text) {
      // "15 ans" is the clean case, but casual phrasing often drops "ans"
      // entirely ("mon frère de 15 qui aime..."), so "de 15" is a fallback.
      const ageMatch = text.match(/(\d{1,2})\s*ans?\b/) || text.match(/\bde\s+(\d{1,2})\b/);
      if (!ageMatch) return null;
      const age = Number(ageMatch[1]);
      if (age <= 12) return "enfant";
      if (age <= 17) return "ado";
      if (age <= 30) return "jeune adulte";
      return "adulte";
    }

    function runHeuristicSearch(text) {
      applyingSmartSearch = true;
      document.querySelectorAll(".chip.selected").forEach(chip => chip.click());
      const clearBtn = document.getElementById("clear-category");
      if (clearBtn) clearBtn.click();

      // Applied from least to most important: if the combination matches
      // nothing, we drop them off the front first (weakest signal) rather
      // than show an empty result for an over-specific free-text guess.
      const applied = [];
      const searchInput = document.getElementById("keyword-search");

      const interest = INTEREST_KEYWORDS.find(([key]) => keywordRegExp(key).test(text));
      if (interest && searchInput) {
        searchInput.value = interest[1];
        searchInput.dispatchEvent(new Event("input"));
        applied.push({ click: () => { searchInput.value = ""; searchInput.dispatchEvent(new Event("input")); } });
      }

      const occ = findMatch(text, OCC_KEYWORDS);
      if (occ) {
        const chip = findChipByValue("occ", occ);
        if (chip) { chip.click(); applied.push(chip); }
      }

      // Gender is usually a side-inference (e.g. from "frère"/"maman") rather
      // than a stated interest, so it's dropped before category: an explicit
      // interest like "jeux vidéo" is a stronger, more specific signal.
      const gender = findMatch(text, GENDER_KEYWORDS);
      if (gender) {
        const chip = findChipByValue("gender", gender);
        if (chip) { chip.click(); applied.push(chip); }
      }

      const category = findMatch(text, CATEGORY_KEYWORDS);
      if (category) {
        const tile = Array.from(document.querySelectorAll(".cat-tile")).find(t => t.dataset.category === category);
        if (tile) { tile.click(); applied.push(tile); }
      }

      const who = findMatch(text, WHO_KEYWORDS) || inferWhoFromAge(text);
      if (who) {
        const chip = findChipByValue("who", who);
        if (chip) { chip.click(); applied.push(chip); }
      }

      // Budget is the clearest, most literal signal in the sentence ("30€"):
      // never dropped during relaxation.
      const budgetMatch = text.match(/(\d{1,4})\s*(?:€|euros?)/) || text.match(/budget\D{0,10}(\d{1,4})/);
      if (budgetMatch) {
        const chip = findChipByValue("budget", budgetBucket(Number(budgetMatch[1])));
        if (chip) chip.click();
      }

      const emptyState = document.getElementById("gift-grid-empty");
      while (emptyState && emptyState.style.display !== "none" && applied.length) {
        applied.shift().click();
      }
      applyingSmartSearch = false;

      // Read back what actually ended up selected (after relaxation), so the
      // feedback line reflects reality instead of what was first guessed.
      const feedback = feedbackEl;
      if (feedback) {
        const currentChipValue = row =>
          document.querySelector(`.filter-chips[data-row="${row}"] .chip.selected`)?.dataset.value || null;
        const finalWho = currentChipValue("who");
        const finalGender = currentChipValue("gender");
        const finalOcc = currentChipValue("occ");
        const finalBudget = currentChipValue("budget");
        const finalCategory = document.querySelector(".cat-tile.active")?.dataset.category || null;
        const finalKeyword = searchInput && searchInput.value ? searchInput.value : null;

        const labels = [finalWho, finalGender, finalCategory, finalOcc, finalBudget]
          .filter(Boolean)
          .concat(finalKeyword ? [`"${finalKeyword}"`] : []);

        feedback.textContent = labels.length
          ? `Compris : ${labels.join(" · ")}`
          : "On n'a pas trouvé grand-chose à filtrer dans ta phrase — essaie d'ajouter un budget, un âge ou une catégorie.";
        feedback.style.display = "";
      }

      document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
    }

    form.addEventListener("submit", e => {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw) return;
      const text = normalizeText(raw);

      if (feedbackEl) feedbackEl.style.display = "none";
      if (aiResultsEl) { aiResultsEl.style.display = "none"; aiResultsEl.innerHTML = ""; }
      if (aiHintEl) aiHintEl.style.display = "none";
      if (aiLoadingEl) aiLoadingEl.style.display = "";
      if (submitBtn) submitBtn.disabled = true;

      fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: raw }),
      })
        .then(res => {
          if (!res.ok) throw new Error("ai_unavailable");
          return res.json();
        })
        .then(data => {
          if (!data.ok || !Array.isArray(data.picks) || !data.picks.length) throw new Error("ai_empty");
          renderAIPicks(data.picks);
          aiResultsEl.scrollIntoView({ behavior: "smooth", block: "center" });
        })
        .catch(() => {
          // Mistral not configured, down, or returned nothing usable: the
          // free keyword heuristic still gets the user *something* useful.
          runHeuristicSearch(text);
        })
        .finally(() => {
          if (aiLoadingEl) aiLoadingEl.style.display = "none";
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  function setupChristmasBanner() {
    const banner = document.getElementById("xmas-banner");
    if (!banner) return;
    if (new Date() >= new Date(2026, 11, 26)) { banner.style.display = "none"; return; }
    parseEmoji(banner.querySelector(".xmas-text"));
    const DISMISS_KEY = "cadeaupile:dismissXmasBanner2026";
    try {
      if (localStorage.getItem(DISMISS_KEY)) banner.style.display = "none";
    } catch { /* private browsing: banner just won't remember being dismissed */ }

    document.getElementById("xmas-cta").addEventListener("click", () => {
      document.querySelectorAll('.filter-chips[data-row="occ"] .chip.selected').forEach(chip => {
        if (chip.dataset.value !== "Noël") chip.click();
      });
      const noelChip = document.querySelector('.filter-chips[data-row="occ"] .chip[data-value="Noël"]');
      if (noelChip && !noelChip.classList.contains("selected")) noelChip.click();
      document.getElementById("idees").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("xmas-dismiss").addEventListener("click", () => {
      banner.style.display = "none";
      try { localStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const openGiftModal = setupGiftModal();
    buildCategoryGrid();
    setupHeaderShadow();
    setupMobileMenu();
    setupFilters(openGiftModal);
    setupProposerForm();
    setupNewsletterForm();
    setupSmartSearch();
    setupChristmasBanner();
    document.querySelectorAll(".collage-icon").forEach(parseEmoji);
    parseEmoji(document.querySelector(".random-icon"));

    const dismissBanner = document.getElementById("dismiss-shared-banner");
    dismissBanner.addEventListener("click", () => {
      document.getElementById("shared-favorites-banner").style.display = "none";
    });
    if (sharedFavIndices || initialCategory) {
      document.getElementById("idees").scrollIntoView();
    }

    document.getElementById("random-gift").addEventListener("click", () => {
      const gift = GIFTS[Math.floor(Math.random() * GIFTS.length)];
      openGiftModal(gift);
    });

    if (initialGift) {
      document.getElementById("idees").scrollIntoView();
      openGiftModal(initialGift);
    }
  });
})();
