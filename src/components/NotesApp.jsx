import { useState, useEffect, useCallback } from "react";
import AddNoteForm from "./AddNodeForm";
import NotesList from "./NotesList";

const API_URL = "http://localhost:7070";

export default function NotesApp() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}/notes`);
      if (!res.ok) throw new Error(`Сервер ответил ошибкой: ${res.status}`);
      setItems(await res.json());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleAdded = useCallback((newNote) => {
    // Мгновенно добавляем в локальный список
    setItems((prev) => [...prev, newNote]);
  }, []);

  const handleDeleted = useCallback((id) => {
    // Оптимистично удаляем из списка
    setItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", fontFamily: "sans-serif" }}>
      {error && (
        <p role="alert" style={{ color: "crimson" }}>
          {error}
        </p>
      )}

      <AddNoteForm onAdded={handleAdded} />

      {/* Кнопка обновления списка */}
      <button onClick={fetchItems} style={{ padding: "8px", marginTop: 8, width: "100%" }}>
        Обновить список
      </button>

      <hr style={{ margin: "16px 0" }} />
      <NotesList items={items} onDeleted={handleDeleted} onReload={fetchItems} />
    </div>
  );
}
