# Software Design Document: AI Development Quiz App
_Date: 2026-06-08_

> Approach A (Express mock API + JSON file + React/Vite SPA + localStorage). Locked decisions: username required (prompted once); a quiz serves all questions in its category; score tiers ≥80 Excellent / 50–79 Keep practicing / <50 Needs review.

## Section 1 — Introduction & Purpose

### 1.1 Background
The AI Development Quiz App is an educational web app for testing knowledge of AI software development concepts — agent design, prompt engineering, model selection. A user picks a category, answers multiple-choice questions one at a time with immediate correct/incorrect feedback and an explanation, sees a scored result with a performance message, and reviews their attempt history on a dashboard. Identity is anonymous: a username is collected once and reused to link attempts to a person, with no passwords or sessions.

### 1.2 Scope
- **Frontend (React + Vite + Tailwind + React Router):** Home (category cards), Quiz (per-question feedback + "Question N of M" progress + Retake), Results (score, percentage, tier message, per-question review), Dashboard (attempt history for the current username).
- **Backend (Node + Express):** read-only mock API serving categories and questions from `content.json` (≥3 categories — Agent Fundamentals, Prompt Engineering, Model Selection — each with ≥5 questions, each carrying an `explanation`).
- **Persistence:** content in the backend JSON file (source of truth); username + attempt history in browser `localStorage`.

### 1.3 Out of Scope
Real authentication/authorization, multi-device sync, server-side attempt storage, a database, a question-authoring UI ("Create Your Own Quiz" is a future placeholder), and rate limiting/external telemetry (local mock scale).

---

## Section 2 — System Architecture

### 2.1 High-Level Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React SPA<br/>Vite + Tailwind + Router]
        LS[(localStorage<br/>username + attempts)]
        UI <--> LS
    end
    subgraph Server[Node + Express]
        API[Read-only API]
        FILE[(content.json<br/>categories + questions)]
        API --> FILE
    end
    UI -->|HTTP GET /api/...| API
```

Content flows one way: `content.json` → Express → React. User state never leaves the browser. In dev, Vite serves the SPA and **proxies `/api`** to Express (separate ports, no CORS config).

### 2.2 Components
- **Express API** — loads `content.json` once at boot into memory; exposes GET endpoints for categories and a category's questions; returns 404 for unknown ids; logs requests. Stateless.
- **content.json** — the single content contract: categories with nested questions, each with `explanation` and `correctIndex`.
- **API client (frontend)** — thin `fetch` wrapper; handles loading/error states; the only module that knows endpoint URLs.
- **Storage module (frontend)** — sole owner of `localStorage` reads/writes for username and attempts; everything else goes through it.
- **Scoring module (frontend)** — pure functions: grade a selected option, compute total/percentage, map percentage → tier. Shared by Quiz and Results.
- **Screens** — Home, Quiz, Results, Dashboard (routed); plus a one-time username capture.

### 2.3 Architecture Principles
1. One-way content, browser-owned user state — the core split.
2. Single owner per concern — one storage module, one scoring module, one API client.
3. Pure scoring logic — no UI/storage coupling, fully unit-testable.
4. Stateless backend — no DB, no sessions; restartable with zero data loss.
5. Content is data, not code — adding questions never requires a code change.

---

## Section 3 — Workflow / Use Cases

**UC1 — First visit & username capture.** User lands on Home; if no username in localStorage, a one-time prompt requires a non-empty name, stored and reused thereafter.

**UC2 — Take a quiz (core loop):**

```mermaid
sequenceDiagram
    actor U as User
    participant H as Home
    participant Q as Quiz
    participant API as Express API
    participant SC as Scoring
    participant R as Results
    participant LS as localStorage

    U->>H: open app
    H->>API: GET /api/categories
    API-->>H: [categories]
    U->>H: pick "Agent Fundamentals"
    H->>API: GET /api/categories/:id/questions
    API-->>Q: [questions w/ explanation]
    loop each question
        U->>Q: select option
        Q->>SC: grade(option, correctIndex)
        SC-->>Q: correct? + explanation
        Q-->>U: immediate feedback + "Question N of M"
        U->>Q: Next
    end
    Q->>SC: score(answers)
    SC-->>Q: total, %, tier
    Q->>LS: saveAttempt(username, categoryId, score, snapshotted answers, ts)
    Q->>R: show results
    R-->>U: score + tier + per-question review
