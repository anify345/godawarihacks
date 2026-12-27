const API_BASE = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '');
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function sha256File(file) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser hashing is unavailable. Open SCAMTRACE over HTTPS or localhost and try again.');
  }

  const digest = await globalThis.crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function verifyUploadDigests(records, expectedDigests) {
  const uploaded = Array.isArray(records) ? records : [records];
  if (
    uploaded.length !== expectedDigests.length ||
    uploaded.some((record, index) => record.sha256_hash !== expectedDigests[index])
  ) {
    throw new Error('The server-reported SHA-256 digest did not match the browser-calculated digest.');
  }
  return uploaded;
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : '';
}

export async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    const csrfToken = readCookie('scamtrace_csrf');
    if (csrfToken && !headers['X-CSRF-Token']) {
      headers['X-CSRF-Token'] = csrfToken;
    }
  }
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers,
    body:
      options.body && !(options.body instanceof FormData) && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  if (res.headers.get('content-type')?.includes('application/json')) {
    const data = await res.json();
    if (!res.ok) {
      let detail = data?.detail || 'Request failed.';
      if (Array.isArray(detail)) {
        detail = detail.map((d) => d.msg || String(d)).join(' ');
      }
      throw new ApiError(detail, res.status, data);
    }
    return data;
  }

  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(text || `Request failed (${res.status})`, res.status);
  }
  return res;
}

export async function downloadFile(path, fallbackFilename) {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
  if (!res.ok) {
    let msg = 'Download failed.';
    try {
      const data = await res.json();
      msg = data.detail || msg;
    } catch {
      // ignore
    }
    throw new ApiError(msg, res.status);
  }
  const blob = await res.blob();
  const disposition = res.headers.get('content-disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/i);
  const filename = match ? match[1] : fallbackFilename;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}

export async function fetchFile(path) {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include' });
  if (!res.ok) {
    let message = 'File could not be loaded.';
    try {
      const data = await res.json();
      message = data.detail || message;
    } catch {
      message = `File could not be loaded (${res.status}).`;
    }
    throw new ApiError(message, res.status);
  }
  return res.blob();
}
