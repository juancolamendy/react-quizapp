import { useNavigate, Link } from 'react-router-dom';
import { getUsername, getAttempts } from '../lib/storage.js';

// Dashboard: the current user's attempt history (FR15). Opening an attempt
// reuses the Results review via router state — the snapshot makes it refetch-free.
export default function Dashboard() {
  const navigate = useNavigate();
  const username = getUsername();
  const attempts = getAttempts(username);

  return (
    <section className="mx-auto max-w-2xl p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Your attempts</h1>
        <Link to="/" className="text-sm text-slate-600 underline">Home</Link>
      </div>
      <p className="mt-1 text-slate-500">Signed in as {username}</p>

      {attempts.length === 0 ? (
        <p className="mt-6 text-slate-500">No attempts yet — take a quiz to see your history here.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {attempts.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => navigate('/results', { state: { attempt: a } })}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-slate-400"
              >
                <span>
                  <span className="block font-semibold text-slate-800">{a.categoryName}</span>
                  <span className="block text-xs text-slate-400">
                    {new Date(a.timestamp).toLocaleDateString()} · {a.tier}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-bold text-slate-800">{a.score} / {a.total}</span>
                  <span className="block text-xs text-slate-400">{a.percentage}%</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
