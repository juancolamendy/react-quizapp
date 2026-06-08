# Requirements Analysis: AI Development Quiz App
_Date: 2026-06-08_

## Functional Requirements

**Home & Navigation**
- FR1 — Landing page explaining the app and what users can do.
- FR2 — List available quiz categories as cards (Agent Fundamentals, Prompt Engineering, Model Selection).
- FR3 — Start a quiz for a selected category immediately.
- FR4 — Navigate between Home, Quiz, Results, and Dashboard views.

**Quiz Experience**
- FR5 — Each quiz has ≥5 multiple-choice questions, one correct answer each.
- FR6 — On answering, immediately show correct/incorrect **plus an explanation**.
- FR7 — Progress indicator ("Question N of M").
- FR8 — Advance to next question after feedback.
- FR9 — "Retake Quiz" restarts the same category from scratch.

**Scoring & Results**
- FR10 — Show total correct and percentage score on completion.
- FR11 — Show a performance tier message (e.g., Excellent / Keep practicing / Needs review).
- FR12 — Store past scores and attempt history.
- FR13 — Review previous quizzes and the answers given.

**User Engagement / Identity**
- FR14 — Optional username to track results (anonymous otherwise).
- FR15 — Dashboard showing progress over time and quizzes completed.
- FR16 — Motivational/visual feedback after each quiz.

**Content & Backend**
- FR17 — Mock API serves quiz data (categories + questions) from a JSON file.
- FR18 — Add/expand categories and questions without code changes (edit JSON only).
- FR19 — Form validation and user feedback (e.g., username entry, answer selection).
- FR20 — Handle errors and edge cases (API failure, empty category, malformed data).

## Non-functional Requirements

- NFR1 — **Frontend:** React + Vite.
- NFR2 — **Styling:** Tailwind CSS, applied consistently.
- NFR3 — **Backend:** Node + Express, mock read-only API.
- NFR4 — **Persistence (content):** backend JSON file = source of truth for categories + questions.
- NFR5 — **Persistence (user state):** frontend localStorage for username, scores, attempt history; persists across sessions.
- NFR6 — **Auth:** anonymous; username only links attempts to a user. No passwords/sessions.
- NFR7 — **Content shape:** ≥3 categories, ≥5 questions each.
- NFR8 — **Extensibility:** content additions require no refactor; placeholder for future "Create Your Own Quiz".
- NFR9 — **Engaging, smooth UX:** tight feedback loop, oriented progress, clear results.

## Architectural Implications

| Requirement | Type | Implication |
|---|---|---|
| FR17, FR18, NFR3, NFR4 | Functional / NFR | Express GET-only endpoints over a `content.json` file. No DB layer. `GET /api/categories`, `GET /api/categories/:id/questions` (or `/api/quiz/:categoryId`). JSON is the single content contract; loaded/cached in memory on boot, re-read is cheap given small size. |
| FR2, FR3 | Functional | Home fetches categories on mount; category card → route/view transition carrying `categoryId`. Loading + error states required (FR20). |
| FR5, FR6 | Functional | Question shape must include `explanation` and the correct-answer marker. Proposed: `{ id, prompt, options[], correctIndex, explanation }`. Feedback rendered inline before "Next". |
| FR6, FR10, FR13 | Functional | **Centralized scoring module** — single source for grading a selected answer and computing totals, shared by Quiz (live feedback) and Results (review) so they never diverge. |
| FR7 | Functional | Quiz holds `currentIndex` + `total`; progress derived, not stored per-question. |
| FR9 | Functional | Retake resets quiz state (index, selections, score) for the same `categoryId`; no server call needed beyond re-using fetched questions. |
| FR11 | Functional | Define explicit score-tier thresholds (e.g., ≥80% Excellent, 50–79% Keep practicing, <50% Needs review) in the scoring module — see Open Questions for exact cutoffs. |
| FR12, FR13, FR15, NFR5 | Functional / NFR | localStorage attempt store behind a single wrapper module. Attempt: `{ id, username, categoryId, categoryName, score, total, percentage, answers[], timestamp }`. Dashboard + Results read from this wrapper only. |
| FR14, NFR6 | Functional / NFR | Username captured once (modal or first-run screen), stored in localStorage, reused. No auth backend. Attempts keyed/filtered by username. Decide required vs. truly optional — see Open Questions. |
| FR4 | Functional | Routing: React Router (4 routes) recommended over ad-hoc view state, for back/forward + deep-linkable Dashboard. |
| FR19 | Functional | Validation: non-empty username; an answer must be selected before advancing/scoring. Lightweight, client-side. |
| FR20 | Functional | Error handling: API fetch failure → retry/empty UI; guard against empty category or malformed question (missing options/correctIndex). |
| NFR1, NFR2 | NFR | Vite project + Tailwind via PostCSS. Dev: Vite proxy to Express (different ports) to avoid CORS config. |
| NFR8 | NFR | Keep content schema additive; new categories/questions are pure JSON edits. Avoid hardcoding category lists in the frontend. |
| Testing | NFR (DX) | **Unit:** scoring module, localStorage wrapper, score-tier logic. **Component (Vitest + React Testing Library):** Quiz feedback flow, progress, Results review. **Integration:** API endpoints return well-formed categories/questions; frontend handles fetch error. e2e optional given scope. |
| Observability | NFR | Minimal — Express request logging (morgan or equivalent) is sufficient for a mock API; no external telemetry needed at this scale. |
| Security | NFR | Low surface: read-only API, no secrets, no auth store. Main controls: validate `:categoryId` params, return 404 for unknown category, avoid serving the correct-answer field only matters cosmetically (mock/learning app — acceptable to include). No rate limiting needed for local mock; note as future concern if deployed publicly. |

## Open Questions

1. **DB wording vs. file persistence.** Requirements line 52 says content/progress are "stored in a database," but the non-functional spec and CLAUDE.md mandate JSON file + localStorage with no DB. **Proceeding with JSON + localStorage** (authoritative). Confirm the "database" phrasing is just aspirational/loose.
2. **Username required or optional?** FR14 says "optional," but CLAUDE.md frames username as the mechanism to link attempts. Options: (a) prompt once, required, to use Dashboard; (b) fully optional with an "anonymous" fallback bucket. Affects how attempts are keyed.
3. **Score-tier thresholds.** Exact cutoffs for Excellent / Keep practicing / Needs review (proposed ≥80 / 50–79 / <50). Confirm or adjust.
4. **Questions per quiz.** Requirements say "≥5"; the usage example references "Question 3 of 10." Is quiz length fixed per category by however many questions exist, or capped/sampled to a set count?
5. **Endpoint shape.** Two endpoints (`/categories`, `/categories/:id/questions`) vs. one combined `/quiz/:categoryId`. Minor; to settle at design time.

## References
- Input: docs/requirement/requirements.md
- Context: CLAUDE.md, docs/project/systemPatterns.md, docs/project/techContext.md
