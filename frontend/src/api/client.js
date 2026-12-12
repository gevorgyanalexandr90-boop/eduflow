const LIVE_API = typeof __EDUFLOW_LIVE__ !== 'undefined' && __EDUFLOW_LIVE__ ? __EDUFLOW_LIVE_API__ : null;
const BASE_URL = (LIVE_API || import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export const TOKEN_KEY = 'eduflow.token';

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors || {};
  }
}

export const tokenStore = {
  get: () => {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set: (token) => {
    try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
  },
};

function toQuery(params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) continue;
    qs.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : '';
}

export async function request(path, { method = 'GET', body, params, signal } = {}) {
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}${toQuery(params)}`, {
      method,
      signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, "Can't reach the EduFlow server. Check that the API is running and try again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('eduflow:unauthorized'));
    throw new ApiError(res.status, data.message || `Request failed (${res.status})`, data.errors);
  }
  return data;
}

const get = (path, params, opts) => request(path, { params, ...opts });
const post = (path, body) => request(path, { method: 'POST', body: body ?? {} });
const put = (path, body) => request(path, { method: 'PUT', body });
const del = (path) => request(path, { method: 'DELETE' });

export const api = {
  health: () => get('/health'),
  plans: () => get('/plans'),

  auth: {
    login: (email, password) => post('/auth/login', { email, password }),
    register: (data) => post('/auth/register', data),
    me: () => get('/auth/me'),
  },

  me: {
    dashboard: () => get('/users/me/dashboard'),
    enrollments: () => get('/users/me/enrollments'),
    updateProfile: (data) => put('/users/me', data),
    changePassword: (data) => put('/users/me/password', data),
    changePlan: (plan) => put('/users/me/plan', { plan }),
  },

  courses: {
    list: (params, opts) => get('/courses', params, opts),
    get: (slug) => get(`/courses/${encodeURIComponent(slug)}`),
    enroll: (id, purchase = false) => post(`/courses/${id}/enroll`, { purchase }),
    review: (id, data) => post(`/courses/${id}/reviews`, data),
  },

  categories: {
    list: () => get('/categories'),
    create: (data) => post('/categories', data),
    update: (id, data) => put(`/categories/${id}`, data),
    remove: (id) => del(`/categories/${id}`),
  },

  learn: {
    get: (slug) => get(`/learn/courses/${encodeURIComponent(slug)}`),
    setProgress: (lessonId, completed) => post(`/learn/lessons/${lessonId}/progress`, { completed }),
    access: (lessonId) => post(`/learn/lessons/${lessonId}/access`),
  },

  admin: {
    stats: () => get('/admin/stats'),
    instructors: () => get('/admin/instructors'),
    courses: (params) => get('/admin/courses', params),
    course: (id) => get(`/admin/courses/${id}`),
    createCourse: (data) => post('/admin/courses', data),
    updateCourse: (id, data) => put(`/admin/courses/${id}`, data),
    deleteCourse: (id) => del(`/admin/courses/${id}`),
    createSection: (courseId, title) => post(`/admin/courses/${courseId}/sections`, { title }),
    updateSection: (id, data) => put(`/admin/sections/${id}`, data),
    deleteSection: (id) => del(`/admin/sections/${id}`),
    createLesson: (sectionId, data) => post(`/admin/sections/${sectionId}/lessons`, data),
    updateLesson: (id, data) => put(`/admin/lessons/${id}`, data),
    deleteLesson: (id) => del(`/admin/lessons/${id}`),
    users: (params) => get('/admin/users', params),
    updateUser: (id, data) => put(`/admin/users/${id}`, data),
    deleteUser: (id) => del(`/admin/users/${id}`),
  },
};
