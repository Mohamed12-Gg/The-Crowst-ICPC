// frontend/src/api/client.js
// Real API client for the Crowst backend.
// In dev, Vite proxies /api to the backend (see vite.config.js). In production,
// nginx serves the site and /api from the same origin. Set VITE_API_URL only if
// the API lives somewhere else.

const BASE = (import.meta.env?.VITE_API_URL ?? '').replace(/\/$/, '');

// Fired when a request that needs a session comes back 401 (expired or revoked)
export const UNAUTHORIZED_EVENT = 'crowst:unauthorized';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: 'include', // sends the login cookie
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    // not JSON (for example an HTML error page from a proxy): leave body null
  }
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/api/auth/')) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const err = new Error(body?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

// Codeforces tag -> the topic name the UI translates
const TOPIC_LABELS = {
  dp: 'Dynamic Programming',
  graphs: 'Graphs',
  'number theory': 'Number Theory',
  trees: 'Trees',
  strings: 'Strings',
  'binary search': 'Binary Search',
  greedy: 'Greedy',
  math: 'Math',
  implementation: 'Implementation',
};
const topicName = (tag) => TOPIC_LABELS[tag] ?? tag;

// ---------- auth ----------
export const login = (email, password) =>
  request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }).then((r) => r.user);

export const signup = (email, password, name) =>
  request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, password, name }) }).then((r) => r.user);

export const logout = () => request('/api/auth/logout', { method: 'POST' });

export const me = () => request('/api/auth/me').then((r) => r.user);

// ---------- trainee ----------
// shape: { stats: { solved, attempts, successRate }, topics: [{ name, solved, attempted, weakness }] }
export async function getTopics() {
  const d = await request('/api/me/dashboard');
  return {
    stats: {
      solved: d.stats?.solved ?? 0,
      attempts: d.stats?.attempts ?? 0,
      successRate: d.stats?.success_rate ?? 0,
    },
    topics: (d.weakness || []).map((w) => ({
      name: topicName(w.tag),
      solved: w.solved,
      attempted: w.tried,
      weakness: w.score,
    })),
  };
}

// shape: { week: [{ day, focus, problems: number }], recommendations: [{ contestId, index, name, tag, rating }] }
export async function getPlan() {
  const p = await request('/api/me/plan');
  const recommendations = (p.problems || []).map((prob) => {
    const [contestId, index] = String(prob.key).split('-');
    const tags = prob.tags || [];
    return {
      contestId: Number(contestId),
      index,
      name: prob.name,
      tag: topicName(tags.find((tag) => TOPIC_LABELS[tag]) ?? tags[0] ?? ''),
      rating: prob.rating ?? 0,
    };
  });
  const topics = (p.topics || []).map((x) => topicName(typeof x === 'string' ? x : x.tag));
  // spread the recommendations over a seven day week, weakest topic first
  const days = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const perDay = Math.ceil(recommendations.length / 7) || 1;
  const week = days.map((day, i) => ({
    day,
    focus: topics.length ? topics[i % topics.length] : '',
    problems: recommendations.slice(i * perDay, (i + 1) * perDay).length,
  }));
  return { week, recommendations };
}

// ---------- link a Codeforces account ----------
export async function linkHandle(handle) {
  const r = await request('/api/me/handle', { method: 'POST', body: JSON.stringify({ handle }) });
  return { handle: r.handle, token: r.verify?.token ?? '' };
}

export const verifyHandle = () => request('/api/me/handle/verify', { method: 'POST' });

export const syncHandle = () => request('/api/me/sync', { method: 'POST' });

// ---------- coach ----------
// shape: [{ id, name, handle, solvedWeek, lastActiveDays, weakest }]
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
    weakest: topicName(t.weakest?.[0]?.tag || ''),
  }));
}

// ---------- admin ----------
const ROLE_TO_UI = { super_admin: 'admin', trainer: 'coach', trainee: 'trainee' };
const ROLE_TO_API = { admin: 'super_admin', coach: 'trainer', trainee: 'trainee' };

// shape: [{ id, name, email, role, status, coachId }]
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

export default { login, signup, logout, me, getTopics, getPlan, getTeam, getUsers, createUser, setUserRole, assignCoach, linkHandle, verifyHandle, syncHandle };
