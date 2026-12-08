import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const notes = [];
let nextId = 1;

// Глобальный обработчик ошибок (базовая обработка)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

app.get("/notes", (req, res) => {
  res.json(notes);
});

app.post("/notes", (req, res, next) => {
  try {
    const { title, content } = req.body;

    // Валидация обязательных полей
    if (!title || typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "Field 'title' is required and must be a non-empty string." });
    }
    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({ error: "Field 'content' must be a string if provided." });
    }

    const newNote = {
      id: nextId,
      title: title.trim(),
      content: content ? content.trim() : "",
    };

    notes.push(newNote);
    nextId++;

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
});

app.delete("/notes/:id", (req, res, next) => {
  try {
    const noteId = Number(req.params.id);

    // Проверка на валидный ID
    if (Number.isNaN(noteId) || noteId <= 0) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    const index = notes.findIndex((o) => o.id === noteId);
    if (index === -1) {
      return res.status(404).json({ error: "Note not found" });
    }

    notes.splice(index, 1);
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
});

const port = process.env.PORT || 7070;
app.listen(port, () => {
  console.log(`The server is running on http://localhost:${port}`);
});
