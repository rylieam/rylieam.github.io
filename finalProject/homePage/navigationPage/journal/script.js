
let journalData = JSON.parse(localStorage.getItem("journalData")) || [
  {
    date: "12/11/2026",
    text: "Journaling was a good day, keeping yourself!"
  }
];

const listContainer = document.getElementById("entries-list");

function renderJournal() {
  listContainer.innerHTML = "";

  journalData.forEach(entry => {
    const card = document.createElement("div");
    card.className = "entry-card";

    const date = document.createElement("div");
    date.className = "entry-date";
    date.textContent = entry.date;

    const text = document.createElement("div");
    text.className = "entry-text";
    text.textContent = entry.text;

    card.appendChild(date);
    card.appendChild(text);

    listContainer.appendChild(card);
  });
}

// Add a new journal entry
document.getElementById("add-entry-btn").addEventListener("click", () => {
  const text = prompt("Write your nightly journal entry:");

  if (text && text.trim() !== "") {
    const today = new Date().toLocaleDateString();

    // Add the newest entry to the beginning
    journalData.unshift({
      date: today,
      text: text.trim()
    });

    // Save entries
    localStorage.setItem("journalData", JSON.stringify(journalData));

    // Refresh the journal
    renderJournal();
  }
});

// Display entries when the page loads
renderJournal();