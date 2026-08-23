const express = require("express");
const crypto = require("crypto");
const db = require("./db");
const { isSetup, setPin, verifyPin, issueToken, authMiddleware } = require("./auth");
const { nextDueDate } = require("./recurrence");

const router = express.Router();

// ---------- Auth ----------
router.get("/auth/status", (req, res) => {
  res.json({ setup: isSetup() });
});

router.post("/auth/setup", (req, res) => {
  const { pin } = req.body;
  if (isSetup()) return res.status(400).json({ error: "PIN sudah pernah dibuat." });
  if (!pin || String(pin).length < 4) {
    return res.status(400).json({ error: "PIN minimal 4 digit/karakter." });
  }
  setPin(String(pin));
  res.json({ token: issueToken() });
});

router.post("/auth/login", (req, res) => {
  const { pin } = req.body;
  if (!isSetup()) return res.status(400).json({ error: "Belum ada PIN. Buat PIN dulu." });
  if (!verifyPin(String(pin || ""))) {
    return res.status(401).json({ error: "PIN salah." });
  }
  res.json({ token: issueToken() });
});

router.post("/auth/change-pin", authMiddleware, (req, res) => {
  const { currentPin, newPin } = req.body;
  if (!verifyPin(String(currentPin || ""))) {
    return res.status(401).json({ error: "PIN saat ini salah." });
  }
  if (!newPin || String(newPin).length < 4) {
    return res.status(400).json({ error: "PIN baru minimal 4 digit/karakter." });
  }
  setPin(String(newPin));
  res.json({ ok: true });
});

// ---------- Everything below requires auth ----------
router.use(authMiddleware);

// ---------- Lists ----------
router.get("/lists", (req, res) => {
  const rows = db.prepare("SELECT * FROM lists ORDER BY position ASC, created_at ASC").all();
  res.json(rows);
});

router.post("/lists", (req, res) => {
  const { name, color } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: "Nama list wajib diisi." });
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const maxPos = db.prepare("SELECT MAX(position) as p FROM lists").get();
  db.prepare(
    "INSERT INTO lists (id, name, color, position, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(id, name.trim(), color || "ember", (maxPos.p ?? -1) + 1, now);
  res.status(201).json(db.prepare("SELECT * FROM lists WHERE id = ?").get(id));
});

router.put("/lists/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM lists WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "List tidak ditemukan." });
  const { name, color } = req.body;
  db.prepare("UPDATE lists SET name = ?, color = ? WHERE id = ?").run(
    name?.trim() || existing.name,
    color || existing.color,
    req.params.id
  );
  res.json(db.prepare("SELECT * FROM lists WHERE id = ?").get(req.params.id));
});

router.delete("/lists/:id", (req, res) => {
  db.prepare("UPDATE tasks SET list_id = NULL WHERE list_id = ?").run(req.params.id);
  const info = db.prepare("DELETE FROM lists WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "List tidak ditemukan." });
  res.json({ ok: true });
});

// ---------- Tasks ----------
function attachSubtasks(task) {
  const subtasks = db
    .prepare("SELECT * FROM subtasks WHERE task_id = ? ORDER BY position ASC")
    .all(task.id)
    .map((s) => ({ ...s, completed: !!s.completed }));
  return { ...task, completed: !!task.completed, subtasks };
}

router.get("/tasks", (req, res) => {
  const { list_id, status, priority, due_before, due_after, q } = req.query;
  let sql = "SELECT * FROM tasks WHERE 1=1";
  const params = [];

  if (list_id) {
    sql += " AND list_id = ?";
    params.push(list_id);
  }
  if (status === "completed") {
    sql += " AND completed = 1";
  } else if (status === "pending") {
    sql += " AND completed = 0";
  }
  if (priority) {
    sql += " AND priority = ?";
    params.push(priority);
  }
  if (due_before) {
    sql += " AND due_date <= ?";
    params.push(due_before);
  }
  if (due_after) {
    sql += " AND due_date >= ?";
    params.push(due_after);
  }
  if (q) {
    sql += " AND (title LIKE ? OR notes LIKE ?)";
    params.push(`%${q}%`, `%${q}%`);
  }
  sql += " ORDER BY position ASC, created_at ASC";

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(attachSubtasks));
});

router.get("/tasks/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Tugas tidak ditemukan." });
  res.json(attachSubtasks(row));
});

