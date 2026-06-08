# Project Brief

> Foundation document — defines scope and requirements. Everything else builds on this.

## What

A quiz application for AI/ML topics. Users pick a category, answer questions with immediate feedback, see a scored result, and review past attempts on a dashboard.

## Goals

- Let an anonymous user take topic quizzes with a smooth, immediate-feedback experience.
- Persist attempt history per username so a returning user sees their progress.
- Keep content authoring simple via a single JSON source of truth.

## Scope

**In scope**
- Four frontend screens: Home (category cards), Quiz (one question at a time, immediate feedback, progress indicator), Results (score + per-question review), Dashboard (attempt history).
- Mock read-only backend serving categories + questions.
- **3 categories — Agent Fundamentals, Prompt Engineering, Model Selection — each with 5+ questions.**
- Anonymous auth: collect a username only to associate attempts with a user. No passwords, no sessions.

**Out of scope**
- Server-side storage of attempts/scores.
- Real authentication, multi-user accounts, authorization.
- Question editing UI (content is edited directly in the JSON file).

## Persistence model

- **Backend:** JSON file holds categories + questions (source of truth). Stateless API.
- **Frontend:** `localStorage` holds username, attempts, and scores.

## Status

Greenfield — no code exists yet. This doc precedes scaffolding.
