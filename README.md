# The Crowst ICPC — backend

Working backend for the BATU Judge hackathon build. Express, JWT in an HttpOnly cookie, SQLite through better-sqlite3 so it runs with zero setup on Node 20 or newer. The SQL is plain and moves to Postgres without touching the routes.

## Run it

```bash
npm install
node src/seed.js tourist     # demo accounts + a real Codeforces handle, already verified and synced
npm start                    # http://localhost:3000
```



`node src/seed.js <handle>` uses any Codeforces handle you name, pulls its real submissions and computes the weakness table from them. Change the passwords before anything goes public.

## Calling it from the frontend

CORS is on with credentials, so a vite dev server on 5173 can call it and keep the login cookie. Set `ALLOWED_ORIGINS` to a comma separated list when the frontend is on a real domain:

```bash
ALLOWED_ORIGINS=https://app.example.com npm start
```

In the frontend, send requests with credentials so the cookie travels:



## Roles

Exactly three, checked on every route with `requireRole`, and every `:id` route checks ownership or the trainer link.

- **super_admin** — creates users with a temporary password, changes roles, assigns a trainee to a trainer.
- **trainer** — sees only their own trainees, and each trainee's dashboard.
- **trainee** — own handle, own sync, own dashboard and plan, joins challenges.

Self-signup always creates a trainee. Trainer and super admin accounts come from the super admin.


## Weakness score

`60 × (1 − solved/tried) + 40 × min(6, wrongPerSolved) / 6`, out of 100, per tag. Wrong attempts count only before the problem is first solved. Verified against real Codeforces data: a 5,529-submission handle produces 40 ranked topics.

## Judge boundary

`src/cf.js` is the only file that talks to Codeforces. Replace its three functions with the university Judge and nothing else changes. Problems with no tags come back as `untagged`; the dashboard says so rather than inventing a topic.

## Tested

`test/smoke.sh` runs 19 checks against a live server: auth, the role wall in both directions, sync, dashboard, plan, trainer view, and a full challenge from create to scoreboard. All pass.
