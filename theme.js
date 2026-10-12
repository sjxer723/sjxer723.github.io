"use strict";

// Restore the chosen theme before the stylesheet loads.
(() => {
  let theme = "night";
  try {
    const saved = localStorage.getItem("jiaxin-theme-mode") || localStorage.getItem("jiaxin-theme");
    if (saved === "day" || saved === "night") theme = saved;
  } catch {}
  document.documentElement.dataset.theme = theme;
})();
