
document.addEventListener("DOMContentLoaded", () => {

  const openBtn = document.getElementById("open-book-btn");
  const book = document.getElementById("book");

  openBtn.addEventListener("click", () => {

    // Prevent multiple clicks
    openBtn.disabled = true;

    // Start the book-opening and page-flipping animations
    book.classList.add("opening");

    // Navigate after all page animations finish
    setTimeout(() => {
      window.location.href = "navigationPage/";
    }, 4300);

  });

});