import express from 'express';
import crypto from 'node:crypto';
import db from './db.js';
import { hash, check, issue, clear, current, requireRole } from './auth.js';
import { userInfo, userSubmissions, normalise, weaknessByTag } from './cf.js';

const app = express();

// CORS with credentials, so the frontend on another port (vite 5173) can call this
// with the login cookie. Set ALLOWED_ORIGINS to a comma separated list in production.
const allowed = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',').map((o) => o.trim()).filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (allowed.includes(origin) || allowed.includes('*'))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());
app.use((req, res, next) => {
  const raw = req.headers.cookie || '';
  req.cookies = Object.fromEntries(raw.split(';').map((p) => p.trim().split('=')).filter((p) => p[0]).map(([k, ...v]) => [k, v.join('=')]));
  next();
});

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const pub = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, trainer_id: u.trainer_id ?? null });
const bad = (res, code, error, extra = {}) => res.status(code).json({ error, ...extra });

// ---------- auth ----------
app.post('/api/auth/signup', async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password || !name) return bad(res, 400, 'missing_fields', { need: ['email', 'password', 'name'] });
  if (String(password).length < 8) return bad(res, 400, 'weak_password', { min: 8 });
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) return bad(res, 409, 'email_taken');
  const user = { id: id(), email, password_hash: await hash(password), name, role: 'trainee', trainer_id: null, created_at: now() };
  db.prepare('INSERT INTO users (id,email,password_hash,name,role,trainer_id,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(user.id, user.email, user.password_hash, user.name, user.role, user.trainer_id, user.created_at);
  issue(res, user);
  res.status(201).json({ user: pub(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email || '');
  if (!user || !(await check(password || '', user.password_hash))) return bad(res, 401, 'bad_credentials');
  issue(res, user);
  res.json({ user: pub(user) });
});

app.post('/api/auth/logout', (req, res) => { clear(res); res.json({ ok: true }); });
app.get('/api/auth/me', current(db), (req, res) => res.json({ user: pub(req.user) }));

// ---------- me: handle, sync, dashboard, plan ----------
app.post('/api/me/handle', current(db), async (req, res) => {
  const { handle } = req.body || {};
  if (!handle) return bad(res, 400, 'missing_handle');
  let info;
  try { info = await userInfo(handle); } catch (e) { return bad(res, 400, 'handle_not_found', { detail: e.message }); }
  const token = 'crowst-' + crypto.randomBytes(8).toString('hex');
  const existing = db.prepare('SELECT id FROM handles WHERE user_id = ? AND platform = ?').get(req.user.id, 'codeforces');
  if (existing) db.prepare('UPDATE handles SET handle=?, verify_token=?, verified=0 WHERE id=?').run(info.handle, token, existing.id);
  else db.prepare('INSERT INTO handles (id,user_id,platform,handle,verify_token,verified) VALUES (?,?,?,?,?,0)').run(id(), req.user.id, 'codeforces', info.handle, token);
  res.json({ handle: info.handle, rating: info.rating ?? null, verify: { token, where: 'put this token in your Codeforces profile (First name field) then call /api/me/handle/verify' } });
});

app.post('/api/me/handle/verify', current(db), async (req, res) => {
  const row = db.prepare('SELECT * FROM handles WHERE user_id = ? AND platform = ?').get(req.user.id, 'codeforces');
  if (!row) return bad(res, 404, 'no_handle');
  let info;
  try { info = await userInfo(row.handle); } catch (e) { return bad(res, 400, 'handle_not_found', { detail: e.message }); }
  const profile = `${info.firstName || ''} ${info.lastName || ''}`;
  if (!profile.includes(row.verify_token)) return bad(res, 409, 'token_not_in_profile', { hint: 'put the token in your Codeforces first name, save, then retry' });
  db.prepare('UPDATE handles SET verified = 1 WHERE id = ?').run(row.id);
  res.json({ verified: true, handle: row.handle });
});

app.post('/api/me/sync', current(db), async (req, res) => {
  const row = db.prepare('SELECT * FROM handles WHERE user_id = ? AND platform = ?').get(req.user.id, 'codeforces');
  if (!row) return bad(res, 404, 'no_handle');
  if (!row.verified) return bad(res, 409, 'handle_not_verified');
  let subs;
  try { subs = normalise(await userSubmissions(row.handle)); } catch (e) { return bad(res, 502, 'judge_unavailable', { detail: e.message }); }
  const ins = db.prepare(`INSERT OR IGNORE INTO submissions (id,user_id,platform,submission_id,problem_key,problem_name,verdict,tags,submitted_at)
                          VALUES (?,?,?,?,?,?,?,?,?)`);
  let added = 0;
  for (const s of subs) {
    const r = ins.run(id(), req.user.id, 'codeforces', s.submission_id, s.problem_key, s.problem_name, s.verdict, JSON.stringify(s.tags), s.submitted_at);
    added += r.changes;
  }
  db.prepare('UPDATE handles SET last_sync_at = ? WHERE id = ?').run(now(), row.id);
  res.json({ fetched: subs.length, added });
});

function recompute(userId) {
  const rows = db.prepare('SELECT problem_key, verdict, tags, submitted_at FROM submissions WHERE user_id = ?').all(userId);
  const subs = rows.map((r) => ({ problem_key: r.problem_key, verdict: r.verdict, tags: JSON.parse(r.tags), submitted_at: r.submitted_at }));
  const scores = weaknessByTag(subs);
  db.prepare('DELETE FROM weakness WHERE user_id = ?').run(userId);
  const ins = db.prepare('INSERT INTO weakness (user_id,tag,tried,solved,wrong,score,computed_at) VALUES (?,?,?,?,?,?,?)');
  for (const s of scores) ins.run(userId, s.tag, s.tried, s.solved, s.wrong, s.score, now());
  return scores;
}

function dashboardFor(userId) {
  const rows = db.prepare('SELECT * FROM weakness WHERE user_id = ? ORDER BY score DESC').all(userId);
  if (!rows.length) recompute(userId);
  const w = db.prepare('SELECT * FROM weakness WHERE user_id = ? ORDER BY score DESC').all(userId);
  const totals = db.prepare(`SELECT COUNT(*) AS attempts,
      COUNT(DISTINCT problem_key) AS tried,
      SUM(CASE WHEN verdict = 'OK' THEN 1 ELSE 0 END) AS accepted
      FROM submissions WHERE user_id = ?`).get(userId);
  const solved = db.prepare(`SELECT COUNT(DISTINCT problem_key) AS solved FROM submissions WHERE user_id = ? AND verdict = 'OK'`).get(userId);
  const attempts = totals.attempts || 0;
  const accepted = totals.accepted || 0;
  return {
    stats: {
      solved: solved.solved || 0,
      attempts,
      success_rate: attempts ? Math.round((accepted / attempts) * 1000) / 10 : 0,
    },
    weakness: w.map((r) => ({ tag: r.tag, tried: r.tried, solved: r.solved, wrong: r.wrong, score: r.score })),
  };
}

app.get('/api/me/dashboard', current(db), (req, res) => res.json(dashboardFor(req.user.id)));

app.get('/api/me/plan', current(db), async (req, res) => {
  const { weakness } = dashboardFor(req.user.id);
  const weakest = weakness.slice(0, 3).map((w) => w.tag);
  if (!weakest.length) return res.json({ topics: [], problems: [] });
  let problems = [];
  try {
    const all = await (await fetch('https://codeforces.com/api/problemset.problems')).json();
    if (all.status === 'OK') {
      problems = all.result.problems
        .filter((p) => p.tags.some((t) => weakest.includes(t)) && p.rating)
        .sort((a, b) => a.rating - b.rating)
        .slice(0, 24)
        .map((p) => ({ key: `${p.contestId}-${p.index}`, name: p.name, rating: p.rating, tags: p.tags, url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}` }));
    }
  } catch { /* judge down: return topics only */ }
  res.json({ topics: weakest, problems });
});

// ---------- admin ----------
app.get('/api/admin/users', current(db), requireRole('super_admin'), (req, res) => {
  const rows = db.prepare('SELECT id,email,name,role,trainer_id FROM users ORDER BY created_at').all();
  res.json({ users: rows });
});

app.post('/api/admin/users', current(db), requireRole('super_admin'), async (req, res) => {
  const { email, name, role, temp_password, trainer_id } = req.body || {};
  if (!email || !name || !role) return bad(res, 400, 'missing_fields');
  if (!['trainer', 'trainee', 'super_admin'].includes(role)) return bad(res, 400, 'bad_role');
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) return bad(res, 409, 'email_taken');
  const pw = temp_password || crypto.randomBytes(6).toString('hex');
  const user = { id: id(), email, password_hash: await hash(pw), name, role, trainer_id: trainer_id || null, created_at: now() };
  db.prepare('INSERT INTO users (id,email,password_hash,name,role,trainer_id,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(user.id, user.email, user.password_hash, user.name, user.role, user.trainer_id, user.created_at);
  res.status(201).json({ user: pub(user), temp_password: pw });
});

app.patch('/api/admin/users/:id/role', current(db), requireRole('super_admin'), (req, res) => {
  const { role } = req.body || {};
  if (!['trainer', 'trainee', 'super_admin'].includes(role)) return bad(res, 400, 'bad_role');
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!target) return bad(res, 404, 'not_found');
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, target.id);
  res.json({ ok: true, user: { ...pub(target), role } });
});

app.patch('/api/admin/users/:id/trainer', current(db), requireRole('super_admin'), (req, res) => {
  const { trainer_id } = req.body || {};
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!target) return bad(res, 404, 'not_found');
  if (target.role !== 'trainee') return bad(res, 409, 'not_a_trainee');
  if (trainer_id) {
    const t = db.prepare('SELECT * FROM users WHERE id = ?').get(trainer_id);
    if (!t || t.role !== 'trainer') return bad(res, 409, 'not_a_trainer');
  }
  db.prepare('UPDATE users SET trainer_id = ? WHERE id = ?').run(trainer_id || null, target.id);
  res.json({ ok: true });
});

// ---------- trainer ----------
app.get('/api/trainer/trainees', current(db), requireRole('trainer', 'super_admin'), (req, res) => {
  const rows = req.user.role === 'super_admin'
    ? db.prepare('SELECT id,email,name,role,trainer_id FROM users WHERE role = ?').all('trainee')
    : db.prepare('SELECT id,email,name,role,trainer_id FROM users WHERE role = ? AND trainer_id = ?').all('trainee', req.user.id);
  const trainees = rows.map((u) => {
    const h = db.prepare('SELECT handle, verified, last_sync_at FROM handles WHERE user_id = ?').get(u.id);
    const d = dashboardFor(u.id);
    return { ...u, handle: h?.handle ?? null, verified: !!h?.verified, last_sync_at: h?.last_sync_at ?? null, stats: d.stats, weakest: d.weakness.slice(0, 3) };
  });
  res.json({ trainees });
});

app.get('/api/trainer/trainees/:id/dashboard', current(db), requireRole('trainer', 'super_admin'), (req, res) => {
  const t = db.prepare('SELECT id,email,name,role,trainer_id FROM users WHERE id = ?').get(req.params.id);
  if (!t || t.role !== 'trainee') return bad(res, 404, 'not_found');
  if (req.user.role === 'trainer' && t.trainer_id !== req.user.id) return bad(res, 403, 'not_your_trainee');
  res.json({ trainee: t, ...dashboardFor(t.id) });
});

// ---------- challenges ----------
app.post('/api/challenges', current(db), (req, res) => {
  const { opponent_id, duration_min = 60, problems = [] } = req.body || {};
  const ch = { id: id(), creator_id: req.user.id, opponent_id: opponent_id || null, status: 'open', duration_min, created_at: now() };
  db.prepare('INSERT INTO challenges (id,creator_id,opponent_id,status,duration_min,created_at) VALUES (?,?,?,?,?,?)')
    .run(ch.id, ch.creator_id, ch.opponent_id, ch.status, ch.duration_min, ch.created_at);
  const ins = db.prepare('INSERT INTO challenge_problems (challenge_id, problem_key) VALUES (?,?)');
  for (const p of problems) ins.run(ch.id, p);
  res.status(201).json({ challenge: ch, problems });
});

app.post('/api/challenges/:id/join', current(db), (req, res) => {
  const ch = db.prepare('SELECT * FROM challenges WHERE id = ?').get(req.params.id);
  if (!ch) return bad(res, 404, 'not_found');
  if (ch.status !== 'open') return bad(res, 409, 'not_open');
  if (ch.creator_id === req.user.id) return bad(res, 409, 'cannot_join_own');
  const started = now();
  const ends = new Date(Date.now() + ch.duration_min * 60000).toISOString();
  db.prepare('UPDATE challenges SET opponent_id = ?, status = ?, started_at = ?, ends_at = ? WHERE id = ?').run(req.user.id, 'live', started, ends, ch.id);
  res.json({ ok: true, started_at: started, ends_at: ends });
});

function scoreboard(challengeId) {
  const ch = db.prepare('SELECT * FROM challenges WHERE id = ?').get(challengeId);
  const problems = db.prepare('SELECT problem_key FROM challenge_problems WHERE challenge_id = ?').all(challengeId).map((r) => r.problem_key);
  const events = db.prepare('SELECT * FROM challenge_events WHERE challenge_id = ? ORDER BY created_at').all(challengeId);
  const players = [ch.creator_id, ch.opponent_id].filter(Boolean);
  const table = players.map((uid) => {
    const mine = events.filter((e) => e.user_id === uid);
    const solvedSet = new Set(mine.filter((e) => e.solved).map((e) => e.problem_key));
    const wrongBefore = mine.filter((e) => !e.solved).length;
    const penalty = mine.filter((e) => e.solved).reduce((a, e) => a + e.penalty_min, 0) + 20 * wrongBefore;
    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(uid);
    return { user_id: uid, name: user?.name ?? '?', solved: solvedSet.size, penalty, per_problem: Object.fromEntries(problems.map((p) => [p, solvedSet.has(p) ? 'solved' : (mine.some((e) => e.problem_key === p) ? 'wrong' : '-')])) };
  });
  table.sort((a, b) => (b.solved - a.solved) || (a.penalty - b.penalty));
  return { challenge: ch, problems, scoreboard: table };
}

app.get('/api/challenges/:id', current(db), (req, res) => {
  const s = scoreboard(req.params.id);
  if (!s.challenge) return bad(res, 404, 'not_found');
  res.json(s);
});

app.post('/api/challenges/:id/submit', current(db), (req, res) => {
  const { problem_key, solved, minutes } = req.body || {};
  const ch = db.prepare('SELECT * FROM challenges WHERE id = ?').get(req.params.id);
  if (!ch) return bad(res, 404, 'not_found');
  if (ch.status !== 'live') return bad(res, 409, 'not_live');
  if (![ch.creator_id, ch.opponent_id].includes(req.user.id)) return bad(res, 403, 'not_in_challenge');
  if (!problem_key) return bad(res, 400, 'missing_problem');
  db.prepare('INSERT INTO challenge_events (id,challenge_id,user_id,problem_key,solved,penalty_min,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(id(), ch.id, req.user.id, problem_key, solved ? 1 : 0, Number(minutes) || 0, now());
  res.status(201).json(scoreboard(ch.id));
});

app.get('/api/health', (req, res) => res.json({ ok: true, at: now() }));

export default app;
