# Implementation Plan: AI Development Quiz App
_Date: 2026-06-08_
_Input: docs/design/design_spec_ai-quiz-app-2026-06-08.md_

## Summary
Deliver a React/Vite + Tailwind SPA backed by a read-only Node/Express mock API over `content.json`, with anonymous username identity and localStorage-persisted attempt history — built in 10 atomic, TDD-enforced phases that front-load the risky foundations (content validation, API contract, storage integrity) before any UI depends on them.

## High-Risk Items (Scheduled in Phases 2–4)
- **Boot-time content validation (Phase 2)** — invalid `content.json` (bad `correctIndex`, empty `options`, duplicate/missing ids, <3 categories or <5 questions) must fail loudly at boot; everything downstream trusts this. SDD §4.1, §9 Always.
- **Read-only API contract (Phase 3)** — the GET endpoints + 404/error shapes are the contract every frontend fetch depends on; must be locked and tested before the client consumes it. SDD §5.
- **Storage module integrity (Phase 4)** — question **snapshotting** (edit-proof review, D6), **soft cap + `QuotaExceededError`** handling (D8), **re-read-before-write** (cross-tab race), and **username sanitization** (stored-XSS guard, §6). All other user-state work routes through this single owner.

> Scoring/tier logic (Phase 5) is foundational but pure and low-risk, so it sits just after the high-risk band.

## Phases

### Phase 1 — Repo scaffold, tooling & content fixture
**Goal:** Monorepo skeleton (`client/` + `server/`), test runners, Tailwind, Vite proxy, and a valid `content.json`.
**Size:** M
**Requirements satisfied:** NFR1–NFR4, NFR7, FR17; SDD §2.1, §4.1
**Files affected:** `package.json` (root scripts), `server/content.json`, `server/package.json`, `client/vite.config.js` (proxy `/api`→Express), `client/tailwind.config.js` + `postcss.config.js`
**Tasks:**
- [ ] Write a fixture-shape test asserting `content.json` has ≥3 categories, each ≥5 questions with `prompt`/`options`/`correctIndex`/`explanation`.
- [ ] Author `content.json`: Agent Fundamentals, Prompt Engineering, Model Selection — 5+ Qs each, each with an explanation.
- [ ] Scaffold Vite+React+Tailwind in `client/`, Vitest in client, node test runner + supertest in `server/`; wire Vite dev proxy.
- [ ] Verify the fixture test passes and `npm run dev`/`npm run server` boot.
**Success criteria:** Fixture test green; both processes start; client reaches `/api` via proxy (stub ok).
**Commit message:** `chore: scaffold client/server, tooling, and content.json fixture`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-1 -b phase/ai-quiz-app-1`

### Phase 2 — Content validation module (HIGH RISK)
**Goal:** Pure boot-time validator that rejects malformed content loudly.
**Size:** S
**Requirements satisfied:** FR20, NFR7; SDD §4.1, §9 Always
**Files affected:** `server/lib/validateContent.js`, `server/lib/validateContent.test.js`, `server/lib/loadContent.js`
**Tasks:**
- [ ] Write tests: valid content passes; each failure mode throws (<3 categories, <5 questions, `correctIndex` out of range, empty `options`, duplicate ids).
- [ ] Implement `validateContent(data)` and `loadContent(path)` that validates on load and throws with a clear message.
- [ ] Verify tests pass.
**Success criteria:** All validator tests green; loading malformed JSON throws a descriptive error.
**Commit message:** `feat: boot-time content.json validation`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-2 -b phase/ai-quiz-app-2`

