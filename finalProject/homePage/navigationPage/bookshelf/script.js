const grid = document.getElementById("shelf-grid");
const statusMessage = document.getElementById("book-status");
const addButton = document.getElementById("add-book-btn");

const storageKey = "booksData";

// Dark, muted colors with light lettering.
const bookColors = [
  "#68755D", // Moss green
  "#796678", // Dusty plum
  "#58747B", // Muted blue
  "#9A6554", // Terracotta
  "#826650", // Warm brown
  "#716B86", // Muted lavender
  "#8B7548", // Antique gold
  "#536A61", // Forest green
  "#925F68", // Dusty rose
  "#59667A"  // Slate blue
];

const bookHeights = [172, 182, 192, 202, 212];

const defaultBooks = [
  "Golden Child",
  "The Hunger Games",
  "Earthlings",
  "East of Eden",
  "Harry Potter"
];

let savedBooks = defaultBooks;

try {
  const saved = localStorage.getItem(storageKey);

  if (saved !== null) {
    const parsed = JSON.parse(saved);

    if (Array.isArray(parsed)) {
      savedBooks = parsed;
    }
  }
} catch {
  // The bookshelf still works if storage is unavailable.
}

let booksData = [];

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function isValidSlot(slot) {
  return Number.isSafeInteger(slot) && slot >= 0;
}

function getRandomOpenSlot() {
  const occupied = new Set(booksData.map(book => book.slot));

  const highestSlot = booksData.reduce(
    (highest, book) => Math.max(highest, book.slot),
    -1
  );

  // Begin with ten positions per shelf.
  // Add another column when every existing position is filled.
  let capacity = Math.max(
    30,
    Math.ceil((highestSlot + 1) / 3) * 3
  );

  if (occupied.size >= capacity) {
    capacity += 3;
  }

  const openSlots = [];

  for (let slot = 0; slot < capacity; slot++) {
    if (!occupied.has(slot)) {
      openSlots.push(slot);
    }
  }

  return randomItem(openSlots);
}

// Convert the original saved title strings into book objects.
// Existing positions and colors are retained on later visits.
savedBooks.forEach(entry => {
  const title =
    typeof entry === "string"
      ? entry.trim()
      : typeof entry?.title === "string"
        ? entry.title.trim()
        : "";

  if (!title) return;

  const existing =
    entry && typeof entry === "object" ? entry : {};

  const slotIsAvailable =
    isValidSlot(existing.slot) &&
    !booksData.some(book => book.slot === existing.slot);

  booksData.push({
    title,
    slot: slotIsAvailable
      ? existing.slot
      : getRandomOpenSlot(),
    color: bookColors.includes(existing.color)
      ? existing.color
      : randomItem(bookColors),
    height: bookHeights.includes(existing.height)
      ? existing.height
      : randomItem(bookHeights)
  });
});

function saveBooks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(booksData));
    return true;
  } catch {
    statusMessage.textContent =
      "Your books are displayed, but your browser couldn't save them. " +
      "New changes may be lost when you reload.";
    return false;
  }
}

function renderBooks() {
  grid.replaceChildren();

  const highestSlot = booksData.reduce(
    (highest, book) => Math.max(highest, book.slot),
    -1
  );

  const columns = Math.max(
    10,
    Math.ceil((highestSlot + 1) / 3)
  );

  grid.style.setProperty("--shelf-columns", columns);

  for (let shelfIndex = 0; shelfIndex < 3; shelfIndex++) {
    const shelf = document.createElement("section");

    shelf.className = "shelf";
    shelf.setAttribute("aria-label", `Shelf ${shelfIndex + 1}`);

    const shelfBooks = booksData
      .filter(book => book.slot % 3 === shelfIndex)
      .sort((a, b) => a.slot - b.slot);

    shelfBooks.forEach(book => {
      const spine = document.createElement("div");
      spine.className = "book-spine";

      spine.style.gridColumn =
        String(Math.floor(book.slot / 3) + 1);

      spine.style.setProperty("--book-color", book.color);
      spine.style.setProperty("--book-height", `${book.height}px`);

      // Hovering or focusing a book reveals its complete title.
      spine.title = book.title;
      spine.tabIndex = 0;
      spine.setAttribute("aria-label", book.title);

      const title = document.createElement("span");
      title.className = "book-title";

      // textContent keeps entered titles as plain text.
      title.textContent = book.title;

      spine.appendChild(title);
      shelf.appendChild(spine);
    });

    grid.appendChild(shelf);
  }
}

addButton.addEventListener("click", () => {
  const enteredTitle = prompt("Enter the title of the book you read:");

  if (enteredTitle === null) return;

  const title = enteredTitle.trim();

  if (!title) {
    statusMessage.textContent = "Please enter a book title.";
    return;
  }

  booksData.push({
    title,
    slot: getRandomOpenSlot(),
    color: randomItem(bookColors),
    height: randomItem(bookHeights)
  });

  renderBooks();

  if (saveBooks()) {
    statusMessage.textContent = `"${title}" was added to your bookshelf.`;
  }
});

renderBooks();
saveBooks();