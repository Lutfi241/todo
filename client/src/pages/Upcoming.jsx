import { useEffect, useState } from "react";
import { api } from "../api/client";
import TaskItem from "../components/TaskItem";
import TaskForm from "../components/TaskForm";

function nextDays(n) {
  const arr = [];
  const today = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    arr.push(d.toISOString().slice(0, 10));
  }
  return arr;
}

export default function Upcoming() {
  const [tasks, setTasks] = useState([]);
  const [lists, setLists] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const days = nextDays(7);

  function load() {
    api.listTasks({ status: "pending", due_after: days[0], due_before: days[days.length - 1] }).then(setTasks);
    api.listLists().then(setLists);
  }

  useEffect(load, []);

  function handleChange() {
    load();
  }

  const listById = Object.fromEntries(lists.map((l) => [l.id, l]));
  const grouped = days.map((day) => ({
    day,
    tasks: tasks.filter((t) => t.due_date === day),
  }));

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-6">
        <h1 className="font-display text-xl sm:text-2xl text-paper-100">Akan Datang · 7 Hari</h1>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="bg-ember-500 hover:bg-ember-600 text-ink-950 font-medium rounded px-4 py-2 text-sm transition-colors"
        >
          + Tugas baru
        </button>
      </div>

      <div className="flex flex-col gap-5">
        {grouped.map(({ day, tasks: dayTasks }) => (
          <div key={day}>
            <p className="text-ink-600 text-xs font-mono uppercase tracking-wide mb-2">
              {new Date(day).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })}
            </p>
            {dayTasks.length === 0 ? (
              <p className="text-ink-700 text-xs italic pl-1">tidak ada tugas</p>
            ) : (
              <div className="flex flex-col gap-2">
                {dayTasks.map((t) => (
                  <TaskItem
                    key={t.id}
                    task={t}
                    list={listById[t.list_id]}
                    onChange={handleChange}
                    onEdit={(t) => { setEditing(t); setShowForm(true); }}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {showForm && (
        <TaskForm
          task={editing}
          lists={lists}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}
    </div>
  );
}
