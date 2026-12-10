import { useState } from "react";

const API_URL = "http://localhost:7070";

export default function AddNoteForm({ onAdded }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Поле 'title' обязательно");
      return;
    }

    setError(null);
    setSending(true);

    const payload = {
      title: title.trim(),
      content: content.trim(),
    };

    try {
      const res = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 400) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Некорректный запрос");
      }

      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);

      // Сервер возвращает созданную заметку с настоящим id
      const note = await res.json();

      setTitle("");
      setContent("");
      onAdded?.(note);
    } catch (err) {
      setError(err.name === "TypeError" ? "Сервер недоступен" : err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {error && (
        <p role="alert" style={{ color: "crimson", margin: 0 }}>
          {error}
        </p>
      )}
      <input
        type="text"
        placeholder="Заголовок"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ padding: "8px" }}
      />
      <textarea
        placeholder="Содержимое"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        style={{ padding: "8px" }}
      />
      <button type="submit" disabled={sending} style={{ padding: "8px" }}>
        {sending ? "Отправка…" : "Добавить"}
      </button>
    </form>
  );
}
