const openButton = document.getElementById("open-book-btn");
const book = document.getElementById("book");
const finalPage = document.querySelector(".page-three");
const statusMessage = document.getElementById("opening-status");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

let opening = false;
let navigationStarted = false;
let fallbackTimer;

function goToContents() {
  if (navigationStarted) return;

  navigationStarted = true;
  window.clearTimeout(fallbackTimer);

  window.location.assign("navigationPage/");
}

openButton.addEventListener("click", () => {
  if (opening) return;

  opening = true;
  openButton.disabled = true;
  statusMessage.textContent = "Opening your journal.";

  // Navigate immediately for visitors who prefer reduced motion.
  if (reducedMotion.matches) {
    goToContents();
    return;
  }

  book.classList.add("opening");

  // Fallback in case the browser does not report animation completion.
  fallbackTimer = window.setTimeout(goToContents, 2400);
});

// Navigate when the final page has finished turning.
finalPage.addEventListener("animationend", event => {
  if (
    opening &&
    event.target === finalPage &&
    event.animationName === "turn-page"
  ) {
    goToContents();
  }
});

// Restore the closed cover when returning with the browser's Back button.
window.addEventListener("pageshow", () => {
  window.clearTimeout(fallbackTimer);

  opening = false;
  navigationStarted = false;

  book.classList.remove("opening");
  openButton.disabled = false;
  statusMessage.textContent = "";
});