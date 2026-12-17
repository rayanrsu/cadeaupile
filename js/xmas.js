// Seasonal decoration (festive header accent + falling snow), shared by every
// page via a plain <script> tag — this site has no build step, so a tiny
// standalone file is simpler than duplicating this in each page's own inline
// script or threading it through js/main.js (which only index.html loads).
//
// Turns itself off automatically on the same date the homepage's Noël banner
// disappears (see setupChristmasBanner in js/main.js), so the whole seasonal
// look reverts to normal together, with no deploy needed on the day.
(() => {
  const XMAS_END = new Date(2026, 11, 26);
  if (new Date() >= XMAS_END) return;

  document.documentElement.classList.add("theme-noel");

  const BULB_COLORS = ["#C73A26", "#D4A017", "#1B6B43", "#F4F1EC"];
  const garland = document.createElement("div");
  garland.className = "xmas-garland";
  garland.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 26; i++) {
    const bulb = document.createElement("span");
    bulb.className = "bulb";
    bulb.style.setProperty("--bulb-color", BULB_COLORS[i % BULB_COLORS.length]);
    bulb.style.setProperty("--bulb-delay", `${(i % 7) * 0.25}s`);
    garland.appendChild(bulb);
  }
  document.body.insertBefore(garland, document.body.firstChild);

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  // Fewer, smaller flakes on narrow screens — a count/size tuned for a wide
  // desktop viewport reads as way too much snow crammed over a phone-width
  // hero (real user feedback: "on phone the snow takes up too much room").
  const isNarrow = window.innerWidth < 640;
  const SNOWFLAKE_COUNT = isNarrow ? 18 : 60;
  const container = document.createElement("div");
  container.className = "snow-container";
  container.setAttribute("aria-hidden", "true");

  for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = "❄";
    const duration = 8 + Math.random() * 10;
    const delay = Math.random() * -duration;
    const size = isNarrow ? 8 + Math.random() * 7 : 10 + Math.random() * 14;
    const sway = 20 + Math.random() * 40;
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.fontSize = `${size}px`;
    flake.style.opacity = isNarrow ? String(0.3 + Math.random() * 0.35) : String(0.4 + Math.random() * 0.5);
    flake.style.animationDuration = `${duration}s`;
    flake.style.animationDelay = `${delay}s`;
    flake.style.setProperty("--sway", `${sway}px`);
    container.appendChild(flake);
  }

  document.body.appendChild(container);
})();
