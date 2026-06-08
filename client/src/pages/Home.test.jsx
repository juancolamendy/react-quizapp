import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Home from './Home.jsx';
import { getCategories } from '../lib/api.js';

vi.mock('../lib/api.js', () => ({ getCategories: vi.fn() }));

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quiz/:categoryId" element={<div>quiz screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => vi.clearAllMocks());

describe('Home', () => {
  it('shows a loading state while categories are fetched', () => {
    getCategories.mockReturnValue(new Promise(() => {})); // never resolves
    renderHome();
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('renders a card per category with name and question count', async () => {
    getCategories.mockResolvedValue([
      { id: 'agent-fundamentals', name: 'Agent Fundamentals', description: 'desc a', questionCount: 5 },
      { id: 'prompt-engineering', name: 'Prompt Engineering', description: 'desc b', questionCount: 7 },
    ]);
    renderHome();
    expect(await screen.findByText('Agent Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Prompt Engineering')).toBeInTheDocument();
    expect(screen.getByText(/5 questions/i)).toBeInTheDocument();
  });

  it('navigates to the quiz route when a category card is clicked', async () => {
    getCategories.mockResolvedValue([
      { id: 'agent-fundamentals', name: 'Agent Fundamentals', description: 'd', questionCount: 5 },
    ]);
    renderHome();
    fireEvent.click(await screen.findByRole('button', { name: /Agent Fundamentals/i }));
    expect(await screen.findByText('quiz screen')).toBeInTheDocument();
  });

  it('shows an error with a retry that refetches', async () => {
    getCategories.mockRejectedValueOnce(new Error('down'));
    renderHome();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    getCategories.mockResolvedValueOnce([
      { id: 'x', name: 'Recovered', description: 'd', questionCount: 5 },
    ]);
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText('Recovered')).toBeInTheDocument();
  });

  it('shows an empty state when there are no categories', async () => {
    getCategories.mockResolvedValue([]);
    renderHome();
    expect(await screen.findByText(/no quiz categories/i)).toBeInTheDocument();
  });
});
