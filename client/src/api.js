const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.message || `Request failed (${res.status})`);
  }
  return payload;
}

export const api = {
  getSummary: () => request("/applications/summary"),
  getApplications: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== "all") query.set(k, v);
    });
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/applications${suffix}`);
  },
  getApplication: (id) => request(`/applications/${id}`),
  createApplication: (body) =>
    request("/applications", { method: "POST", body: JSON.stringify(body) }),
  updateApplication: (id, body) =>
    request(`/applications/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  deleteApplication: (id) =>
    request(`/applications/${id}`, { method: "DELETE" }),
  addNote: (id, text) =>
    request(`/applications/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
  deleteNote: (id, noteId) =>
    request(`/applications/${id}/notes/${noteId}`, { method: "DELETE" }),
};