```

**UC3 — Retake.** From Results, "Retake Quiz" resets quiz state (index, selections, score) for the same category and replays; a new attempt is saved on completion.

**UC4 — Review past attempts.** Dashboard reads attempts for the current username from localStorage, lists them (category, score, %, date), and opens any one for review — self-contained from the attempt's snapshot, no re-fetch.

**UC5 — Error paths.** API unreachable or empty category → error UI with retry; malformed question caught at boot-time validation; empty attempts/empty categories show explicit empty-states.

---

## Section 4 — Data Models

### 4.1 Backend content (`content.json` — source of truth)

```jsonc
{
  "categories": [
    {
      "id": "agent-fundamentals",          // string slug, stable, URL-safe
      "name": "Agent Fundamentals",
      "description": "Core concepts of AI agent design.",
      "questions": [
        {
          "id": "af-1",                     // unique within category
          "prompt": "What is an agent's 'tool'?",
          "options": ["...", "...", "...", "..."],  // 2–N strings
          "correctIndex": 2,                // 0-based index into options
          "explanation": "A tool is ..."    // shown on feedback (FR6)
        }
      ]
    }
  ]
}
```

Constraints (enforced by boot-time validation, fail loudly): ≥3 categories, ≥5 questions each; `correctIndex` a valid index into a non-empty `options`; `id`s unique.

### 4.2 Frontend user state (localStorage)

```jsonc
// key: "quizapp.username"  → string

// key: "quizapp.attempts"  → Attempt[]   (soft-capped, most-recent-first)
{
  "id": "agent-fundamentals-1717848000000", // categoryId + timestamp
  "username": "juan",
  "categoryId": "agent-fundamentals",
  "categoryName": "Agent Fundamentals",      // denormalized for dashboard
  "score": 4,
  "total": 5,
  "percentage": 80,
  "tier": "Excellent",
  "answers": [
    {
      "questionId": "af-1",
      "selectedIndex": 2,
      "correct": true,
      // --- question snapshot (taken at attempt time; immune to later content edits) ---
      "prompt": "What is an agent's 'tool'?",
      "options": ["...", "...", "...", "..."],
      "correctIndex": 2,
      "explanation": "A tool is ..."
    }
  ],
  "timestamp": "2026-06-08T12:00:00.000Z"
}
```

### 4.3 Relationships & notes
- `Attempt.categoryId` → `Category.id` (logical link).
- Each `answers[]` entry **snapshots** the question it refers to, so review is self-contained and unaffected if `content.json` is later edited (see D6).
- `correct` is denormalized (derivable from `selectedIndex` vs `correctIndex`) for fast dashboard stats.
- The `attempts` array is **soft-capped** (keep most recent N, default 100); saves catch `QuotaExceededError`.
- Dashboard filters `attempts` by current `username`.

---

## Section 5 — API Endpoints

All endpoints are read-only (GET), unauthenticated, JSON, prefixed `/api`. The frontend reaches them via the Vite dev proxy.

### 5.1 `GET /api/categories`
List categories for Home cards; questions omitted to keep payload light.
```jsonc
// 200
[ { "id": "agent-fundamentals", "name": "Agent Fundamentals",
    "description": "Core concepts of AI agent design.", "questionCount": 5 } ]
```

### 5.2 `GET /api/categories/:id/questions`
All questions for one category (full quiz).
```jsonc
// 200 — includes correctIndex + explanation (client-side scoring; mock app)
[ { "id": "af-1", "prompt": "...", "options": ["...","...","...","..."],
    "correctIndex": 2, "explanation": "..." } ]
