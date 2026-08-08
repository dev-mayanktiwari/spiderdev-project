const API_BASE = import.meta.env.VITE_API_URL ?? "/api";

// where the short links themselves live — the backend's BASE_URL
export const SHORT_BASE =
  import.meta.env.VITE_SHORT_BASE ?? "http://localhost:3000";

const TOKEN_KEY = "spiderdev.token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/** Thrown for any non-2xx response, carrying the status so callers can branch. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0);
  }

  if (res.status === 204) return null;

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new ApiError(data?.error ?? `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const api = {
  register: (email, password) =>
    request("/auth/register", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),

  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),

  listLinks: () => request("/links"),

  createLink: (longUrl) =>
    request("/links", { method: "POST", body: { longUrl } }),

  deleteLink: (id) => request(`/links/${id}`, { method: "DELETE" }),
};

export const shortUrlFor = (slug) => `${SHORT_BASE}/${slug}`;
