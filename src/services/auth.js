const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function csrfToken() {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("XSRF-TOKEN="));

  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : "";
}

async function ensureCsrfCookie() {
  const response = await fetch(`${API_URL}/sanctum/csrf-cookie`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Impossible d'initialiser la session sécurisée.");
  }
}

async function request(path, { method = "GET", body } = {}) {
  const headers = new Headers({ Accept: "application/json" });

  if (body) {
    headers.set("Content-Type", "application/json");
  }

  const token = csrfToken();
  if (token) {
    headers.set("X-XSRF-TOKEN", token);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    const firstValidationError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : null;
    const error = new Error(firstValidationError || data?.message || "Une erreur est survenue.");
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function login(credentials) {
  await ensureCsrfCookie();
  return request("/api/login", { method: "POST", body: credentials });
}

export async function register(details) {
  await ensureCsrfCookie();
  return request("/api/register", { method: "POST", body: details });
}

export function getAuthenticatedUser() {
  return request("/api/user");
}

export async function logout() {
  await ensureCsrfCookie();
  return request("/api/logout", { method: "POST" });
}
