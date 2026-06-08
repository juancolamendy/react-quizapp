import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import UsernameGate from './UsernameGate.jsx';
import { getUsername } from '../lib/storage.js';

beforeEach(() => localStorage.clear());

describe('UsernameGate', () => {
  it('renders the username prompt when none is stored', () => {
    render(<UsernameGate><p>secret content</p></UsernameGate>);
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();
  });

  it('stores the username and reveals children on submit', () => {
    render(<UsernameGate><p>secret content</p></UsernameGate>);
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'juan' } });
    fireEvent.click(screen.getByRole('button', { name: /start/i }));
    expect(screen.getByText('secret content')).toBeInTheDocument();
    expect(getUsername()).toBe('juan');
  });

  it('shows an error and does not proceed when the name is empty', () => {
    render(<UsernameGate><p>secret content</p></UsernameGate>);
    fireEvent.click(screen.getByRole('button', { name: /start/i }));
    expect(screen.queryByText('secret content')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('renders children directly when a username already exists', () => {
    localStorage.setItem('quizapp.username', 'maria');
    render(<UsernameGate><p>secret content</p></UsernameGate>);
    expect(screen.getByText('secret content')).toBeInTheDocument();
    expect(screen.queryByLabelText(/username/i)).not.toBeInTheDocument();
  });
});
