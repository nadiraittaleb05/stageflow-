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
    error.fields = data?.errors;
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

export const getStudentOffers = () => request("/api/etudiant/offres");
export const applyToOffer = (offerId, application) =>
  request(`/api/etudiant/offres/${offerId}/candidatures`, {
    method: "POST",
    body: application,
  });
export const getStudentApplications = () => request("/api/etudiant/candidatures");
export const getStudentProfile = () => request("/api/etudiant/profil");
export const updateStudentProfile = (profile) =>
  request("/api/etudiant/profil", { method: "PUT", body: profile });
export const uploadStudentCv = (file) => {
  const body = new FormData();
  body.append("cv", file);
  return request("/api/etudiant/profil/cv", { method: "POST", body });
};
export async function downloadStudentCv() {
  const token = csrfToken();
  const response = await fetch(`${API_URL}/api/etudiant/profil/cv`, {
    credentials: "include",
    headers: token ? { "X-XSRF-TOKEN": token } : {},
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.message || "Impossible de télécharger le CV.");
  }

  return response.blob();
}
