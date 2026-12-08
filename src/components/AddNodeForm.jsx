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
    try {
      const res = await fetch(`${API_URL}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });

      if (res.status === 400) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Некорректный запрос");
      }
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);

      setTitle("");
      setContent("");

      // Передаём объект заметки родителю.
      // Важно: если сервер не возвращает id, здесь будет временный объект.
      onAdded?.({
        title: title.trim(),
        content: content.trim(),
        // Если сервер не отдаёт id, можно сгенерировать заглушку, чтобы key работал:
        id: Date.now(), // временная заглушка для key; лучше вернуть реальный id с сервера
      });
    } catch (err) {
      setError(err.message);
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
        required
        style={{ padding: "8px" }}
      />
      <textarea
        placeholder="Содержимое (необязательно)"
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
