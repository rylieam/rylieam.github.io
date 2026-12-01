const moods = {
  Happy: "happy",
  Sad: "sad",
  Mad: "mad",
  Anxious: "anxious",
  Stressed: "stressed",
  Sick: "sick"
};

const grid = document.getElementById("calendar-grid");
const statusMessage = document.getElementById("mood-status");
const moodButtons = document.querySelectorAll(".legend-item[data-mood]");

let selectedMood = null;
let draggedMood = null;
let moodData = {};

function isMood(mood) {
  return Object.prototype.hasOwnProperty.call(moods, mood);
}

// Load existing December entries.
try {
  const saved = JSON.parse(localStorage.getItem("moodData"));

  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    for (let day = 1; day <= 31; day++) {
      if (isMood(saved[day])) {
        moodData[day] = saved[day];
      }
    }
  }
} catch {
  // Keep the calendar usable if saved data or storage is unavailable.
}

function selectMood(mood) {
  selectedMood = mood;

  moodButtons.forEach(button => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.mood === mood)
    );
  });

  statusMessage.textContent =
    `${mood} selected. Drag it onto a day, or click or tap a day.`;
}

function updateDay(cell, day) {
  // Remove the old color before adding the new one.
  cell.classList.remove(...Object.values(moods));

  const mood = moodData[day];

  if (isMood(mood)) {
    cell.classList.add(moods[mood]);
  }

  cell.querySelector(".day-mood").textContent = mood || "";

  cell.setAttribute(
    "aria-label",
    `December ${day}: ${mood || "No mood recorded"}`
  );
}

function setMood(day, mood) {
  if (
    !Number.isInteger(day) ||
    day < 1 ||
    day > 31 ||
    !isMood(mood)
  ) {
    return;
  }

  moodData[day] = mood;

  const cell = grid.querySelector(`[data-day="${day}"]`);
  updateDay(cell, day);

  try {
    localStorage.setItem("moodData", JSON.stringify(moodData));

    statusMessage.textContent =
      `${mood} saved for December ${day}.`;
  } catch {
    statusMessage.textContent =
      `${mood} set for December ${day}, but your browser could not ` +
      `save it. It may be lost when you reload.`;
  }
}

// Make the mood buttons selectable and draggable.
moodButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectMood(button.dataset.mood);
  });

  button.addEventListener("dragstart", event => {
    draggedMood = button.dataset.mood;
    selectMood(draggedMood);

    event.dataTransfer.setData("text/plain", draggedMood);
    event.dataTransfer.effectAllowed = "copy";
  });

  button.addEventListener("dragend", () => {
    draggedMood = null;

    grid.querySelectorAll(".drag-over").forEach(cell => {
      cell.classList.remove("drag-over");
    });
  });
});

function renderCalendar() {
  grid.replaceChildren();

  for (let day = 1; day <= 31; day++) {
    const cell = document.createElement("button");

    cell.type = "button";
    cell.className = "cal-day";
    cell.dataset.day = day;

    cell.innerHTML = `
      <span class="day-num">${day}</span>
      <span class="day-mood"></span>
    `;

    updateDay(cell, day);

    // Click/tap alternative, including keyboard activation.
    cell.addEventListener("click", () => {
      if (selectedMood) {
        setMood(day, selectedMood);
      } else {
        statusMessage.textContent =
          "Choose a mood first, then click or tap a day.";
      }
    });

    cell.addEventListener("dragover", event => {
      if (!isMood(draggedMood)) return;

      // Required to allow dropping onto the day.
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";

      cell.classList.add("drag-over");
    });

    cell.addEventListener("dragleave", event => {
      if (!cell.contains(event.relatedTarget)) {
        cell.classList.remove("drag-over");
      }
    });

    cell.addEventListener("drop", event => {
      event.preventDefault();
      cell.classList.remove("drag-over");

      const mood = event.dataTransfer.getData("text/plain");

      if (isMood(draggedMood) && mood === draggedMood) {
        setMood(day, mood);
      }

      draggedMood = null;
    });

    grid.appendChild(cell);
  }
}

// Select a mood, then press this button to apply it to today.
document.getElementById("log-mood-btn").addEventListener("click", () => {
  const today = new Date();

  if (today.getMonth() !== 11) {
    statusMessage.textContent =
      "This tracker is for December. Select a mood and choose a December day.";
    return;
  }

  if (!selectedMood) {
    statusMessage.textContent =
      "Choose a mood first, then press Log Today's Mood.";
    return;
  }

  setMood(today.getDate(), selectedMood);
});

renderCalendar();