// Single owner of all localStorage access for the app (SDD §2.2, §4.2).
// Persists the username and quiz attempts; nothing else reads/writes localStorage.

const KEY_USERNAME = 'quizapp.username';
const KEY_ATTEMPTS = 'quizapp.attempts';

export const MAX_ATTEMPTS = 100;
const MAX_USERNAME_LEN = 40;

// Strips angle brackets and trims, guarding against stored-XSS when the name is
// later rendered (SDD §6). React escapes by default; this is defense in depth.
export function sanitizeUsername(name) {
  return String(name ?? '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, MAX_USERNAME_LEN);
}

export function getUsername() {
  return localStorage.getItem(KEY_USERNAME);
}

export function setUsername(name) {
  const clean = sanitizeUsername(name);
  if (!clean) throw new Error('Username must not be empty');
  localStorage.setItem(KEY_USERNAME, clean);
  return clean;
}

// Reads the full attempts list fresh from storage (no in-memory cache), so a
// concurrent write from another tab is not clobbered.
function readAttempts() {
  try {
    const raw = localStorage.getItem(KEY_ATTEMPTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getAttempts(username) {
  return readAttempts().filter((a) => a.username === username);
}

// Prepends the attempt (most-recent-first), caps to MAX_ATTEMPTS, and persists.
// Re-reads immediately before writing for cross-tab safety; surfaces quota errors.
export function saveAttempt(attempt) {
  const next = [attempt, ...readAttempts()].slice(0, MAX_ATTEMPTS);
  try {
    localStorage.setItem(KEY_ATTEMPTS, JSON.stringify(next));
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      throw new Error('Storage is full — could not save your attempt. Try clearing old history.');
    }
    throw err;
  }
  return attempt;
}
