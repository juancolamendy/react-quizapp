import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import Dashboard from './Dashboard.jsx';
import { getUsername, getAttempts } from '../lib/storage.js';

vi.mock('../lib/storage.js', () => ({ getUsername: vi.fn(), getAttempts: vi.fn() }));

const ATTEMPTS = [
  { id: 'a-2', categoryId: 'agent-fundamentals', categoryName: 'Agent Fundamentals', score: 2, total: 2, percentage: 100, tier: 'Excellent', timestamp: '2026-06-08T12:00:00.000Z', answers: [{ questionId: 'q1', prompt: '1+1?', options: ['1', '2'], selectedIndex: 1, correctIndex: 1, correct: true, explanation: 'two' }] },
  { id: 'a-1', categoryId: 'prompt-engineering', categoryName: 'Prompt Engineering', score: 1, total: 2, percentage: 50, tier: 'Keep practicing', timestamp: '2026-06-07T12:00:00.000Z', answers: [] },
];

const ResultsProbe = () => {
  const { state } = useLocation();
  return <div>review of {state?.attempt?.id}</div>;
};

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/results" element={<ResultsProbe />} />
        <Route path="/" element={<div>home</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  getUsername.mockReturnValue('juan');
});

describe('Dashboard', () => {
  it('lists the current user\'s attempts with category and score', () => {
    getAttempts.mockReturnValue(ATTEMPTS);
    renderDashboard();
    expect(getAttempts).toHaveBeenCalledWith('juan');
    expect(screen.getByText('Agent Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Prompt Engineering')).toBeInTheDocument();
    expect(screen.getByText(/2\s*\/\s*2/)).toBeInTheDocument();
    expect(screen.getByText(/100%/)).toBeInTheDocument();
  });

  it('preserves the most-recent-first order from storage', () => {
    getAttempts.mockReturnValue(ATTEMPTS);
    renderDashboard();
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Agent Fundamentals');
    expect(items[1]).toHaveTextContent('Prompt Engineering');
  });

  it('shows an empty state when the user has no attempts', () => {
    getAttempts.mockReturnValue([]);
    renderDashboard();
    expect(screen.getByText(/no attempts yet/i)).toBeInTheDocument();
  });

  it('opens an attempt into the Results review without a refetch', () => {
    getAttempts.mockReturnValue(ATTEMPTS);
    renderDashboard();
    fireEvent.click(screen.getByRole('button', { name: /Agent Fundamentals/i }));
    expect(screen.getByText('review of a-2')).toBeInTheDocument();
  });
});
