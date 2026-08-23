const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function getToken() {
  return localStorage.getItem("todo_token");
}

export function setToken(token) {
  localStorage.setItem("todo_token", token);
}

export function clearToken() {
  localStorage.removeItem("todo_token");
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Permintaan gagal (${res.status})`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  authStatus: () => request("/auth/status"),
  setupPin: (pin) => request("/auth/setup", { method: "POST", body: JSON.stringify({ pin }) }),
  login: (pin) => request("/auth/login", { method: "POST", body: JSON.stringify({ pin }) }),
  changePin: (currentPin, newPin) =>
    request("/auth/change-pin", { method: "POST", body: JSON.stringify({ currentPin, newPin }) }),

  listLists: () => request("/lists"),
  createList: (data) => request("/lists", { method: "POST", body: JSON.stringify(data) }),
  updateList: (id, data) => request(`/lists/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteList: (id) => request(`/lists/${id}`, { method: "DELETE" }),

  listTasks: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/tasks${qs ? `?${qs}` : ""}`);
  },
  getTask: (id) => request(`/tasks/${id}`),
  createTask: (data) => request("/tasks", { method: "POST", body: JSON.stringify(data) }),
  updateTask: (id, data) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  toggleTask: (id) => request(`/tasks/${id}/toggle`, { method: "POST" }),
  toggleSubtask: (taskId, subId) => request(`/tasks/${taskId}/subtasks/${subId}/toggle`, { method: "POST" }),
  reorderTask: (id, position) => request(`/tasks/${id}/reorder`, { method: "PUT", body: JSON.stringify({ position }) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),

  stats: () => request("/stats"),
  exportAll: () => request("/export"),
};
