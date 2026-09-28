const API_BASE = '/api';

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('username');
}

function flattenErrors(data) {
  if (!data) return 'Request failed';

  if (typeof data.error === 'string') return data.error;
  if (typeof data.detail === 'string') return data.detail;

  const fields = Object.entries(data)
    .filter(([, value]) => Array.isArray(value))
    .map(([key, value]) => `${key}: ${value.join(', ')}`);

  if (fields.length) return fields.join(' | ');

  return JSON.stringify(data);
}

export class HttpError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export default async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const token = localStorage.getItem('token');

  const config = { method, headers: { ...headers } };

  if (token) config.headers.Authorization = `Token ${token}`;

  if (body !== undefined) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(body);
  }

  let res;

  try {
    res = await fetch(API_BASE + path, config);
  } catch {
    throw new HttpError(
      'Backend server not reachable. Make sure Django is running on port 8000.'
    );
  }

  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    clearAuth();

    if (!window.location.pathname.startsWith('/login')) {
      window.location.href = '/login';
    }

    throw new HttpError('Session expired. Please login again.', 401, data);
  }

  if (!res.ok) {
    throw new HttpError(flattenErrors(data), res.status, data);
  }

  return data;
}

function toQueryString(params = {}) {
  const qs = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, value);
    }
  });

  const s = qs.toString();

  return s ? `?${s}` : '';
}

export function apiGet(path, params) {
  return api(path + toQueryString(params));
}

export function apiPost(path, body) {
  return api(path, { method: 'POST', body });
}

export function apiPatch(path, body) {
  return api(path, { method: 'PATCH', body });
}

export function apiDelete(path) {
  return api(path, { method: 'DELETE' });
}