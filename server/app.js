import express from 'express';
import morgan from 'morgan';
import { createQuizRouter } from './routes/quiz.js';

// Builds the Express app from injected content. `logging` is opt-in so tests
// stay quiet; index.js enables it at runtime.
export function createApp(content, { logging = false } = {}) {
  const app = express();
  if (logging) app.use(morgan('dev'));
  app.use(express.json());

  app.use('/api', createQuizRouter(content));

  // Unknown route → JSON 404 (never an HTML stack page).
  app.use((req, res) => res.status(404).json({ error: 'Not found', path: req.path }));

  // Centralized error handler — never leak stack traces to the client (SDD §6).
  app.use((err, req, res, _next) => {
    res.status(err.status || 500).json({ error: 'Internal server error' });
  });

  return app;
}