router.post("/tasks", (req, res) => {
  const { title, notes, list_id, due_date, priority, recurrence, subtasks } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: "Judul tugas wajib diisi." });

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const maxPos = db.prepare("SELECT MAX(position) as p FROM tasks").get();

  db.prepare(
    `INSERT INTO tasks (id, list_id, title, notes, due_date, priority, recurrence, completed, position, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`
  ).run(
    id,
    list_id || null,
    title.trim(),
    notes || "",
    due_date || null,
    priority || "none",
    recurrence || "none",
    (maxPos.p ?? -1) + 1,
    now,
    now
  );

  if (Array.isArray(subtasks)) {
    subtasks.forEach((s, i) => {
      if (!s.title || !s.title.trim()) return;
      db.prepare(
        "INSERT INTO subtasks (id, task_id, title, completed, position) VALUES (?, ?, ?, 0, ?)"
      ).run(crypto.randomUUID(), id, s.title.trim(), i);
    });
  }

  res.status(201).json(attachSubtasks(db.prepare("SELECT * FROM tasks WHERE id = ?").get(id)));
});

router.put("/tasks/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Tugas tidak ditemukan." });

  const { title, notes, list_id, due_date, priority, recurrence, subtasks } = req.body;
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE tasks SET title = ?, notes = ?, list_id = ?, due_date = ?, priority = ?, recurrence = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    title !== undefined ? title.trim() : existing.title,
    notes !== undefined ? notes : existing.notes,
    list_id !== undefined ? list_id : existing.list_id,
    due_date !== undefined ? due_date : existing.due_date,
    priority !== undefined ? priority : existing.priority,
    recurrence !== undefined ? recurrence : existing.recurrence,
    now,
    req.params.id
  );

  if (Array.isArray(subtasks)) {
    db.prepare("DELETE FROM subtasks WHERE task_id = ?").run(req.params.id);
    subtasks.forEach((s, i) => {
      if (!s.title || !s.title.trim()) return;
      db.prepare(
        "INSERT INTO subtasks (id, task_id, title, completed, position) VALUES (?, ?, ?, ?, ?)"
      ).run(s.id || crypto.randomUUID(), req.params.id, s.title.trim(), s.completed ? 1 : 0, i);
    });
  }

  res.json(attachSubtasks(db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id)));
});

// Toggle complete — menangani logika recurrence
router.post("/tasks/:id/toggle", (req, res) => {
  const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id);
  if (!task) return res.status(404).json({ error: "Tugas tidak ditemukan." });

  const now = new Date().toISOString();
  const willComplete = !task.completed;

  if (willComplete && task.recurrence && task.recurrence !== "none") {
    // Tugas berulang: jangan tandai selesai permanen, majukan ke tanggal berikutnya
    const newDue = nextDueDate(task.due_date, task.recurrence);
    db.prepare(
      "UPDATE tasks SET due_date = ?, completed = 0, updated_at = ? WHERE id = ?"
    ).run(newDue, now, req.params.id);
    db.prepare("UPDATE subtasks SET completed = 0 WHERE task_id = ?").run(req.params.id);
  } else {
    db.prepare("UPDATE tasks SET completed = ?, updated_at = ? WHERE id = ?").run(
      willComplete ? 1 : 0,
      now,
      req.params.id
    );
  }

  res.json(attachSubtasks(db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id)));
});

router.post("/tasks/:id/subtasks/:subId/toggle", (req, res) => {
  const sub = db.prepare("SELECT * FROM subtasks WHERE id = ? AND task_id = ?").get(req.params.subId, req.params.id);
  if (!sub) return res.status(404).json({ error: "Subtask tidak ditemukan." });
  db.prepare("UPDATE subtasks SET completed = ? WHERE id = ?").run(sub.completed ? 0 : 1, req.params.subId);
  res.json(attachSubtasks(db.prepare("SELECT * FROM tasks WHERE id = ?").get(req.params.id)));
});

router.put("/tasks/:id/reorder", (req, res) => {
  const { position } = req.body;
  db.prepare("UPDATE tasks SET position = ? WHERE id = ?").run(position, req.params.id);
  res.json({ ok: true });
});

router.delete("/tasks/:id", (req, res) => {
  const info = db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "Tugas tidak ditemukan." });
  res.json({ ok: true });
});

// ---------- Stats ----------
router.get("/stats", (req, res) => {
  const tasks = db.prepare("SELECT * FROM tasks").all();
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const overdue = tasks.filter(
    (t) => !t.completed && t.due_date && t.due_date < new Date().toISOString().slice(0, 10)
  ).length;

  const byDay = {};
  for (const t of tasks) {
    if (t.completed) {
      const day = t.updated_at.slice(0, 10);
      byDay[day] = (byDay[day] || 0) + 1;
    }
  }

  const byPriority = { high: 0, medium: 0, low: 0, none: 0 };
  for (const t of tasks) {
    if (!t.completed) byPriority[t.priority || "none"] = (byPriority[t.priority || "none"] || 0) + 1;
  }

  res.json({ total, completed, pending: total - completed, overdue, heatmap: byDay, byPriority });
});

// ---------- Export ----------
router.get("/export", (req, res) => {
  const lists = db.prepare("SELECT * FROM lists").all();
  const tasks = db.prepare("SELECT * FROM tasks").all().map(attachSubtasks);
  res.json({ lists, tasks });
});

module.exports = router;
