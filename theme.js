"use strict";

// Restore the saved theme before the stylesheet loads.
const colorTheme = (() => {
  const root = document.documentElement;
  let theme = "night";
  try {
    const saved = localStorage.getItem("jiaxin-theme-mode") || localStorage.getItem("jiaxin-theme");
    if (saved === "day" || saved === "night") theme = saved;
  } catch {}
  root.dataset.theme = theme;

  function updateControl() {
    const control = document.querySelector(".theme-toggle");
    const label = `Switch to ${root.dataset.theme === "day" ? "night" : "day"} theme`;
    control.setAttribute("aria-label", label);
    control.title = label;
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue("--background").trim();
  }

  function setTheme(value) {
    if (value !== "day" && value !== "night") return;
    root.dataset.theme = value;
    updateControl();
    try { localStorage.setItem("jiaxin-theme-mode", value); } catch {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    const control = document.querySelector(".theme-toggle");
    control.addEventListener("click", () => setTheme(root.dataset.theme === "day" ? "night" : "day"));
    updateControl();
    control.hidden = false;
  });
  return { set: setTheme, get: () => root.dataset.theme };
})();
