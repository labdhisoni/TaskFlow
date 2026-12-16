const BASE = import.meta.env.VITE_API_URL || '';
export const tokenStore = {
  get: () => localStorage.getItem('tf_token'),
  set: (t) => localStorage.setItem('tf_token', t),
  clear: () => localStorage.removeItem('tf_token'),
};
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(tokenStore.get() && { Authorization: `Bearer ${tokenStore.get()}` }) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new Error('Cannot reach the server. Check your connection'); }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) onUnauthorized();
    const detail = data.errors?.map((e) => e.message).join('. ');
    throw new Error(detail || data.message || 'Request failed');
  }
  return data;
}
export const api = {
  get: (p) => request('GET', p), post: (p, b) => request('POST', p, b),
  patch: (p, b) => request('PATCH', p, b), del: (p) => request('DELETE', p),
};
