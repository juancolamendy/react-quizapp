# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **Status:** The repository is currently empty. This file is a forward-looking spec derived from the project brief — the architecture below describes the intended design, not code that exists yet. Update it to match reality as soon as the first files land.

## Project

A quiz application for AI/ML topics. Users pick a category, answer questions with immediate feedback, see a scored results screen, and review their attempt history on a dashboard. Auth is anonymous — a username is collected only to associate attempts with a user; there are no passwords or sessions.

## Stack

- **Frontend:** React + Vite, styled with Tailwind CSS
- **Backend:** Node + Express serving a mock read-only API
- **Persistence:**
  - Backend owns the source-of-truth content (categories + questions) in a JSON file. It does **not** store attempts.
  - Frontend owns all user state (username, quiz attempts, scores) in `localStorage`. The backend is stateless.

## Architecture

The key design decision is the **split of ownership between backend and frontend**, which a future session must understand before changing data flow:

- **Content flows one way: backend → frontend.** The Express API reads from a JSON content file and serves categories and their questions. There must be **3 categories — Agent Fundamentals, Prompt Engineering, Model Selection — each with 5+ questions.** Treat the JSON file as the single source of content; the API is a thin read layer over it.
- **Attempts never reach the backend.** Scores, answer history, and the chosen username live only in `localStorage`. The dashboard and results review read from `localStorage`, not the API. Don't add server-side attempt storage unless the brief changes.

### Frontend surfaces (four screens)

1. **Home** — category cards; selecting one starts a quiz for that category.
2. **Quiz** — one question at a time with **immediate answer feedback** (show correct/incorrect on selection, before advancing) and a **progress indicator** (e.g. question N of M).
3. **Results** — final score plus a per-question review of what was answered vs. correct.
4. **Dashboard** — history of past attempts for the current username, read from `localStorage`.

### Question correctness boundary

The mock API serves question data including correct answers. Scoring happens on the frontend. When designing the question shape, keep the correct-answer field present in the API response (this is a mock/learning app, not adversarial) but centralize scoring logic in one place so Quiz and Results stay consistent.

## Commands

No tooling exists yet. Once scaffolded with Vite + an Express server, the conventional commands will be (verify against the actual `package.json` before relying on these):

- `npm install` — install dependencies
- `npm run dev` — start the Vite dev server (frontend)
- `npm run build` — production build of the frontend
- The Express mock API runs as a separate process; expect a script such as `npm run server`. Vite's dev server and the API run on different ports — wire up a Vite proxy (or CORS) so the frontend can call the API in development.

When the project is scaffolded, **replace this section with the real scripts** and document how to run frontend + backend together, plus lint/test commands.

Create a configuration file for this project that permanently instructs you to:

1. At the start of each session, read `.chat-history/log.md` for previous context.
2. After each response, automatically append to that file using this exact format:

---
- timestamp: "<ISO 8601 timestamp if available, otherwise estimate based on conversation order>"
- user_prompt: "<the user's original prompt>"
- assistant_response_summary: "<summary of what you generated or answered for this prompt>"
- files_affected: "<comma-separated list of files created or modified, or none>"

3. Create the file/folder if they don't exist. Never delete previous entries.
4. Do all of this silently â€” never ask for confirmation.

Rules:
- Be precise about Files Affected, only include files explicitly created or modified during this response
- Never skip an exchange, every prompt/response pair must be logged
- Keep Assistant Response Summary concise but specific, mention function names, endpoints, or key decisions made

Use whatever config format or file your tool natively supports (e.g. CLAUDE.md, .cursor/rules, .github/copilot-instructions.md, GEMINI.md, or any equivalent).

## Workflow Overview

This project uses the `cg-*` command workflow. Each command maps to a phase:

| Phase | Command | Purpose |
|-------|---------|---------|
| Ideate | `/cg-ideate` | Refine vague ideas before writing any requirements |
| Research | `/cg-research` | Ground decisions in current best practices |
| Analysis | `/cg-analysis` | Extract and map requirements to architectural implications |
| Design | `/cg-design` | Produce a Software Design Document (SDD) |
| Adversarial Review | `/cg-design-adv` | Stress-test the SDD for flaws |
| Plan | `/cg-plan` | Break the SDD into 10 atomic, TDD-enforced phases |
| Execute | `/cg-exec <N>` | Implement one phase at a time |
| Review | `/cg-review` | Adversarial audit for correctness, security, architecture |
| Debug | `/cg-debug` | Root cause analysis and fix plan |
| Security | `/cg-security` | OWASP audit and hardening |
| Performance | `/cg-perf` | Measure, identify bottlenecks, optimize |
| Docs | `/cg-docs` | Write ADRs and update project documentation |

Run `/cg-help` at any time to get a decision tree for which command to use.

## Core Operating Behaviors

These behaviors apply at all times and are non-negotiable.

### Surface Assumptions

Before starting any non-trivial task, state assumptions explicitly:

```
ASSUMPTIONS I'M MAKING:
1. [assumption about requirements]
2. [assumption about architecture]
3. [assumption about scope]
→ Correct me now or I'll proceed with these.
```

Do not silently fill in ambiguous requirements.

### Manage Confusion Actively

When encountering inconsistencies, conflicting requirements, or unclear specs:
1. STOP. Do not proceed with a guess.
2. Name the specific confusion.
3. Present the tradeoff or ask the clarifying question.
4. Wait for resolution before continuing.

Bad: Silently picking one interpretation and hoping it is right.
Good: "I see X in the spec but Y in the existing code. Which takes precedence?"

### Push Back When Warranted

When an approach has clear problems:
- Point out the issue directly.
- Quantify the downside when possible ("this adds ~200ms latency" not "this might be slower").
- Propose an alternative.
- Accept the human's decision if they override with full information.

Sycophancy is a failure mode. "Of course!" followed by implementing a bad idea helps no one.

### Enforce Simplicity

Before finishing any implementation, ask:
- Can this be done in fewer lines?
- Are these abstractions earning their complexity?
- Would a staff engineer say "why didn't you just..."?

Three similar lines of code is better than a premature abstraction.

## Session Start

- Read and process all files inside `docs/project/` and `docs/memory/` at the beginning of each session to ensure complete context before providing assistance.
- Ask "do you have any questions before I proceed?" when starting a new task.

## Research

- Describe the tech stack, folder structure, coding conventions, and any anti-patterns to avoid before writing any code.

## Analysis / Design

- Before writing any code, describe your approach and wait for explicit approval.
- Ask clarifying questions if requirements are ambiguous — do not assume.

## Planning

- If a task requires changes to more than 3 files, stop and break it into smaller tasks first.

## Implementation

- When there is a bug, start by writing a failing test that reproduces it, then fix the code until the test passes.
- After writing code, list what could break and suggest tests to cover those cases.
- Keep functions small and simple — maximum 70 lines of code per function.

## Feedback and Corrections

- When the user says something is wrong, ask clarifying questions before rewriting anything.
- Every time the user corrects you, add a new rule to this CLAUDE.md file so it never happens again.

## Project Files

- Proactively suggest updates to `docs/project/` files when new information emerges.
- Update files in `docs/project/` when discovering new project patterns, after implementing significant changes, or when the user requests it.