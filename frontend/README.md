# The Crows: frontend

React + Vite + Tailwind. Talks to the Crowst backend through `/api`.

## Run it

    npm install
    npm run dev        # http://localhost:5173, /api is proxied to localhost:3000

The backend must be running first (see the root README).

## Scripts

- `npm run dev`: dev server
- `npm run build`: production build into `dist/`
- `npm run preview`: serve the production build locally
- `npm run lint`: Oxlint

## Production

Serve `dist/` and `/api` from the SAME origin (nginx). Leave `VITE_API_URL`
unset so the app calls `/api` on its own origin. See `nginx.example.conf`.

## Structure

- `src/pages`: one file per screen (lazy loaded)
- `src/components`: shared pieces (layout, chart, fields)
- `src/api/client.js`: the only place that talks to the backend
- `src/context`: auth and language state
- `src/i18n/translations.js`: English and Arabic text

## Security notes

- The session lives in an HttpOnly cookie. No token is stored in the browser.
- Route guards only shape the UI. Real authorization is enforced by the backend.
- Sign-up always creates a trainee. Coach and admin accounts come from an admin.
- Unknown backend error codes are never shown raw to the user.
