// Small fetch wrapper for the backend API (proxied through Next.js rewrites).
export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

// Session tokens live in sessionStorage so they disappear when the tab closes.
export const session = {
  get: (key) => (typeof window === 'undefined' ? null : window.sessionStorage.getItem(key)),
  set: (key, value) => window.sessionStorage.setItem(key, value),
  clear: (key) => window.sessionStorage.removeItem(key),
};
