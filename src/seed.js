import crypto from 'node:crypto';
import db from './db.js';
import { hash } from './auth.js';
import { normalise, userSubmissions, weaknessByTag } from './cf.js';

const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();

const HANDLE = process.argv[2] || process.env.DEMO_HANDLE || 'tourist';

const people = [
  { email: 'admin@crowst.local', name: 'سوبر أدمن', role: 'super_admin', pw: 'Admin#2026' },
  { email: 'trainer@crowst.local', name: 'مدرب', role: 'trainer', pw: 'Trainer#2026' },
  { email: 'trainee@crowst.local', name: 'متدرب', role: 'trainee', pw: 'Trainee#2026' },
];

const ids = {};
for (const p of people) {
  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(p.email);
  if (existing) { ids[p.role] = existing.id; continue; }
  const uid = id();
  db.prepare('INSERT INTO users (id,email,password_hash,name,role,trainer_id,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(uid, p.email, await hash(p.pw), p.name, p.role, null, now());
  ids[p.role] = uid;
}
db.prepare('UPDATE users SET trainer_id = ? WHERE id = ?').run(ids.trainer, ids.trainee);

// demo trainee gets a verified handle so the dashboard has real numbers without touching Codeforces by hand
const tok = 'crowst-' + crypto.randomBytes(8).toString('hex');
const h = db.prepare('SELECT id FROM handles WHERE user_id = ? AND platform = ?').get(ids.trainee, 'codeforces');
if (h) db.prepare('UPDATE handles SET handle=?, verify_token=?, verified=1 WHERE id=?').run(HANDLE, tok, h.id);
else db.prepare('INSERT INTO handles (id,user_id,platform,handle,verify_token,verified) VALUES (?,?,?,?,?,1)').run(id(), ids.trainee, 'codeforces', HANDLE, tok);

let subs = [];
try { subs = normalise(await userSubmissions(HANDLE)); } catch (e) { console.error('judge sync failed:', e.message); }
const ins = db.prepare(`INSERT OR IGNORE INTO submissions (id,user_id,platform,submission_id,problem_key,problem_name,verdict,tags,submitted_at) VALUES (?,?,?,?,?,?,?,?,?)`);
for (const s of subs) ins.run(id(), ids.trainee, 'codeforces', s.submission_id, s.problem_key, s.problem_name, s.verdict, JSON.stringify(s.tags), s.submitted_at);

const scores = weaknessByTag(subs);
db.prepare('DELETE FROM weakness WHERE user_id = ?').run(ids.trainee);
const insW = db.prepare('INSERT INTO weakness (user_id,tag,tried,solved,wrong,score,computed_at) VALUES (?,?,?,?,?,?,?)');
for (const s of scores) insW.run(ids.trainee, s.tag, s.tried, s.solved, s.wrong, s.score, now());

console.log('seeded users:');
for (const p of people) console.log(`  ${p.role.padEnd(11)} ${p.email}  ${p.pw}`);
console.log(`trainee handle: ${HANDLE}, submissions: ${subs.length}, topics: ${scores.length}`);
console.log('weakest 5:', scores.slice(0, 5).map((s) => `${s.tag} ${s.score}`).join(', '));
