import { useState } from 'react';
import { getUsername, setUsername } from '../lib/storage.js';

// Requires a username before rendering the app (SDD §3 UC1). Prompted once,
// then remembered in localStorage via the storage module.
export default function UsernameGate({ children }) {
  const [name, setName] = useState(getUsername());
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  if (name) return children;

  function handleSubmit(e) {
    e.preventDefault();
    try {
      setName(setUsername(draft));
    } catch {
      setError('Please enter a username to continue.');
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold text-slate-800">AI Development Quiz</h1>
        <p className="mt-1 text-sm text-slate-500">Enter a username to track your attempts.</p>
        <label htmlFor="username" className="mt-4 block text-sm font-medium text-slate-700">
          Username
        </label>
        <input
          id="username"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 focus:border-slate-500 focus:outline-none"
          autoFocus
        />
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="mt-4 w-full rounded-md bg-slate-800 px-4 py-2 font-medium text-white hover:bg-slate-700"
        >
          Start
        </button>
      </form>
    </main>
  );
}
