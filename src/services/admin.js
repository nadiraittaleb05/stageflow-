const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function csrfToken() {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("XSRF-TOKEN="));

  return cookie ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)) : "";
}

async function request(path, { method = "GET", body } = {}) {
  const headers = new Headers({ Accept: "application/json" });
  const token = csrfToken();
  if (token) headers.set("X-XSRF-TOKEN", token);

  let requestBody;
  if (body instanceof FormData) {
    requestBody = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers,
    body: requestBody,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const firstValidationError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : null;
    const error = new Error(firstValidationError || data?.message || "Une erreur est survenue.");
    error.status = response.status;
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

export const getAdminStudents = () => request("/api/admin/etudiants");
export const getAdminOffers = () => request("/api/admin/offres");
export const toggleOfferVisibility = (id) =>
  request(`/api/admin/offres/${id}/visibilite`, { method: "PATCH" });
export const getAdminUsers = () => request("/api/admin/utilisateurs");
export const updateUser = (id, credentials) =>
  request(`/api/admin/utilisateurs/${id}`, { method: "PUT", body: credentials });
export const updateUserStatus = (id, statut) =>
  request(`/api/admin/utilisateurs/${id}/statut`, {
    method: "PATCH",
    body: { statut },
  });
export const deleteUser = (id) =>
  request(`/api/admin/utilisateurs/${id}`, { method: "DELETE" });
export const getConventions = () => request("/api/admin/conventions");
export const getConventionDocument = () => request("/api/admin/convention-document");
export const uploadConvention = (file) => {
  const body = new FormData();
  body.append("fichier", file);
  return request("/api/admin/convention-document", { method: "POST", body });
};
export const confirmConvention = (id) =>
  request(`/api/admin/conventions/${id}/confirmer`, { method: "POST" });
export const retryConventionEmail = (id) =>
  request(`/api/admin/conventions/${id}/relancer`, { method: "POST" });
