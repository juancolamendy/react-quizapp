# Product Context

## Why this exists

Learners studying AI/ML fundamentals need quick, low-friction self-assessment. Sign-up flows are a barrier for casual practice, so the app stays anonymous — a username is the only identity, used solely to keep one person's attempt history together.

## Problems it solves

- **Friction of accounts:** no signup/login; enter a username and start.
- **Delayed feedback:** answers are graded immediately, in-question, so the learning loop is tight.
- **No sense of progress:** the dashboard surfaces past attempts and scores so improvement is visible.

## UX goals

- **Immediate feedback:** on selecting an answer, show correct/incorrect before advancing.
- **Always-visible progress:** the quiz shows question N of M.
- **Reviewable results:** the results screen lets the user see each question, their answer, and the correct answer.
- **Fast restart:** returning to Home and picking another category is one click.

## Key UX decisions to preserve

- Username is requested once and remembered (localStorage); don't gate quizzes behind repeated prompts.
- Attempts are device-local — this is expected, not a bug. Make that clear in the UI if it could confuse.
