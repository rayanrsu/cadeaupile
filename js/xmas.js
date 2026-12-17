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

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const SNOWFLAKE_COUNT = 40;
  const container = document.createElement("div");
  container.className = "snow-container";
  container.setAttribute("aria-hidden", "true");

  for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = "❄";
    const duration = 8 + Math.random() * 10;
    const delay = Math.random() * -duration;
    const size = 10 + Math.random() * 14;
    const sway = 20 + Math.random() * 40;
    flake.style.left = `${Math.random() * 100}vw`;
    flake.style.fontSize = `${size}px`;
    flake.style.opacity = String(0.4 + Math.random() * 0.5);
    flake.style.animationDuration = `${duration}s`;
    flake.style.animationDelay = `${delay}s`;
    flake.style.setProperty("--sway", `${sway}px`);
    container.appendChild(flake);
  }

  document.body.appendChild(container);
})();
