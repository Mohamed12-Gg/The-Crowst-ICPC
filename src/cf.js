// Codeforces adapter: the only place that talks to the judge.
// Swapping in the university Judge later means replacing this file.
const API = 'https://codeforces.com/api';
const TTL_MS = 60 * 1000;
const cache = new Map();

async function get(path) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const res = await fetch(`${API}/${path}`);
  if (!res.ok) throw new Error(`Codeforces HTTP ${res.status}`);
  const json = await res.json();
  if (json.status !== 'OK') throw new Error(`Codeforces: ${json.comment || json.status}`);
  cache.set(path, { at: Date.now(), value: json.result });
  return json.result;
}

export async function userInfo(handle) {
  const r = await get(`user.info?handles=${encodeURIComponent(handle)}`);
  return r[0];
}

export async function userSubmissions(handle, count = 10000) {
  return get(`user.status?handle=${encodeURIComponent(handle)}&from=1&count=${count}`);
}

export function normalise(subs) {
  return subs.map((s) => ({
    submission_id: s.id,
    problem_key: `${s.problem.contestId}-${s.problem.index}`,
    problem_name: s.problem.name,
    verdict: s.verdict || 'UNKNOWN',
    tags: s.problem.tags && s.problem.tags.length ? s.problem.tags : ['untagged'],
    submitted_at: s.creationTimeSeconds,
  }));
}

// Prototype formula: 60% * (1 - solveRatio) + 40% * min(6, wrongPerSolved) / 6, out of 100.
export function weaknessByTag(submissions) {
  const ordered = [...submissions].sort((a, b) => a.submitted_at - b.submitted_at);
  const solvedEver = new Set();
  const groups = new Map();
  for (const s of ordered) {
    const ok = s.verdict === 'OK';
    for (const tag of s.tags) {
      if (!groups.has(tag)) groups.set(tag, { tried: new Set(), solved: new Set(), wrong: 0 });
      const g = groups.get(tag);
      g.tried.add(s.problem_key);
      if (ok) g.solved.add(s.problem_key);
      else if (!solvedEver.has(s.problem_key)) g.wrong += 1;
    }
    if (ok) solvedEver.add(s.problem_key);
  }
  const rows = [];
  for (const [tag, g] of groups) {
    const tried = g.tried.size;
    const solved = g.solved.size;
    const ratio = tried ? solved / tried : 0;
    const wrongPerSolved = solved ? g.wrong / solved : 6;
    const score = 60 * (1 - ratio) + (40 * Math.min(6, wrongPerSolved)) / 6;
    rows.push({ tag, tried, solved, wrong: g.wrong, score: Math.round(score * 10) / 10 });
  }
  return rows.sort((a, b) => b.score - a.score);
}
