import { useState } from "react";
import { api } from "../api/client";
import PriorityBadge from "./PriorityBadge";
import RecurrenceBadge from "./RecurrenceBadge";
import { listColorClasses } from "./listColors";

function isOverdue(task) {
  if (!task.due_date || task.completed) return false;
  return task.due_date < new Date().toISOString().slice(0, 10);
}

export default function TaskItem({ task, list, onChange, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);

  async function toggleTask() {
    setBusy(true);
    try {
      const updated = await api.toggleTask(task.id);
      onChange(updated);
    } finally {
      setBusy(false);
    }
  }

  async function toggleSub(subId) {
    const updated = await api.toggleSubtask(task.id, subId);
    onChange(updated);
  }

  async function handleDelete() {
    if (!confirm("Hapus tugas ini?")) return;
    await api.deleteTask(task.id);
    onChange(null, task.id);
  }

  const doneSubtasks = task.subtasks?.filter((s) => s.completed).length || 0;

  return (
    <div className="bg-ink-900 border border-ink-700 rounded overflow-hidden">
      <div className="flex items-start gap-3 p-3 sm:p-4">
        <button
          onClick={toggleTask}
          disabled={busy}
          className={`mt-0.5 w-5 h-5 rounded border shrink-0 flex items-center justify-center transition-colors ${
            task.completed
              ? "bg-ember-500 border-ember-500 text-ink-950"
              : "border-ink-600 hover:border-ember-500"
          }`}
        >
          {task.completed && "✓"}
        </button>

        <div className="flex-1 min-w-0" onClick={() => onEdit(task)}>
          <div className="flex items-center gap-2 flex-wrap cursor-pointer">
            <p className={`text-sm sm:text-base ${task.completed ? "line-through text-paper-200/40" : "text-paper-100"}`}>
              {task.title}
            </p>
            <PriorityBadge priority={task.priority} />
            <RecurrenceBadge recurrence={task.recurrence} />
          </div>
          <div className="flex items-center gap-2 flex-wrap mt-1">
            {list && (
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${listColorClasses[list.color] || listColorClasses.ember}`}>
                {list.name}
              </span>
            )}
            {task.due_date && (
              <span className={`text-[10px] font-mono ${isOverdue(task) ? "text-rose-400" : "text-ink-600"}`}>
                {new Date(task.due_date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                {isOverdue(task) && " · terlambat"}
              </span>
            )}
            {task.subtasks?.length > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded((v) => !v);
                }}
                className="text-[10px] font-mono text-dusk-400 hover:text-ember-400"
              >
                {doneSubtasks}/{task.subtasks.length} subtask {expanded ? "▲" : "▼"}
              </button>
            )}
          </div>
        </div>

        <button
          onClick={handleDelete}
          className="text-ink-600 hover:text-rose-400 text-xs shrink-0 px-1"
        >
          hapus
        </button>
      </div>

      {expanded && task.subtasks?.length > 0 && (
        <div className="border-t border-ink-700 px-4 py-2 flex flex-col gap-1.5 bg-ink-800/40">
          {task.subtasks.map((s) => (
            <label key={s.id} className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={s.completed}
                onChange={() => toggleSub(s.id)}
                className="accent-ember-500"
              />
              <span className={s.completed ? "line-through text-paper-200/40" : "text-paper-200/80"}>
                {s.title}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
