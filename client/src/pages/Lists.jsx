import { useEffect, useState } from "react";
import { api } from "../api/client";
import { LIST_COLORS, listDotClasses } from "../components/listColors";

export default function Lists() {
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [color, setColor] = useState("ember");
  const [error, setError] = useState("");

  function load() {
    api.listLists().then(setLists);
  }

  useEffect(load, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    try {
      await api.createList({ name: name.trim(), color });
      setName("");
      setColor("ember");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Hapus list ini? Tugas di dalamnya tidak akan ikut terhapus, hanya jadi 'tanpa list'.")) return;
    await api.deleteList(id);
    load();
  }

  return (
    <div className="max-w-md">
      <h1 className="font-display text-xl sm:text-2xl text-paper-100 mb-6">Kelola List</h1>

      <form onSubmit={handleAdd} className="bg-ink-900 border border-ink-700 rounded p-4 mb-6 flex flex-col gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama list baru..."
          className="bg-ink-800 border border-ink-700 rounded px-3 py-2 text-paper-100 placeholder:text-ink-600 outline-none focus:border-ember-500 text-sm"
        />
        <div className="flex items-center gap-2">
          {LIST_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              className={`w-7 h-7 rounded-full ${listDotClasses[c]} ${color === c ? "ring-2 ring-offset-2 ring-offset-ink-900 ring-paper-100" : "opacity-50"}`}
            />
          ))}
        </div>
        {error && <p className="text-rose-400 text-xs">{error}</p>}
        <button
          type="submit"
          className="bg-ember-500 hover:bg-ember-600 text-ink-950 font-medium rounded py-2 text-sm transition-colors"
        >
          Tambah list
        </button>
      </form>

      <div className="flex flex-col gap-2">
        {lists.length === 0 && (
          <p className="text-ink-600 text-sm py-6 text-center border border-dashed border-ink-700 rounded">
            Belum ada list.
          </p>
        )}
        {lists.map((l) => (
          <div key={l.id} className="bg-ink-900 border border-ink-700 rounded p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${listDotClasses[l.color] || listDotClasses.ember}`} />
              <span className="text-paper-100 text-sm">{l.name}</span>
            </div>
            <button
              onClick={() => handleDelete(l.id)}
              className="text-ink-600 hover:text-rose-400 text-xs"
            >
              hapus
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
