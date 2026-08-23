import { useEffect, useState } from "react";
import { api } from "../api/client";

const empty = {
  title: "",
  notes: "",
  list_id: "",
  due_date: "",
  priority: "none",
  recurrence: "none",
  subtasks: [],
};

export default function TaskForm({ task, lists, onClose, onSaved }) {
  const [form, setForm] = useState(empty);
  const [subDraft, setSubDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        notes: task.notes || "",
        list_id: task.list_id || "",
        due_date: task.due_date || "",
        priority: task.priority || "none",
        recurrence: task.recurrence || "none",
        subtasks: task.subtasks || [],
      });
    } else {
      setForm(empty);
    }
  }, [task]);

  function addSubtask() {
    const t = subDraft.trim();
    if (!t) return;
    setForm((f) => ({ ...f, subtasks: [...f.subtasks, { title: t, completed: false }] }));
    setSubDraft("");
  }

  function removeSubtask(idx) {
    setForm((f) => ({ ...f, subtasks: f.subtasks.filter((_, i) => i !== idx) }));
  }

  async function handleSave() {
    if (!form.title.trim()) {
      setError("Judul tugas wajib diisi.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, list_id: form.list_id || null, due_date: form.due_date || null };
      if (task) {
        await api.updateTask(task.id, payload);
      } else {
        await api.createTask(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4">
      <div className="bg-ink-900 border border-ink-700 w-full sm:max-w-lg sm:rounded max-h-[92vh] overflow-y-auto rounded-t-xl sm:rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-700">
          <p className="font-display text-lg text-paper-100">{task ? "Sunting tugas" : "Tugas baru"}</p>
          <button onClick={onClose} className="text-paper-200/60 hover:text-ember-400 text-xl leading-none">×</button>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <input
            autoFocus
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Judul tugas..."
            className="bg-ink-800 border border-ink-700 rounded px-3 py-2.5 text-paper-100 placeholder:text-ink-600 outline-none focus:border-ember-500"
          />

          <textarea
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Catatan (opsional)"
            rows={2}
            className="bg-ink-800 border border-ink-700 rounded px-3 py-2.5 text-paper-200 placeholder:text-ink-600 outline-none focus:border-ember-500 resize-none text-sm"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-ink-600 text-[11px] font-mono uppercase mb-1.5">List</p>
              <select
                value={form.list_id}
                onChange={(e) => setForm((f) => ({ ...f, list_id: e.target.value }))}
                className="w-full bg-ink-800 border border-ink-700 rounded px-2.5 py-2 text-sm text-paper-100 outline-none focus:border-ember-500"
              >
                <option value="">Tanpa list</option>
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="text-ink-600 text-[11px] font-mono uppercase mb-1.5">Jatuh tempo</p>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
                className="w-full bg-ink-800 border border-ink-700 rounded px-2.5 py-2 text-sm text-paper-100 outline-none focus:border-ember-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-ink-600 text-[11px] font-mono uppercase mb-1.5">Prioritas</p>
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className="w-full bg-ink-800 border border-ink-700 rounded px-2.5 py-2 text-sm text-paper-100 outline-none focus:border-ember-500"
              >
                <option value="none">Tanpa prioritas</option>
                <option value="low">Rendah</option>
                <option value="medium">Sedang</option>
                <option value="high">Tinggi</option>
              </select>
            </div>
            <div>
              <p className="text-ink-600 text-[11px] font-mono uppercase mb-1.5">Ulangi</p>
              <select
                value={form.recurrence}
                onChange={(e) => setForm((f) => ({ ...f, recurrence: e.target.value }))}
                className="w-full bg-ink-800 border border-ink-700 rounded px-2.5 py-2 text-sm text-paper-100 outline-none focus:border-ember-500"
              >
                <option value="none">Sekali</option>
                <option value="daily">Harian</option>
                <option value="weekly">Mingguan</option>
                <option value="monthly">Bulanan</option>
                <option value="yearly">Tahunan</option>
              </select>
            </div>
          </div>

          <div>
            <p className="text-ink-600 text-[11px] font-mono uppercase mb-1.5">Subtask</p>
            <div className="flex flex-col gap-1.5 mb-2">
              {form.subtasks.map((s, i) => (
                <div key={i} className="flex items-center gap-2 bg-ink-800 rounded px-2.5 py-1.5">
                  <span className="text-sm text-paper-200 flex-1">{s.title}</span>
                  <button onClick={() => removeSubtask(i)} className="text-ink-600 hover:text-rose-400 text-xs">×</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={subDraft}
                onChange={(e) => setSubDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSubtask();
                  }
                }}
                placeholder="Tambah subtask..."
                className="flex-1 bg-ink-800 border border-ink-700 rounded px-2.5 py-1.5 text-sm text-paper-100 placeholder:text-ink-600 outline-none focus:border-ember-500"
              />
              <button onClick={addSubtask} className="text-ember-400 hover:text-ember-500 text-sm px-2">+ Tambah</button>
            </div>
          </div>

          {error && <p className="text-rose-400 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 bg-ember-500 hover:bg-ember-600 disabled:opacity-50 text-ink-950 font-medium rounded py-2.5 transition-colors"
            >
              {saving ? "Menyimpan..." : "Simpan tugas"}
            </button>
            <button
              onClick={onClose}
              className="px-4 border border-ink-700 text-paper-200 rounded hover:border-ink-600"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
