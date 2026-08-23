import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import TaskItem from "../components/TaskItem";
import TaskForm from "../components/TaskForm";

export default function Today() {
  const [tasks, setTasks] = useState([]);
  const [lists, setLists] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  function load() {
    api.listTasks({ status: "pending" }).then((rows) => {
      setTasks(rows.filter((t) => t.due_date && t.due_date <= today));
    });
    api.listLists().then(setLists);
  }

  useEffect(load, []);

  function handleChange(updated, deletedId) {
    if (deletedId) {
      setTasks((prev) => prev.filter((t) => t.id !== deletedId));
      return;
    }
    load();
  }

  const listById = Object.fromEntries(lists.map((l) => [l.id, l]));
  const overdue = tasks.filter((t) => t.due_date < today);
  const dueToday = tasks.filter((t) => t.due_date === today);

  const dateLabel = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="max-w-3xl">
      <header className="mb-6">
        <p className="text-ink-600 font-mono text-xs uppercase tracking-widest mb-1">{dateLabel}</p>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h1 className="font-display text-2xl sm:text-3xl text-paper-100">Hari Ini</h1>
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
      </header>

      {overdue.length > 0 && (
        <div className="mb-6">
          <p className="text-rose-400 text-xs font-mono uppercase tracking-wide mb-2">Terlambat</p>
          <div className="flex flex-col gap-2">
            {overdue.map((t) => (
              <TaskItem key={t.id} task={t} list={listById[t.list_id]} onChange={handleChange} onEdit={(t) => { setEditing(t); setShowForm(true); }} />
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-ink-600 text-xs font-mono uppercase tracking-wide mb-2">Jatuh tempo hari ini</p>
        {dueToday.length === 0 ? (
          <p className="text-ink-600 text-sm py-8 text-center border border-dashed border-ink-700 rounded">
            Tidak ada tugas untuk hari ini. Lihat <Link to="/tugas" className="text-ember-400">semua tugas</Link>.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {dueToday.map((t) => (
              <TaskItem key={t.id} task={t} list={listById[t.list_id]} onChange={handleChange} onEdit={(t) => { setEditing(t); setShowForm(true); }} />
            ))}
          </div>
        )}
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
