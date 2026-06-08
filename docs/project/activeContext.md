# Active Context

## Current focus

Project initialization. Documentation scaffold is being established before any code exists.

## Recent changes

- Created root `CLAUDE.md` (forward-looking spec) and `.claudeignore`.
- Created `docs/` structure and core `docs/project/` files.

## Next steps

1. Decide repo layout (`client/` + `server/` vs. two apps) and router choice — see open questions in `techContext.md`.
2. Run `/cg-design` to produce a Software Design Document, or scaffold Vite + Express.
3. Define concrete data shapes for Category, Question, and Attempt (drafts in `systemPatterns.md`).

## Open decisions

- Router: React Router vs. lightweight view-state switching.
- Test stack: Vitest + React Testing Library (recommended) — to confirm.
- Whether the username prompt is a dedicated screen or a modal on Home.

## Notes

- A logging instruction was appended to the root `CLAUDE.md` requesting silent per-response logging to `.chat-history/log.md`. Genuine "after every response" automation requires a settings.json hook, not agent discretion — flagged to the user; not implemented silently. See open item with the user.
