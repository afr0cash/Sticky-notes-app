// Notes data structure
let notes = [];
let currentNoteId = null;

// DOM Elements
const notesContainer = document.getElementById("notes-container");
const addNoteBtn = document.getElementById("add-note-btn");
const emptyState = document.getElementById("empty-state");
const colorPickerModal = document.getElementById("color-picker-modal");
const closeColorPicker = document.getElementById("close-color-picker");
const colorOptions = document.querySelectorAll(".color-option");

// Initialize app
function init() {
  loadNotes();
  renderNotes();
  setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
  addNoteBtn.addEventListener("click", createNewNote);
  closeColorPicker.addEventListener("click", closeColorPickerModal);
  colorPickerModal.addEventListener("click", (e) => {
    if (e.target === colorPickerModal) {
      closeColorPickerModal();
    }
  });

  colorOptions.forEach((option) => {
    option.addEventListener("click", () => {
      const color = option.dataset.color;
      changeNoteColor(color);
      closeColorPickerModal();
    });
  });

  // Close modal on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && colorPickerModal.classList.contains("active")) {
      closeColorPickerModal();
    }
  });
}

// Create a new note
function createNewNote() {
  const newNote = {
    id: Date.now().toString(),
    content: "",
    color: "yellow",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  notes.unshift(newNote);
  saveNotes();
  renderNotes();
  
  // Focus on the new note
  setTimeout(() => {
    const newNoteElement = document.querySelector(`[data-note-id="${newNote.id}"]`);
    if (newNoteElement) {
      const textarea = newNoteElement.querySelector(".note-content");
      textarea.focus();
    }
  }, 100);
}

// Delete a note
function deleteNote(noteId) {
  notes = notes.filter((note) => note.id !== noteId);
  saveNotes();
  renderNotes();
}

// Change note color
function openColorPicker(noteId) {
  currentNoteId = noteId;
  const note = notes.find((n) => n.id === noteId);
  if (note) {
    colorOptions.forEach((option) => {
      if (option.dataset.color === note.color) {
        option.classList.add("selected");
      } else {
        option.classList.remove("selected");
      }
    });
  }
  colorPickerModal.classList.add("active");
}

function closeColorPickerModal() {
  colorPickerModal.classList.remove("active");
  currentNoteId = null;
}

function changeNoteColor(color) {
  if (currentNoteId) {
    const note = notes.find((n) => n.id === currentNoteId);
    if (note) {
      note.color = color;
      note.updatedAt = new Date().toISOString();
      saveNotes();
      renderNotes();
    }
  }
}

// Update note content
function updateNoteContent(noteId, content) {
  const note = notes.find((n) => n.id === noteId);
  if (note) {
    note.content = content;
    note.updatedAt = new Date().toISOString();
    saveNotes();
  }
}

// Render all notes
function renderNotes() {
  if (notes.length === 0) {
    emptyState.classList.remove("hidden");
    notesContainer.innerHTML = "";
    notesContainer.appendChild(emptyState);
    return;
  }

  emptyState.classList.add("hidden");
  notesContainer.innerHTML = "";

  notes.forEach((note) => {
    const noteElement = createNoteElement(note);
    notesContainer.appendChild(noteElement);
  });
}

// Create note element
function createNoteElement(note) {
  const noteDiv = document.createElement("div");
  noteDiv.className = `note ${note.color}`;
  noteDiv.setAttribute("data-note-id", note.id);

  const date = new Date(note.updatedAt);
  const formattedDate = formatDate(date);

  noteDiv.innerHTML = `
    <div class="note-header">
      <div class="note-actions">
        <button class="note-action-btn" onclick="openColorPicker('${note.id}')" title="Change color">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle>
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle>
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle>
            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle>
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.298-.986 1.298-1.298 0-.247-.21-.567-.298-.736-.363-.84-.474-1.5-.474-2.466 0-3.314 2.686-6 6-6 .377 0 .74.042 1.09.12.4.09.6.12.6.12s.2-.03.6-.12c.35-.078.713-.12 1.09-.12 3.314 0 6 2.686 6 6 0 .966-.11 1.626-.474 2.466-.088.17-.298.49-.298.736 0 .312.372 1.298 1.298 1.298C19.5 22 24 17.5 24 12S19.5 2 12 2z"></path>
          </svg>
        </button>
        <button class="note-action-btn" onclick="deleteNote('${note.id}')" title="Delete note">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </div>
    </div>
    <textarea 
      class="note-content" 
      placeholder="Write your note here..."
      oninput="updateNoteContent('${note.id}', this.value)"
    >${escapeHtml(note.content)}</textarea>
    <div class="note-footer">
      <span class="note-date">${formattedDate}</span>
      <button class="color-btn" onclick="openColorPicker('${note.id}')" style="color: ${getColorValue(note.color)}" title="Change color"></button>
    </div>
  `;

  return noteDiv;
}

// Format date
function formatDate(date) {
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

// Get color value
function getColorValue(color) {
  const colors = {
    yellow: "#fef08a",
    pink: "#fce7f3",
    blue: "#dbeafe",
    green: "#dcfce7",
    purple: "#e9d5ff",
    orange: "#fed7aa",
  };
  return colors[color] || colors.yellow;
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Save notes to localStorage
function saveNotes() {
  localStorage.setItem("stickyNotes", JSON.stringify(notes));
}

// Load notes from localStorage
function loadNotes() {
  const savedNotes = localStorage.getItem("stickyNotes");
  if (savedNotes) {
    try {
      notes = JSON.parse(savedNotes);
    } catch (e) {
      console.error("Error loading notes:", e);
      notes = [];
    }
  } else {
    // Add demo notes if no saved notes exist
    addDemoNotes();
  }
}

// Add demo notes
function addDemoNotes() {
  const now = new Date();
  const demoNotes = [
    {
      id: "1",
      content: "Welcome to Sticky Notes! 🎉\n\nThis is your first note. Click on it to edit, or use the buttons to change color or delete.",
      color: "yellow",
      createdAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "2",
      content: "Quick Reminders:\n\n• Buy groceries\n• Call mom\n• Finish project proposal\n• Schedule dentist appointment",
      color: "pink",
      createdAt: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "3",
      content: "Meeting Notes - Team Sync\n\n- Discussed Q4 goals\n- New feature launch next week\n- Need to review design mockups",
      color: "blue",
      createdAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "4",
      content: "Recipe Ideas\n\n🍝 Pasta Carbonara\n🍕 Homemade Pizza\n🥗 Caesar Salad\n🍰 Chocolate Cake",
      color: "green",
      createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "5",
      content: "Book Recommendations\n\n1. \"The Seven Husbands of Evelyn Hugo\"\n2. \"Atomic Habits\"\n3. \"Project Hail Mary\"\n4. \"Dune\"",
      color: "purple",
      createdAt: new Date(now - 30 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 30 * 60 * 1000).toISOString(),
    },
    {
      id: "6",
      content: "Weekend Plans\n\nSaturday:\n- Morning run\n- Brunch with friends\n- Movie night\n\nSunday:\n- Relax & recharge\n- Meal prep",
      color: "orange",
      createdAt: new Date(now - 15 * 60 * 1000).toISOString(),
      updatedAt: new Date(now - 15 * 60 * 1000).toISOString(),
    },
  ];
  
  notes = demoNotes;
  saveNotes();
}

// Make functions globally available for inline event handlers
window.deleteNote = deleteNote;
window.openColorPicker = openColorPicker;
window.updateNoteContent = updateNoteContent;

// Initialize app when DOM is loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

