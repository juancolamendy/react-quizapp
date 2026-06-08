import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useParams } from 'react-router-dom';
import Results from './Results.jsx';

const attempt = {
  id: 'agent-fundamentals-1',
  username: 'juan',
  categoryId: 'agent-fundamentals',
  categoryName: 'Agent Fundamentals',
  score: 1,
  total: 2,
  percentage: 50,
  tier: 'Keep practicing',
  answers: [
    { questionId: 'q1', selectedIndex: 1, correct: true, prompt: '1+1?', options: ['1', '2'], correctIndex: 1, explanation: 'it is two' },
    { questionId: 'q2', selectedIndex: 1, correct: false, prompt: '2+2?', options: ['4', '5'], correctIndex: 0, explanation: 'it is four' },
  ],
  timestamp: '2026-06-08T12:00:00.000Z',
};

const QuizProbe = () => {
  const { categoryId } = useParams();
  return <div>quiz for {categoryId}</div>;
};

function renderResults(state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/results', state }]}>
      <Routes>
        <Route path="/results" element={<Results />} />
        <Route path="/quiz/:categoryId" element={<QuizProbe />} />
        <Route path="/" element={<div>home</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Results', () => {
  it('shows the score, percentage and performance tier', () => {
    renderResults({ attempt });
    expect(screen.getByText(/1\s*\/\s*2/)).toBeInTheDocument();
    expect(screen.getByText(/50%/)).toBeInTheDocument();
    expect(screen.getByText('Keep practicing')).toBeInTheDocument();
  });

  it('renders a per-question review from the snapshot', () => {
    renderResults({ attempt });
    expect(screen.getByText('1+1?')).toBeInTheDocument();
    expect(screen.getByText('2+2?')).toBeInTheDocument();
    expect(screen.getByText('it is two')).toBeInTheDocument();
    // the incorrect answer reveals the correct option
    expect(screen.getByText(/correct answer:\s*4/i)).toBeInTheDocument();
  });

  it('navigates back to the same category quiz on Retake', () => {
    renderResults({ attempt });
    fireEvent.click(screen.getByRole('button', { name: /retake/i }));
    expect(screen.getByText('quiz for agent-fundamentals')).toBeInTheDocument();
  });

  it('surfaces a save error when one was passed', () => {
    renderResults({ attempt, saveError: 'Storage is full — could not save your attempt.' });
    expect(screen.getByRole('alert')).toHaveTextContent(/storage is full/i);
  });

  it('shows a fallback when there is no attempt in state', () => {
    renderResults(undefined);
    expect(screen.getByText(/no quiz results/i)).toBeInTheDocument();
  });
});
