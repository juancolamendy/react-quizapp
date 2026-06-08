import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getUsername,
  setUsername,
  sanitizeUsername,
  getAttempts,
  saveAttempt,
  MAX_ATTEMPTS,
} from './storage.js';

// Builds a fully-formed attempt as the caller (Results) would — answers already
// carry the question snapshot (D6). Storage must persist these intact.
function makeAttempt(overrides = {}) {
  return {
    id: `agent-fundamentals-${overrides.t ?? 1}`,
    username: 'juan',
    categoryId: 'agent-fundamentals',
    categoryName: 'Agent Fundamentals',
    score: 1,
    total: 1,
    percentage: 100,
    tier: 'Excellent',
    answers: [
      {
        questionId: 'af-1',
        selectedIndex: 1,
        correct: true,
        prompt: 'Q1?',
        options: ['a', 'b'],
        correctIndex: 1,
        explanation: 'because b',
      },
    ],
    timestamp: '2026-06-08T12:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('sanitizeUsername', () => {
  it('trims surrounding whitespace', () => {
    expect(sanitizeUsername('  juan  ')).toBe('juan');
  });
  it('strips angle brackets to prevent stored-XSS', () => {
    expect(sanitizeUsername('<script>juan</script>')).toBe('scriptjuan/script');
  });
  it('returns empty string for whitespace-only input', () => {
    expect(sanitizeUsername('   ')).toBe('');
  });
});

describe('username persistence', () => {
  it('returns null when no username is stored', () => {
    expect(getUsername()).toBeNull();
  });
  it('stores a sanitized username and reads it back', () => {
    setUsername('  Juan<>  ');
    expect(getUsername()).toBe('Juan');
  });
  it('throws when the username is empty after sanitizing', () => {
    expect(() => setUsername('   ')).toThrow(/username/i);
  });
});

describe('saveAttempt + getAttempts', () => {
  it('persists an attempt and returns it for the user, snapshot intact', () => {
    saveAttempt(makeAttempt());
    const attempts = getAttempts('juan');
    expect(attempts).toHaveLength(1);
    expect(attempts[0].answers[0]).toMatchObject({
      prompt: 'Q1?',
      options: ['a', 'b'],
      correctIndex: 1,
      explanation: 'because b',
    });
  });

  it('returns attempts most-recent-first', () => {
    saveAttempt(makeAttempt({ t: 1, id: 'a-1' }));
    saveAttempt(makeAttempt({ t: 2, id: 'a-2' }));
    const ids = getAttempts('juan').map((a) => a.id);
    expect(ids).toEqual(['a-2', 'a-1']);
  });

  it('filters attempts by username', () => {
    saveAttempt(makeAttempt({ id: 'a-1', username: 'juan' }));
    saveAttempt(makeAttempt({ id: 'b-1', username: 'maria' }));
    expect(getAttempts('juan').map((a) => a.id)).toEqual(['a-1']);
    expect(getAttempts('maria').map((a) => a.id)).toEqual(['b-1']);
  });

  it('returns an empty array when the user has no attempts', () => {
    expect(getAttempts('nobody')).toEqual([]);
  });

  it(`soft-caps storage at ${MAX_ATTEMPTS} most-recent attempts`, () => {
    for (let i = 0; i < MAX_ATTEMPTS + 5; i++) {
      saveAttempt(makeAttempt({ id: `a-${i}` }));
    }
    const attempts = getAttempts('juan');
    expect(attempts).toHaveLength(MAX_ATTEMPTS);
    // newest kept, oldest dropped
    expect(attempts[0].id).toBe(`a-${MAX_ATTEMPTS + 4}`);
    expect(attempts.some((a) => a.id === 'a-0')).toBe(false);
  });

  it('re-reads current storage before writing (cross-tab safety)', () => {
    // Another tab wrote directly while we held no cached state.
    const external = makeAttempt({ id: 'external', username: 'juan' });
    localStorage.setItem('quizapp.attempts', JSON.stringify([external]));
    saveAttempt(makeAttempt({ id: 'ours', username: 'juan' }));
    const ids = getAttempts('juan').map((a) => a.id);
    expect(ids).toContain('external');
    expect(ids).toContain('ours');
  });

  it('surfaces a quota error instead of failing silently', () => {
    const err = new DOMException('full', 'QuotaExceededError');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw err;
    });
    expect(() => saveAttempt(makeAttempt())).toThrow(/storage is full/i);
  });
});
