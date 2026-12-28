 const STORAGE_KEY = "meine_notiz";

      const notesAppContainer = document.getElementById("notes-app");
      const notesList = document.getElementById("notes-list");
      const noteTitleInput = document.getElementById("note-title");
      const noteContentInput = document.getElementById("note-content");
      const createNoteButton = document.getElementById("btn-create");
      const saveNoteButton = document.getElementById("btn-save");
      const saveStatusLabel = document.getElementById("save-label");
      const deleteNoteButton = document.getElementById("btn-delete");
      const backButton = document.getElementById("btn-back");

      let notes = [];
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

      function renderSidebar() {
        notesList.replaceChildren();

        notes.forEach((note) => {
          const card = document.createElement("div");
          card.className = "note-card";
          if (note.id === activeNoteId) card.classList.add("active");

          const titleEl = document.createElement("div");
          titleEl.className = "note-card-title";
          titleEl.textContent = note.title || "Unbenannte Notiz";

          const contentEl = document.createElement("div");
          contentEl.className = "note-card-content";
          contentEl.textContent = note.content || "Kein Inhalt...";

          const timeEl = document.createElement("div");
          timeEl.className = "note-card-time";
          timeEl.textContent = formatDate(note.updatedAt);

          card.append(titleEl, contentEl, timeEl);
          card.addEventListener("click", () => selectNote(note.id));
          notesList.appendChild(card);
        });
      }

      function selectNote(id, openEditor = true) {
        const note = notes.find((n) => n.id === id);
        if (!note) return;

        activeNoteId = note.id;
        noteTitleInput.value = note.title;
        noteContentInput.value = note.content;
        renderSidebar();
        if (openEditor) {
          notesAppContainer.classList.add("is-editor");
        } else {
          notesAppContainer.classList.remove("is-editor");
        }
      }

      function createNewNote() {
        const newNote = {
          id: Date.now(),
          title: "",
          content: "",
          updatedAt: Date.now(),
        };

        notes.unshift(newNote);
        persistNotes();
        selectNote(newNote.id);
        noteTitleInput.focus();
      }

      function saveActiveNote(showFeedback = false) {
        const noteTitle = noteTitleInput.value.trim();
        const noteContent = noteContentInput.value.trim();

        if (!activeNoteId) {
          const newNote = {
            id: Date.now(),
            title: noteTitle,
            content: noteContent,
            updatedAt: Date.now(),
          };
          notes.unshift(newNote);
          activeNoteId = newNote.id;
        } else {
          const note = notes.find((n) => n.id === activeNoteId);
          if (note) {
            note.title = noteTitle;
            note.content = noteContent;
            note.updatedAt = Date.now();
            notes.sort((a, b) => b.updatedAt - a.updatedAt);
          }
        }

        persistNotes();
        renderSidebar();

        if (showFeedback) {
          saveStatusLabel.textContent = "Gespeichert";
          setTimeout(() => {
            saveStatusLabel.textContent = "Save";
          }, 1200);
        }
      }

      function deleteActiveNote() {
        if (!activeNoteId) {
          noteTitleInput.value = "";
          noteContentInput.value = "";
          return;
        }

        notes = notes.filter((n) => n.id !== activeNoteId);
        persistNotes();

        if (notes.length > 0) {
          selectNote(notes[0].id);
        } else {
          activeNoteId = null;
          noteTitleInput.value = "";
          noteContentInput.value = "";
          renderSidebar();
          notesAppContainer.classList.remove("is-editor");
        }
      }
      createNoteButton.addEventListener("click", createNewNote);
      saveNoteButton.addEventListener("click", () => saveActiveNote(true));
      deleteNoteButton.addEventListener("click", deleteActiveNote);
      backButton.addEventListener("click", () => {
        notesAppContainer.classList.remove("is-editor");
      });
      noteTitleInput.addEventListener("input", () => saveActiveNote(false));
      noteContentInput.addEventListener("input", () => saveActiveNote(false));
      if (notes.length > 0) {
        selectNote(notes[0].id, false);
      }
