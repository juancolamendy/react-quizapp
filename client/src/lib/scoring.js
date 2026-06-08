// Pure scoring + performance-tier logic (SDD §8). Single owner: Quiz (live
// feedback) and Results (final score) both call these so they never disagree.

// True when the selected option is the correct one.
export function gradeAnswer(selectedIndex, correctIndex) {
  return selectedIndex === correctIndex;
}

// Counts correct answers and derives a rounded percentage. Empty set -> 0%.
export function scoreAttempt(answers) {
  const total = answers.length;
  const score = answers.filter((a) => a.correct === true).length;
  const percentage = total === 0 ? 0 : Math.round((score / total) * 100);
  return { score, total, percentage };
}

// Maps a percentage to a performance tier. Lower edges inclusive: 80 -> Excellent,
// 50 -> Keep practicing.
export function tierFor(percentage) {
  if (percentage >= 80) return 'Excellent';
  if (percentage >= 50) return 'Keep practicing';
  return 'Needs review';
}
