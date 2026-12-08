import { useState } from "react";

const API_URL = "http://localhost:7070";

export default function NotesList({ items, onDeleted, onReload }) {
  const [confirmId, setConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async (id) => {
    setError(null);
    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/notes/${id}`, { method: "DELETE" });
      if (res.status === 404) throw new Error("Запись не найдена");
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);

      onDeleted?.(id); // оптимистичное удаление из списка
    } catch (err) {
      setError(err.message);
      onReload?.(); // при ошибке синхронизируем с сервером
    } finally {
      setDeleting(false);
      setConfirmId(null);
    }
  };

  if (items.length === 0) {
    return <p>Заметок пока нет.</p>;
  }

  return (
    <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 8 }}>
      {items.map((it) => (
        <li
          key={it.id}
          style={{
            border: "1px solid #ddd",
            borderRadius: 8,
            padding: 12,
            opacity: deleting ? 0.6 : 1,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <strong>{it.title}</strong>
              {it.content && (
                <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>{it.content}</p>
              )}
              <small style={{ color: "#888" }}>ID: {it.id}</small>
            </div>

            {confirmId === it.id ? (
              <div style={{ display: "flex", gap: 1, flexShrink: 0 }}>
                <button
                  onClick={() => handleDelete(it.id)}
                  style={{ color: "white", background: "crimson", border: 0, borderRadius: 6 }}
                >
                  Удалить
                </button>
                <button onClick={() => setConfirmId(null)}>Отмена</button>
              </div>
            ) : (
              <button onClick={() => setConfirmId(it.id)} style={{ flexShrink: 0 }}>
                ✕
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
