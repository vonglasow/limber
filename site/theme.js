// Runs before the first paint, so that the page never flashes in the wrong colours.
(() => {
  const dark = matchMedia("(prefers-color-scheme: dark)");
  let choice = "auto";
  try { choice = JSON.parse(localStorage.limber || "{}").theme || "auto"; } catch { /* storage is blocked or damaged */ }
  const paint = () => {
    const mode = choice === "light" || choice === "night" ? choice : dark.matches ? "night" : "light";
    document.documentElement.dataset.m = mode;
    document.querySelector("meta[name=theme-color]").content = mode === "night" ? "#12183c" : "#eef1f5";
  };
  window.setTheme = t => { choice = t; paint(); };
  dark.addEventListener("change", paint);
  paint();
})();
