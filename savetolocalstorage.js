try {
  notes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
} catch {
  notes = [];
}
let activeNoteId = null;

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function persistNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}
