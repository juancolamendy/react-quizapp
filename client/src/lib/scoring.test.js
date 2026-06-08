import { describe, it, expect } from 'vitest';
import { gradeAnswer, scoreAttempt, tierFor } from './scoring.js';

describe('gradeAnswer', () => {
  it('is true when the selected index matches the correct index', () => {
    expect(gradeAnswer(2, 2)).toBe(true);
  });
  it('is false when the selected index differs', () => {
    expect(gradeAnswer(0, 2)).toBe(false);
  });
});

describe('scoreAttempt', () => {
  it('returns 0% for an empty answer set (no divide-by-zero)', () => {
    expect(scoreAttempt([])).toEqual({ score: 0, total: 0, percentage: 0 });
  });
  it('counts correct answers and computes percentage', () => {
    const answers = [{ correct: true }, { correct: false }, { correct: true }, { correct: true }];
    expect(scoreAttempt(answers)).toEqual({ score: 3, total: 4, percentage: 75 });
  });
  it('rounds the percentage with a single consistent rule', () => {
    // 1/3 = 33.33 -> 33
    expect(scoreAttempt([{ correct: true }, { correct: false }, { correct: false }]).percentage).toBe(33);
    // 2/3 = 66.67 -> 67
    expect(scoreAttempt([{ correct: true }, { correct: true }, { correct: false }]).percentage).toBe(67);
  });
  it('gives 100% when all answers are correct', () => {
    expect(scoreAttempt([{ correct: true }, { correct: true }]).percentage).toBe(100);
  });
});

describe('tierFor', () => {
  it('returns "Needs review" below 50', () => {
    expect(tierFor(0)).toBe('Needs review');
    expect(tierFor(49)).toBe('Needs review');
  });
  it('returns "Keep practicing" from 50 up to 79 (lower edge inclusive)', () => {
    expect(tierFor(50)).toBe('Keep practicing');
    expect(tierFor(79)).toBe('Keep practicing');
  });
  it('returns "Excellent" at 80 and above (lower edge inclusive)', () => {
    expect(tierFor(80)).toBe('Excellent');
    expect(tierFor(100)).toBe('Excellent');
  });
});
