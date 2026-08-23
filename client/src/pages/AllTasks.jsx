import { useEffect, useState } from "react";
import { api } from "../api/client";
import TaskItem from "../components/TaskItem";
import TaskForm from "../components/TaskForm";

export default function AllTasks() {
  const [tasks, setTasks] = useState([]);
  const [lists, setLists] = useState([]);
  const [filterList, setFilterList] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  function load() {
    const params = {};
    if (filterList) params.list_id = filterList;
    if (filterStatus !== "all") params.status = filterStatus;
    if (q) params.q = q;
    api.listTasks(params).then(setTasks);
    api.listLists().then(setLists);
  }

  useEffect(load, [filterList, filterStatus, q]);

  function handleChange(updated, deletedId) {
    if (deletedId) {
      setTasks((prev) => prev.filter((t) => t.id !== deletedId));
      return;
    }
    load();
  }

  const listById = Object.fromEntries(lists.map((l) => [l.id, l]));

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
        <h1 className="font-display text-xl sm:text-2xl text-paper-100">Semua Tugas</h1>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="bg-ember-500 hover:bg-ember-600 text-ink-950 font-medium rounded px-4 py-2 text-sm transition-colors"
        >
          + Tugas baru
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari tugas..."
          className="flex-1 bg-ink-900 border border-ink-700 rounded px-3 py-2 text-sm text-paper-100 placeholder:text-ink-600 outline-none focus:border-ember-500"
        />
        <select
          value={filterList}
          onChange={(e) => setFilterList(e.target.value)}
          className="bg-ink-900 border border-ink-700 rounded px-3 py-2 text-sm text-paper-100 outline-none focus:border-ember-500"
        >
          <option value="">Semua list</option>
          {lists.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-ink-900 border border-ink-700 rounded px-3 py-2 text-sm text-paper-100 outline-none focus:border-ember-500"
        >
          <option value="pending">Belum selesai</option>
          <option value="completed">Selesai</option>
          <option value="all">Semua</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        {tasks.length === 0 && (
          <p className="text-ink-600 text-sm py-8 text-center border border-dashed border-ink-700 rounded">
            Tidak ada tugas yang cocok.
          </p>
        )}
        {tasks.map((t) => (
          <TaskItem
            key={t.id}
            task={t}
            list={listById[t.list_id]}
            onChange={handleChange}
            onEdit={(t) => { setEditing(t); setShowForm(true); }}
          />
        ))}
      </div>

      {showForm && (
        <TaskForm
          task={editing}
          lists={lists}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            load();
          }}
        />
      )}
    </div>
  );
}
