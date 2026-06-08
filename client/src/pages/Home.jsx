import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories } from '../lib/api.js';

// Home: lists quiz categories as cards (FR1–FR3) with loading/error/empty states.
export default function Home() {
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [categories, setCategories] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setStatus('loading');
    getCategories()
      .then((data) => active && (setCategories(data), setStatus('ready')))
      .catch(() => active && setStatus('error'));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  function retry() {
    setReloadKey((k) => k + 1);
  }

  if (status === 'loading') return <p className="p-8 text-slate-500">Loading categories…</p>;

  if (status === 'error') {
    return (
      <section className="p-8">
        <p role="alert" className="text-red-600">Couldn’t load quiz categories.</p>
        <button onClick={retry} className="mt-3 rounded-md bg-slate-800 px-4 py-2 text-white">
          Retry
        </button>
      </section>
    );
  }

  if (categories.length === 0) {
    return <p className="p-8 text-slate-500">No quiz categories are available yet.</p>;
  }

  return (
    <section className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold text-slate-800">AI Development Quiz</h1>
      <p className="mt-1 text-slate-500">Pick a category to test your knowledge.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => navigate(`/quiz/${c.id}`, { state: { categoryName: c.name } })}
            className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm hover:border-slate-400 hover:shadow"
          >
            <h2 className="text-xl font-semibold text-slate-800">{c.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{c.description}</p>
            <p className="mt-3 text-xs font-medium text-slate-400">{c.questionCount} questions</p>
          </button>
        ))}
      </div>
    </section>
  );
}