### Phase 3 — Express read-only API (HIGH RISK)
**Goal:** Implement the §5 API contract with error handling.
**Size:** M
**Requirements satisfied:** FR17, FR20; SDD §5, §6 security
**Files affected:** `server/app.js`, `server/routes/quiz.js`, `server/index.js`, `server/routes/quiz.test.js`
**Tasks:**
- [ ] Write supertest tests: `GET /api/categories` (no questions, has `questionCount`); `GET /api/categories/:id/questions` (200 incl. `correctIndex`+`explanation`); unknown id → 404 `{error,id}`; no stack traces leaked; `GET /api/health` → ok.
- [ ] Implement routes over in-memory content from `loadContent`; add request logging (morgan) and a JSON error handler.
- [ ] Verify tests pass.
**Success criteria:** All endpoint tests green; 404 + error shapes match §5.4.
**Commit message:** `feat: read-only quiz API (categories, questions, health)`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-3 -b phase/ai-quiz-app-3`

### Phase 4 — Frontend storage module (HIGH RISK)
**Goal:** Single owner for username + attempts in localStorage, with snapshot, cap, quota, race, and sanitization.
**Size:** S
**Requirements satisfied:** FR12, FR14, NFR5, NFR6; SDD §4.2, §4.3, D6, D8, §6 security
**Files affected:** `client/src/lib/storage.js`, `client/src/lib/storage.test.js`
**Tasks:**
- [ ] Write tests: get/set username (sanitized); `saveAttempt` snapshots question data into `answers[]`; attempts soft-capped to 100 most-recent; `QuotaExceededError` surfaced not thrown silently; re-reads before write; `getAttempts(username)` filters by user.
- [ ] Implement the module (mock `localStorage`).
- [ ] Verify tests pass.
**Success criteria:** All storage tests green incl. cap, quota, and sanitization cases.
**Commit message:** `feat: localStorage storage module (attempts + username)`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-4 -b phase/ai-quiz-app-4`

### Phase 5 — Scoring & tier module
**Goal:** Pure grading/scoring/tier functions shared by Quiz and Results.
**Size:** S
**Requirements satisfied:** FR6, FR10, FR11; SDD §8
**Files affected:** `client/src/lib/scoring.js`, `client/src/lib/scoring.test.js`
**Tasks:**
- [ ] Write tests covering `gradeAnswer`, `scoreAttempt` (incl. empty → 0%), `tierFor` at 0, <50, exactly 50, 50–79, exactly 80, 100.
- [ ] Implement the three pure functions with `Math.round` and inclusive lower edges.
- [ ] Verify tests pass.
**Success criteria:** All boundary tests green; exactly 80 → "Excellent", exactly 50 → "Keep practicing".
**Commit message:** `feat: scoring and performance-tier module`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-5 -b phase/ai-quiz-app-5`

### Phase 6 — App shell: router, API client, username gate
**Goal:** React Router shell with 4 routes, a `fetch` API client, and a username-required gate.
**Size:** M
**Requirements satisfied:** FR4, FR14; SDD §2.2, §3 UC1, §5
**Files affected:** `client/src/main.jsx`, `client/src/App.jsx`, `client/src/lib/api.js`, `client/src/lib/api.test.js`, `client/src/components/UsernameGate.jsx`
**Tasks:**
- [ ] Write tests for `api.js` (mock fetch: parses 200, throws typed error on non-2xx/404).
- [ ] Implement routes (Home/Quiz/Results/Dashboard placeholders), `api.js`, and a gate that requires a username (via storage) before rendering routes.
- [ ] Verify tests pass and routes render.
**Success criteria:** Navigating between 4 routes works; missing username forces the prompt; api client tests green.
**Commit message:** `feat: app shell with routing, api client, username gate`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-6 -b phase/ai-quiz-app-6`

### Phase 7 — Home screen (category cards)
**Goal:** Home lists categories from the API with loading/error/empty states; selecting one starts a quiz.
**Size:** S
**Requirements satisfied:** FR1, FR2, FR3, FR20; SDD §3 UC2, §6 reliability
**Files affected:** `client/src/screens/Home.jsx`, `client/src/screens/Home.test.jsx`
**Tasks:**
- [ ] Write component tests (mock api): renders cards, loading state, error+retry, empty-state; card click navigates to quiz with `categoryId`.
- [ ] Implement Home using `api.js`.
- [ ] Verify tests pass.
**Success criteria:** Cards render from mocked API; error and empty states covered; navigation fires.
**Commit message:** `feat: Home screen with category cards`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-7 -b phase/ai-quiz-app-7`

### Phase 8 — Quiz screen (per-question feedback + progress)
**Goal:** One question at a time, immediate feedback + explanation, "Question N of M", selection required to advance.
**Size:** M
**Requirements satisfied:** FR5–FR8; SDD §3 UC2, §8
**Files affected:** `client/src/screens/Quiz.jsx`, `client/src/components/QuestionCard.jsx`, `client/src/screens/Quiz.test.jsx`
**Tasks:**
- [ ] Write tests: fetches questions for category; selecting an option shows correct/incorrect + explanation via `scoring`; progress reads "Question N of M"; Next disabled until selection; reaching the end routes to Results with collected answers.
- [ ] Implement Quiz + QuestionCard using `api.js` and `scoring.js`; debounce rapid clicks.
- [ ] Verify tests pass.
**Success criteria:** Feedback, explanation, and progress correct across the full loop; no advance without a selection.
**Commit message:** `feat: Quiz screen with immediate feedback and progress`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-8 -b phase/ai-quiz-app-8`

