"use strict";

const exportButton = document.querySelector(".export-pdf");
const firstBlock = document.querySelector(".post-body > :first-child");
const pageHeading = document.querySelector(".post-heading h1");
if (firstBlock?.matches("h1") && firstBlock.textContent.trim() === pageHeading.textContent.trim()) {
  firstBlock.classList.add("repeated-post-title");
}

if (typeof window.print === "function") {
  exportButton.hidden = false;
  exportButton.addEventListener("click", async () => {
    exportButton.disabled = true;
    try {
      const images = [...document.querySelectorAll(".post-body img")];
      for (const image of images) image.loading = "eager";
      await Promise.allSettled([document.fonts.ready, ...images.map(image => image.decode())]);
      window.print();
    } finally {
      exportButton.disabled = false;
    }
  });
}
