import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import Quiz from './Quiz.jsx';
import { getQuestions } from '../lib/api.js';
import { saveAttempt, getUsername } from '../lib/storage.js';

vi.mock('../lib/api.js', () => ({ getQuestions: vi.fn() }));
vi.mock('../lib/storage.js', () => ({ saveAttempt: vi.fn(), getUsername: vi.fn() }));

const QUESTIONS = [
  { id: 'q1', prompt: '1+1?', options: ['1', '2', '3'], correctIndex: 1, explanation: 'two' },
  { id: 'q2', prompt: '2+2?', options: ['3', '4'], correctIndex: 1, explanation: 'four' },
];

// Probe that surfaces the attempt handed to /results via router state.
function ResultsProbe() {
  const { state } = useLocation();
  const a = state?.attempt;
  return <div>results: {a ? `${a.score}/${a.total} q=${a.answers.length} ${a.tier}` : 'none'}</div>;
}

function renderQuiz() {
  return render(
    <MemoryRouter initialEntries={['/quiz/agent-fundamentals']}>
      <Routes>
        <Route path="/quiz/:categoryId" element={<Quiz />} />
        <Route path="/results" element={<ResultsProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  getQuestions.mockResolvedValue(QUESTIONS);
  getUsername.mockReturnValue('juan');
});

describe('Quiz', () => {
  it('shows the first question and progress once loaded', async () => {
    renderQuiz();
    expect(await screen.findByText('1+1?')).toBeInTheDocument();
    expect(screen.getByText(/question 1 of 2/i)).toBeInTheDocument();
  });

  it('disables Next until an option is selected', async () => {
    renderQuiz();
    await screen.findByText('1+1?');
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled();
  });

  it('shows immediate correct feedback with explanation', async () => {
    renderQuiz();
    await screen.findByText('1+1?');
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Correct')).toBeInTheDocument();
    expect(screen.getByText('two')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
  });

  it('shows incorrect feedback when the wrong option is chosen', async () => {
    renderQuiz();
    await screen.findByText('1+1?');
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    expect(screen.getByText('Incorrect')).toBeInTheDocument();
    expect(screen.getByText('two')).toBeInTheDocument();
  });

  it('locks the answer so duplicate clicks cannot change it', async () => {
    renderQuiz();
    await screen.findByText('1+1?');
    fireEvent.click(screen.getByRole('button', { name: '1' })); // wrong, locks
    fireEvent.click(screen.getByRole('button', { name: '2' })); // ignored
    expect(screen.getByText('Incorrect')).toBeInTheDocument();
  });

  it('saves a snapshotted attempt and navigates to results on finish', async () => {
    renderQuiz();
    await screen.findByText('1+1?');
    fireEvent.click(screen.getByRole('button', { name: '2' })); // q1 correct
    fireEvent.click(screen.getByRole('button', { name: /next/i }));
    expect(await screen.findByText('2+2?')).toBeInTheDocument();
    expect(screen.getByText(/question 2 of 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '4' })); // q2 correct
    fireEvent.click(screen.getByRole('button', { name: /finish/i }));

    expect(saveAttempt).toHaveBeenCalledTimes(1);
    const saved = saveAttempt.mock.calls[0][0];
    expect(saved).toMatchObject({ score: 2, total: 2, percentage: 100, tier: 'Excellent', username: 'juan' });
    expect(saved.answers[0]).toMatchObject({ questionId: 'q1', prompt: '1+1?', correctIndex: 1, correct: true });
    expect(await screen.findByText(/results: 2\/2 q=2 Excellent/)).toBeInTheDocument();
  });
});
