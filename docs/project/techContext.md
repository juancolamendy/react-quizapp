# Tech Context

## Stack (intended)

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS
- **Backend:** Node + Express (mock, read-only API)
- **Persistence:** backend JSON file (content); browser `localStorage` (user state)

## Dev setup (to be confirmed once scaffolded)

Frontend and backend run as **two processes on different ports**. In development, wire a **Vite proxy** (or CORS on Express) so the React app can call the API.

Conventional scripts once `package.json` exists (verify against the real file):

- `npm install` — install dependencies
- `npm run dev` — Vite dev server (frontend)
- `npm run server` — Express mock API (name TBD)
- `npm run build` — production frontend build

## Constraints

- No database, no server-side sessions — backend is stateless by design.
- Anonymous auth only; username is the sole identity.
- Content (categories + questions) is edited directly in the JSON file, not via UI.
- Attempt history is device-local (localStorage), not synced across devices.

## Open setup questions

- Single repo with `client/` + `server/` folders, or two top-level apps?
- Router choice (React Router vs. minimal state-based view switching)?
- Test tooling (Vitest + React Testing Library is the natural fit for Vite).

> Update this file with concrete versions, scripts, and folder layout the moment the project is scaffolded.