// 404
{ "error": "Category not found", "id": "bad-id" }
```

### 5.3 `GET /api/health` *(optional)*
`{ "status": "ok" }` — readiness check for the dev proxy and smoke tests.

### 5.4 Conventions
- Errors: consistent `{ "error": string, ... }`; never leak stack traces.
- Status codes: 200 success, 404 unknown id, 400 malformed param, 500 only for unexpected faults.
- No mutations: attempts are never POSTed; the API has no write surface by design.
- Caching: content held in memory at boot; responses are effectively static within a run.

---

## Section 6 — Non-functional Requirements

**Performance / Latency / Throughput.** Content in memory at boot → sub-ms server reads, KB payloads. Frontend: route-level code-splitting; questions fetched once per quiz.

**Security.** Read-only API, no secrets, no auth store, no write endpoints. Controls: validate `:id`, 404 on unknown ids, never leak stack traces, **sanitize the username** before rendering (stored-XSS guard). `correctIndex` exposure is an accepted non-risk (no integrity boundary — D5). Rate limiting deferred (local mock); a deploy-time concern.

**Consistency.** Single source of truth per concern; scoring is a pure function shared by Quiz and Results, so feedback and final score cannot diverge.

**Availability.** Backend stateless, restartable with zero data loss. If the API is down, the SPA still loads with a retry-able error; localStorage state remains intact and Dashboard stays viewable.

**Scalability.** Not a goal; stateless file-backed design scales horizontally trivially if ever needed.

**Cost.** Negligible — two local Node processes, no managed services.

**Reliability.**
- *Happy path:* fetch categories → fetch questions → answer loop → score → save attempt → review.
- *Errors:* API unreachable / 404 / non-2xx → user-facing error + retry; save failure (quota/disabled localStorage) → surfaced, not silent.
- *Edge cases:* empty category, malformed question (caught at boot validation); no selection blocks advancing; duplicate rapid clicks debounced; **empty-states** for no attempts / no categories; cross-tab write race mitigated by re-reading attempts immediately before write (known limitation: not fully transactional).
- *Error handling:* try/catch around fetch and storage; typed error shapes from API.

**Monitoring / Observability / Logging.** Express request logging (morgan or equivalent) + boot-time content-validation log. No external telemetry — appropriate for scope.

---

## Section 7 — Design Decisions & Tradeoffs

**D1 — Express mock API vs. static JSON.** *Chosen: Express.* Brief and diagram mandate a Node/Express API and the HTTP boundary is part of the demo. Cost: a second process, mitigated by Vite proxy.

**D2 — JSON file vs. database.** *Chosen: JSON file.* Content is small, read-only, human-editable; a DB adds dependencies/migrations for no benefit. "Create Your Own Quiz" would revisit this.

**D3 — Attempts in localStorage vs. server.** *Chosen: localStorage.* Anonymous, no auth, device-local history is the explicit model; keeps backend stateless. Cost: no cross-device sync — accepted, surfaced in UI.

**D4 — Questions nested in content.json vs. separate file.** *Chosen: nested.* Single-file authoring, atomic edits, trivial integrity.

**D5 — Exposing `correctIndex` to the client.** *Chosen: expose.* Learning tool, no integrity boundary; client-side scoring needs it. Server-side grading rejected as over-engineering.

**D6 — Snapshot question data into each attempt** *(revised after adversarial review).* *Chosen: snapshot* `prompt`/`options`/`correctIndex`/`explanation` into each answered question, rather than storing only `selectedIndex` and resolving text by re-fetching. Rationale: content is editable (NFR8); re-fetch-based review would show stale/wrong text or fail to resolve after edits. Snapshot makes review self-contained and edit-proof and removes the re-fetch dependency. Cost: marginally larger localStorage footprint — negligible at this scale, and bounded by the soft cap.

**D7 — React Router vs. view-state switching.** *Chosen: React Router.* Real back/forward, deep-linkable Dashboard, clean screen separation. Cost: one dependency.

**D8 — Soft cap on stored attempts** *(added after review).* Keep most recent N (default 100) and catch `QuotaExceededError`, vs. unbounded growth. Prevents quota failures on long-term use. Cost: very old attempts pruned — acceptable for a practice tool.

---

## Section 8 — Algorithms

Only one piece of non-trivial logic: **scoring and tier mapping** — simple, centralized, and pure so Quiz and Results never disagree.

```
gradeAnswer(selectedIndex, correctIndex) -> boolean
    return selectedIndex === correctIndex

scoreAttempt(answers) -> { score, total, percentage }
    score      = count(answers where a.correct === true)
    total      = answers.length
    percentage = total === 0 ? 0 : Math.round(score / total * 100)

tierFor(percentage) -> string
    percentage >= 80  -> "Excellent"
    percentage >= 50  -> "Keep practicing"
    else              -> "Needs review"   // <50
```

**Assessment.** O(n), n = question count (small) — performance is a non-issue. Correctness risks: rounding (single rule — `Math.round` — so boundary values are consistent) and empty-quiz divide-by-zero (guarded). Lower edges are **inclusive** (exactly 80 → Excellent; exactly 50 → Keep practicing). Highest-value unit tests: 0%, <50, exactly 50, 50–79, exactly 80, 100%.

---

## Section 9 — Boundaries

### Always Do
- Validate input at the boundary: API validates `:id`; frontend requires non-empty username and a selection before scoring; backend validates `content.json` shape at boot.
- Write tests before implementation code (TDD), starting with scoring/tier functions.
- Route all `localStorage` access through the storage module and all grading through the scoring module — never inline.
- Snapshot question data into each attempt at save time.
- Commit atomically per implementation phase.
- Sanitize the username before rendering it.

### Ask First
- Adding a database or any server-side persistence of attempts (reverses D2/D3).
- Adding write endpoints or a server-side grading endpoint (reverses D5).
- Changing the `content.json` schema in a way that breaks existing questions.
- Adding external services, telemetry, or auth.
- Introducing state management beyond React state/context (e.g. Redux).

### Never Do
- Never persist quiz attempts on the server — they belong in localStorage.
- Never store secrets or commit `.env`.
- Never expose stack traces or internal errors to the client.
- Never skip tests to move faster.
- Never duplicate scoring or storage logic outside their single-owner modules.
- Never hardcode category/question lists in the frontend — content comes from the API only.

---

## Requirement Coverage Check
- FR1–FR4 (Home/nav) → §2.2, §3 UC1–2, §5.1. FR5–FR9 (quiz loop) → §3 UC2–3, §4.1, §8. FR10–FR13 (scoring/results/review) → §4.2, §6, §8, D6. FR14–FR16 (identity/dashboard/feedback) → §3 UC1/UC4, locked decisions. FR17–FR20 (API/content/validation/errors) → §4.1, §5, §6 reliability.
- NFR1–NFR9 → §2, §6, D1–D8.

## References
- Input: docs/analysis/requirements_analysis_ai-quiz-app-2026-06-08.md
- Context: CLAUDE.md, docs/project/systemPatterns.md, docs/project/techContext.md