### Phase 9 — Results screen (score, tier, review, retake)
**Goal:** Show score/%/tier, per-question review, persist the attempt, and offer Retake.
**Size:** M
**Requirements satisfied:** FR9, FR10, FR11, FR13, FR16; SDD §3 UC2–3, §8, D6
**Files affected:** `client/src/screens/Results.jsx`, `client/src/screens/Results.test.jsx`
**Tasks:**
- [ ] Write tests: computes score/%/tier via `scoring`; saves a snapshotted attempt via `storage` exactly once; renders per-question review (your answer vs correct + explanation); Retake resets and returns to the quiz.
- [ ] Implement Results using `scoring.js` + `storage.js`.
- [ ] Verify tests pass.
**Success criteria:** Attempt persisted with snapshot; tier message matches thresholds; review and retake work.
**Commit message:** `feat: Results screen with review, scoring, and retake`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-9 -b phase/ai-quiz-app-9`

### Phase 10 — Dashboard (attempt history)
**Goal:** List the current user's attempts and let them open any for review.
**Size:** S
**Requirements satisfied:** FR12, FR13, FR15; SDD §3 UC4, D6
**Files affected:** `client/src/screens/Dashboard.jsx`, `client/src/screens/Dashboard.test.jsx`
**Tasks:**
- [ ] Write tests: lists attempts for current username (category, score, %, date), most-recent-first; empty-state when none; opening an attempt shows its review from the stored snapshot (no API call).
- [ ] Implement Dashboard using `storage.js`.
- [ ] Verify tests pass.
**Success criteria:** History filtered by username; empty-state present; snapshot-based review renders without re-fetch.
**Commit message:** `feat: Dashboard with attempt history and review`
**Git worktree:** `git worktree add ../worktrees/ai-quiz-app-phase-10 -b phase/ai-quiz-app-10`

## Checkpoints

### Checkpoint: After Phases 1–3
- [ ] All tests pass (fixture, validator, API).
- [ ] Build succeeds; both processes boot.
- [ ] Backend foundation working: validated content served over the §5 contract.
- [ ] Review with human before proceeding.

### Checkpoint: After Phases 4–6
- [ ] All tests pass.
- [ ] High-risk NFRs verified: storage integrity (snapshot/cap/quota/race/sanitization), API contract consumed by api client, username gate enforced.
- [ ] App shell renders all routes; pure modules (storage, scoring) green.
- [ ] Review with human before proceeding.

### Checkpoint: After Phases 7–10
- [ ] All tests pass.
- [ ] Full flow works end-to-end: Home → Quiz (feedback+progress) → Results (score/tier/review/save) → Dashboard (history/review).
- [ ] Ready for `cg-review`.

## Parallelization

| Category | Phases | Rule |
|----------|--------|------|
| Must be sequential (spine) | 1 → 6 → 7 → 8 → 9 → 10 | Shell (6) needs scaffold (1); screens (7–10) need the shell; Results (9) needs Quiz (8) output. |
| Safe to parallelize | {2,3} backend track ∥ {4,5} frontend-module track, all after Phase 1 | Backend (validator/API) and pure client modules (storage/scoring) share no files. |
| Needs coordination | 3 ↔ 6,7,8 | They share the §5 API contract. Contract is already defined in the SDD — implement Phase 3 to it, then 6–8 consume it without renegotiation. |

## TODO List (ordered)
- [ ] Phase 1: Repo scaffold, tooling & content fixture
- [ ] Phase 2: Content validation module (HIGH RISK)
- [ ] Phase 3: Express read-only API (HIGH RISK)
- [ ] Phase 4: Frontend storage module (HIGH RISK)
- [ ] Phase 5: Scoring & tier module
- [ ] Phase 6: App shell — router, API client, username gate
- [ ] Phase 7: Home screen (category cards)
- [ ] Phase 8: Quiz screen (feedback + progress)
- [ ] Phase 9: Results screen (score, tier, review, retake)
- [ ] Phase 10: Dashboard (attempt history)
