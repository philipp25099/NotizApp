 const STORAGE_KEY = "meine_notiz";

      const notesApp = document.getElementById("notes-app");
      const notesListEl = document.getElementById("notes-list");
      const titleInput = document.getElementById("note-title");
      const contentInput = document.getElementById("note-content");
      const btnCreate = document.getElementById("btn-create");
      const btnSave = document.getElementById("btn-save");
      const saveLabel = document.getElementById("save-label");
      const btnDelete = document.getElementById("btn-delete");
      const btnBack = document.getElementById("btn-back");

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
        notesListEl.replaceChildren();

        notes.forEach((note) => {
          const card = document.createElement("div");
          card.className = "Newnotiz";
          if (note.id === activeNoteId) card.classList.add("active");

          const titleEl = document.createElement("div");
          titleEl.className = "notizTitle";
          titleEl.textContent = note.title || "Unbenannte Notiz";

          const contentEl = document.createElement("div");
          contentEl.className = "content";
          contentEl.textContent = note.content || "Kein Inhalt...";

          const timeEl = document.createElement("div");
          timeEl.className = "time";
          timeEl.textContent = formatDate(note.updatedAt);

          card.append(titleEl, contentEl, timeEl);
          card.addEventListener("click", () => selectNote(note.id));
          notesListEl.appendChild(card);
        });
      }

      function selectNote(id, openEditor = true) {
        const note = notes.find((n) => n.id === id);
        if (!note) return;

        activeNoteId = note.id;
        titleInput.value = note.title;
        contentInput.value = note.content;
        renderSidebar();
        if (openEditor) {
          notesApp.classList.add("is-editor");
        } else {
          notesApp.classList.remove("is-editor");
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
        titleInput.focus();
      }

      function saveActiveNote(showFeedback = false) {
        const title = titleInput.value.trim();
        const content = contentInput.value.trim();

        if (!activeNoteId) {
          const newNote = {
            id: Date.now(),
            title,
            content,
            updatedAt: Date.now(),
          };
          notes.unshift(newNote);
          activeNoteId = newNote.id;
        } else {
          const note = notes.find((n) => n.id === activeNoteId);
          if (note) {
            note.title = title;
            note.content = content;
            note.updatedAt = Date.now();
            notes.sort((a, b) => b.updatedAt - a.updatedAt);
          }
        }

        persistNotes();
        renderSidebar();

        if (showFeedback) {
          saveLabel.textContent = "Gespeichert";
          setTimeout(() => {
            saveLabel.textContent = "Save";
          }, 1200);
        }
      }

      function deleteActiveNote() {
        if (!activeNoteId) {
          titleInput.value = "";
          contentInput.value = "";
          return;
        }

        notes = notes.filter((n) => n.id !== activeNoteId);
        persistNotes();

        if (notes.length > 0) {
          selectNote(notes[0].id);
        } else {
          activeNoteId = null;
          titleInput.value = "";
          contentInput.value = "";
          renderSidebar();
          notesApp.classList.remove("is-editor");
        }
      }
      btnCreate.addEventListener("click", createNewNote);
      btnSave.addEventListener("click", () => saveActiveNote(true));
      btnDelete.addEventListener("click", deleteActiveNote);
      btnBack.addEventListener("click", () => {
        notesApp.classList.remove("is-editor");
      });
      // Auto-Save beim Tippen
      titleInput.addEventListener("input", () => saveActiveNote(false));
      contentInput.addEventListener("input", () => saveActiveNote(false));
      // Startzustand laden
      if (notes.length > 0) {
        selectNote(notes[0].id, false);
      }
