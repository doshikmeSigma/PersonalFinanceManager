const BASE = '/api';
const TOKEN_KEY = 'pfm.token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function apiError(status, payload) {
  const error = new Error((payload && payload.message) || 'Ошибка запроса');
  error.status = status;
  error.code = (payload && payload.code) || 'ERROR';
  error.details = (payload && payload.details) || null;
  return error;
}

async function request(method, path, body) {
  const headers = {};
  const token = getToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(BASE + path, { method: method, headers: headers, body: payload });
  } catch (error) {
    throw apiError(0, { message: 'Сервер недоступен. Проверьте, что API запущен' });
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let json = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch (error) {
      json = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      setToken(null);
    }
    throw apiError(response.status, (json && json.error) || { message: 'Сервер вернул ошибку ' + response.status });
  }

  if (!json || json.data === undefined) {
    throw apiError(response.status, { message: 'Некорректный ответ сервера' });
  }

  return json.data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  put: (path, body) => request('PUT', path, body),
  del: (path) => request('DELETE', path),
};

export async function download(path, filename) {
  const headers = {};
  const token = getToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const response = await fetch(BASE + path, { headers: headers });
  if (!response.ok) {
    throw apiError(response.status, { message: 'Не удалось скачать файл' });
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function query(params) {
  const parts = [];
  Object.keys(params).forEach((key) => {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      parts.push(encodeURIComponent(key) + '=' + encodeURIComponent(value));
    }
  });
  return parts.length ? '?' + parts.join('&') : '';
}