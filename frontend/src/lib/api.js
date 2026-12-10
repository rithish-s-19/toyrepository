import axios from "axios";

/**
 * List of authorized domains for secure API requests.
 * Includes local dev environments and official toy e-commerce backend domains.
 */
function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, "");
  }
  return import.meta.env.PROD ? "https://toyrepository.onrender.com" : "";
}

function getConfiguredApiHost() {
  const configured = getApiBaseUrl();
  if (!configured) return null;
  try {
    return new URL(configured).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export const WHITELISTED_DOMAINS = [
  "localhost",
  "127.0.0.1",
  "onrender.com",
  "api.toyjoy.com",
  "toyjoy-store.com",
  "jsonplaceholder.typicode.com",
  ...(getConfiguredApiHost() ? [getConfiguredApiHost()] : [])
];

/**
 * Validates whether a given URL or hostname is permitted under domain whitelisting.
 * Relative URLs (e.g. '/api/toys') are inherently same-origin and allowed.
 * Enforces HTTPS for external non-localhost URLs in production.
 *
 * @param {string} url - Target URL to check
 * @returns {{ allowed: boolean, domain: string, reason?: string }}
 */
export function isDomainWhitelisted(url) {
  if (!url || typeof url !== "string") {
    return { allowed: false, domain: "unknown", reason: "Invalid URL provided." };
  }

  // Same-origin relative URLs are safe and allowed
  if (url.startsWith("/") && !url.startsWith("//")) {
    return { allowed: true, domain: "same-origin" };
  }

  try {
    const baseOrigin = typeof window !== "undefined" ? window.location.origin : "http://localhost";
    const parsed = new URL(url, baseOrigin);
    const hostname = parsed.hostname.toLowerCase();
    const isLocal = hostname === "localhost" || hostname === "127.0.0.1";

    if (import.meta.env.PROD && !isLocal && parsed.protocol !== "https:") {
      return {
        allowed: false,
        domain: hostname,
        reason: "HTTPS is required for all external API calls in production."
      };
    }

    // Check exact domain match or authorized subdomain
    const isAllowed = WHITELISTED_DOMAINS.some((allowed) => {
      const allowedLower = allowed.toLowerCase();
      return hostname === allowedLower || hostname.endsWith(`.${allowedLower}`);
    });

    if (isAllowed) {
      return { allowed: true, domain: hostname };
    }

    return {
      allowed: false,
      domain: hostname,
      reason: `Domain '${hostname}' is not in the authorized whitelist.`
    };
  } catch {
    return { allowed: false, domain: "invalid", reason: "Malformed URL." };
  }
}

/**
 * Pre-configured Axios instance with security defaults.
 */
export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 45000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  }
});

// Request Interceptor: Enforce domain whitelisting before any network request leaves the browser
apiClient.interceptors.request.use(
  (config) => {
    // Resolve effective request URL
    const targetUrl = config.url?.startsWith("http")
      ? config.url
      : (config.baseURL ? `${config.baseURL.replace(/\/+$/, "")}/${config.url?.replace(/^\/+/, "")}` : config.url);

    const check = isDomainWhitelisted(targetUrl);

    if (!check.allowed) {
      const blockedError = new Error(
        `[Security Whitelist Blocked] Request to untrusted domain '${check.domain}' was intercepted and prevented.`
      );
      blockedError.isSecurityBlock = true;
      blockedError.blockedDomain = check.domain;
      blockedError.code = "ERR_DOMAIN_NOT_WHITELISTED";
      return Promise.reject(blockedError);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format user-friendly error messages
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let friendlyMessage = "An unexpected error occurred while contacting the server.";

    if (error.isSecurityBlock) {
      friendlyMessage = error.message;
    } else if (error.response) {
      // Server responded with an error status
      const status = error.response.status;
      const serverMsg = error.response.data?.message;
      if (serverMsg) friendlyMessage = serverMsg;
      else if (status === 400) friendlyMessage = "Invalid request. Please check your input.";
      else if (status === 401) friendlyMessage = "Session expired. Please log in again.";
      else if (status === 403) friendlyMessage = "You do not have permission to perform this action.";
      else if (status === 404) friendlyMessage = "Requested resource was not found.";
      else if (status === 502 || status === 503 || status === 504) {
        friendlyMessage = "Backend server is waking up. Please wait a few seconds and try again.";
      } else if (status >= 500) friendlyMessage = "Internal server error. Please try again later.";
    } else if (error.request) {
      // Network failure / timeout
      friendlyMessage = "Network error: Unable to reach the server. Please check your connection.";
    }

    error.friendlyMessage = friendlyMessage;
    return Promise.reject(error);
  }
);

/**
 * Express Backend API helpers (secured by Axios domain whitelisting)
 */
export async function getToys() {
  const res = await apiClient.get("/api/toys");
  return res.data?.data || res.data;
}

export async function createToyApi(toyData) {
  const res = await apiClient.post("/api/toys", toyData);
  return res.data?.data || res.data;
}

export async function updateToyApi(id, toyData) {
  const res = await apiClient.put(`/api/toys/${id}`, toyData);
  return res.data?.data || res.data;
}

export async function deleteToyApi(id) {
  const res = await apiClient.delete(`/api/toys/${id}`);
  return res.data;
}

export async function checkBackendHealth() {
  const res = await apiClient.get("/api/health");
  return res.data;
}

export async function loginApi(credentials) {
  const res = await apiClient.post("/api/users/login", credentials);
  return res.data?.data || res.data;
}

export async function registerApi(userData) {
  const res = await apiClient.post("/api/users/register", userData);
  return res.data?.data || res.data;
}

export async function getProfileApi() {
  const res = await apiClient.get("/api/users/profile");
  return res.data?.data || res.data;
}

export async function logoutApi() {
  const res = await apiClient.post("/api/users/logout");
  return res.data;
}

export async function askAssistantApi(message) {
  const res = await apiClient.post("/api/ai/chat", { message });
  return res.data?.data?.answer;
}

export async function getWorkspaceSnapshot() {
  const res = await apiClient.get("/api/workspace");
  return res.data.data;
}

export async function getUsersApi() {
  const res = await apiClient.get("/api/users");
  return res.data?.data || res.data;
}

export async function createOrderApi(orderData) {
  const res = await apiClient.post("/api/orders", orderData);
  return res.data?.data || res.data;
}

export async function getOrdersApi() {
  const res = await apiClient.get("/api/orders");
  return res.data?.data || res.data;
}

export async function updateOrderStatusApi(orderId, status) {
  const res = await apiClient.patch(`/api/orders/${orderId}/status`, { status });
  return res.data?.data || res.data;
}

export default apiClient;
