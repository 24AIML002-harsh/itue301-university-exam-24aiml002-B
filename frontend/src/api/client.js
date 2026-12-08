const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export async function api(path, { token, method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(base + path, { method, headers, body: JSON.stringify(body), signal });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.errors?.join(' ') || data.message), { status: response.status });
  return data;
}
