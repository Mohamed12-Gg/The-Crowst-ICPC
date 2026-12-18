// frontend/src/api/client.js
// Real API client for the Crowst backend. Same exported names and same shapes
// as api/mock.js, so the pages do not change: only the import path does.
// The backend must be running; set VITE_API_URL if it is not on localhost:3000.

const BASE = (import.meta.env?.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include', // sends the login cookie
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = new Error(body?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

// ---------- auth ----------
export const login = (email, password) =>
  request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }).then((r) => r.user);

export const signup = (email, password, name) =>
  request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, password, name }) }).then((r) => r.user);

export const logout = () => request('/api/auth/logout', { method: 'POST' });

export const me = () => request('/api/auth/me').then((r) => r.user);

// ---------- trainee ----------
// mock shape: [{ name, solved, attempted, weakness }]
export async function getTopics() {
  const d = await request('/api/me/dashboard');
  return (d.weakness || []).map((w) => ({
    name: w.tag,
    solved: w.solved,
    attempted: w.tried,
    weakness: w.score,
  }));
}

// mock shape: { week: [{ day, focus, problems }], recommendations: [{ contestId, index, name, tag, rating }] }
export async function getPlan() {
  const p = await request('/api/me/plan');
  const recommendations = (p.problems || []).map((prob) => {
    const [contestId, index] = String(prob.key).split('-');
    return {
      contestId: Number(contestId),
      index,
      name: prob.name,
      tag: prob.tags?.[0] || '',
      rating: prob.rating ?? 0,
    };
  });
  // spread the recommendations over a seven day week, weakest topic first
  const days = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const perDay = Math.ceil(recommendations.length / 7) || 1;
  const week = days.map((day, i) => ({
    day,
    focus: p.topics?.[i % (p.topics?.length || 1)] || '',
    problems: recommendations.slice(i * perDay, (i + 1) * perDay),
  }));
  return { week, recommendations };
}

// ---------- coach ----------
// mock shape: [{ id, name, handle, solvedWeek, lastActiveDays, weakest }]
export async function getTeam() {
  const { trainees } = await request('/api/trainer/trainees');
  return trainees.map((t) => ({
    id: t.id,
    name: t.name,
    handle: t.handle || '',
    solvedWeek: t.stats?.solved ?? 0,
    lastActiveDays: t.last_sync_at
      ? Math.floor((Date.now() - new Date(t.last_sync_at).getTime()) / 86400000)
      : null,
    weakest: t.weakest?.[0]?.tag || '',
  }));
}

// ---------- admin ----------
const ROLE_TO_UI = { super_admin: 'admin', trainer: 'coach', trainee: 'trainee' };
const ROLE_TO_API = { admin: 'super_admin', coach: 'trainer', trainee: 'trainee' };

// mock shape: [{ id, name, email, role, status, coachId }]
export async function getUsers() {
  const { users } = await request('/api/admin/users');
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: ROLE_TO_UI[u.role] || u.role,
    status: 'active',
    coachId: u.trainer_id ?? null,
  }));
}

export async function createUser({ email, name, role, tempPassword }) {
  return request('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify({ email, name, role: ROLE_TO_API[role] || role, temp_password: tempPassword }),
  });
}

export async function setUserRole(id, role) {
  return request(`/api/admin/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role: ROLE_TO_API[role] || role }),
  });
}

export async function assignCoach(traineeId, coachId) {
  return request(`/api/admin/users/${traineeId}/trainer`, {
    method: 'PATCH',
    body: JSON.stringify({ trainer_id: coachId }),
  });
}

export default { login, signup, logout, me, getTopics, getPlan, getTeam, getUsers, createUser, setUserRole, assignCoach };
