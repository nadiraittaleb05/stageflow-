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
  if (body) headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const firstValidationError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : null;
    const error = new Error(firstValidationError || data?.message || "Une erreur est survenue.");
    error.status = response.status;
    error.fields = data?.errors;
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

export const getOffers = () => request("/api/entreprise/offres");
export const createOffer = (offer) =>
  request("/api/entreprise/offres", { method: "POST", body: offer });
export const updateOffer = (id, offer) =>
  request(`/api/entreprise/offres/${id}`, { method: "PUT", body: offer });
export const closeOffer = (id) =>
  request(`/api/entreprise/offres/${id}/cloturer`, { method: "PATCH" });
export const getApplications = () => request("/api/entreprise/candidatures");
export const updateApplication = (id, statut) =>
  request(`/api/entreprise/candidatures/${id}`, {
    method: "PATCH",
    body: { statut },
  });
export const getTrainees = () => request("/api/entreprise/stagiaires");
export const finishInternship = (id, evaluation) =>
  request(`/api/entreprise/stagiaires/${id}/fin`, {
    method: "POST",
    body: evaluation,
  });

export async function downloadCv(id) {
  const token = csrfToken();
  const response = await fetch(`${API_URL}/api/entreprise/candidatures/${id}/cv`, {
    credentials: "include",
    headers: token ? { "X-XSRF-TOKEN": token } : {},
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || "Impossible de télécharger le CV.");
  }

  return response.blob();
}

export async function downloadConvention(id) {
  const token = csrfToken();
  const response = await fetch(`${API_URL}/api/entreprise/candidatures/${id}/convention`, {
    credentials: "include",
    headers: token ? { "X-XSRF-TOKEN": token } : {},
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || "Impossible de télécharger la convention.");
  }

  return response.blob();
}
