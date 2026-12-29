// (Token is fetched from the BetterAuth jwt endpoint using the session cookie.)
const base = (process.env.NEXT_PUBLIC_SERVER_BASE_URL || "http://localhost:5000").trim().replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let cachedToken: { token: string; expiresAt: number } | null = null;

/** Signed JWT from BetterAuth's jwt plugin. Cached briefly; never stored persistently. */
async function getApiToken(force = false): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (!force && cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.token;
  try {
    // GET /api/auth/token (jwt plugin) exchanges the session cookie for a signed JWT.
    // (authClient.jwt only exposes jwks() in better-auth 1.7, so call the endpoint directly.)
    const jwtRes = await fetch(`${base}/api/auth/token`, { credentials: "include" });
    const payload = await jwtRes.json().catch(() => ({}));
    const token = payload?.token as string | undefined;
    if (token) cachedToken = { token, expiresAt: Date.now() + 4 * 60 * 1000 };
    return token || null;
  } catch {
    return null; // network hiccups must not clear the session
  }
}

async function doFetch(path: string, init: RequestInit, retried = false): Promise<Response> {
  const token = await getApiToken(retried);
  const headers: Record<string, string> = { ...(init.headers as Record<string, string> | undefined) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (init.body && typeof init.body === "string" && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
  const res = await fetch(`${base}${path}`, { credentials: "include", ...init, headers });
  // One silent retry with a fresh token on 401 — ordinary network/token errors never log the user out.
  if (res.status === 401 && !retried && token) {
    cachedToken = null;
    return doFetch(path, init, true);
  }
  return res;
}

async function parse<T>(res: Response): Promise<T> {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload?.success === false) {
    throw new ApiError(payload?.message || `Request failed (${res.status})`, res.status, payload?.code);
  }
  return (payload?.data ?? payload) as T;
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  return parse<T>(await doFetch(path, init));
}

export const apiGet = <T = unknown>(path: string) => api<T>(path);
export const apiPost = <T = unknown>(path: string, body?: unknown) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) });
export const apiPatch = <T = unknown>(path: string, body?: unknown) =>
  api<T>(path, { method: "PATCH", body: JSON.stringify(body ?? {}) });
export const apiDelete = <T = unknown>(path: string) => api<T>(path, { method: "DELETE" });

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const token = await getApiToken();
  const res = await fetch(`${base}/api/upload/image`, {
    method: "POST",
    credentials: "include",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload?.success === false) {
    throw new ApiError(payload?.message || "Image upload failed", res.status, payload?.code);
  }
  return payload.data.url as string;
}

export { base as SERVER_URL };
