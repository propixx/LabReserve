import { mockRequest } from "./mockApi.js";

// During local development Vite proxies /api to the Express server. Production
// deployments can still provide an absolute VITE_API_URL.
const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
let accessToken = sessionStorage.getItem("labreserve_access_token") || "";
let refreshPromise = null;

export const isDemoMode = DEMO_MODE;

export function setAccessToken(token) {
  accessToken = token || "";
  if (token) sessionStorage.setItem("labreserve_access_token", token);
  else sessionStorage.removeItem("labreserve_access_token");
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({ error: { message: "Invalid server response" } }));
  if (!response.ok) {
    const error = new Error(payload.error?.message || "Request failed");
    error.status = response.status;
    error.details = payload.error?.details;
    throw error;
  }
  return payload;
}

async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" })
      .then(parseResponse)
      .then((payload) => { setAccessToken(payload.data.accessToken); return payload; })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export async function request(path, options = {}, retry = true) {
  const method = options.method || "GET";
  if (DEMO_MODE) return mockRequest(path, { ...options, method });

  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: { ...(isFormData ? {} : { "Content-Type": "application/json" }), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...options.headers },
    body: options.body === undefined ? undefined : isFormData ? options.body : JSON.stringify(options.body)
  });

  if (response.status === 401 && retry && !path.startsWith("/auth/")) {
    await refreshSession();
    return request(path, options, false);
  }
  return parseResponse(response);
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  delete: (path) => request(path, { method: "DELETE" })
};
