# System Patterns

## Core architectural decision: ownership split

The defining pattern of this app is **where state lives**:

- **Content flows one way: backend → frontend.** Express reads a JSON content file and serves categories + questions. The API is a thin read layer; the JSON file is the single source of content.
- **Attempts never reach the backend.** Scores, answer history, and username live only in `localStorage`. Dashboard and Results read from `localStorage`, not the API. Do not add server-side attempt storage unless the brief changes.

```
[content.json] --> [Express read-only API] --> [React app] --> [localStorage: username + attempts]
       (source of truth for questions)                              (source of truth for user state)
```

## Frontend patterns

- **Screen = route.** Four screens (Home, Quiz, Results, Dashboard) map to routes/views.
- **Centralized scoring.** The API returns correct answers (mock/learning app, not adversarial). Scoring lives in one place so Quiz feedback and Results review never disagree.
- **localStorage access behind a small module.** Reads/writes of username and attempts go through one wrapper, not scattered `localStorage.getItem` calls, so the storage schema has a single owner.

## Backend patterns

- **Stateless.** No DB, no attempt persistence. Endpoints are GET-only over the content file.
- **Content shape is the contract.** Question objects carry id, prompt, options, and correct-answer fields. Changing this shape ripples into scoring and review — update both ends together.

## Data shapes (proposed — confirm at design time)

- **Category:** `{ id, name, description }`
- **Question:** `{ id, categoryId, prompt, options: [...], correctIndex }`
- **Attempt (localStorage):** `{ id, username, categoryId, score, total, answers: [...], timestamp }`
