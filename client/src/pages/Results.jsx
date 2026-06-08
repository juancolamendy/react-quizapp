import { useLocation, useNavigate, Link } from 'react-router-dom';

// Per-question review row, rendered from the attempt's snapshot (D6) — no refetch.
function AnswerReview({ answer }) {
  const chosen = answer.selectedIndex != null ? answer.options[answer.selectedIndex] : '—';
  return (
    <li className="rounded-md border border-slate-200 p-4">
      <p className="font-medium text-slate-800">{answer.prompt}</p>
      <p className={`mt-1 text-sm font-semibold ${answer.correct ? 'text-green-700' : 'text-red-700'}`}>
        {answer.correct ? 'Correct' : 'Incorrect'}
      </p>
      <p className="mt-1 text-sm text-slate-600">Your answer: {chosen}</p>
      {!answer.correct && (
        <p className="text-sm text-slate-600">Correct answer: {answer.options[answer.correctIndex]}</p>
      )}
      <p className="mt-1 text-sm text-slate-400">{answer.explanation}</p>
    </li>
  );
}

// Results: final score, performance tier, and a per-question review. Reused to
// review historical attempts opened from the Dashboard (SDD §3 UC2–4).
export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const attempt = state?.attempt;

  if (!attempt) {
    return (
      <section className="p-8">
        <p className="text-slate-600">No quiz results to show.</p>
        <Link to="/" className="mt-3 inline-block text-slate-800 underline">Back to home</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold text-slate-800">{attempt.categoryName} — Results</h1>
      <div className="mt-4 rounded-xl bg-white p-6 text-center shadow-sm">
        <p className="text-4xl font-bold text-slate-800">{attempt.score} / {attempt.total}</p>
        <p className="mt-1 text-slate-500">{attempt.percentage}%</p>
        <p className="mt-2 text-lg font-semibold text-slate-700">{attempt.tier}</p>
      </div>
      {state.saveError && (
        <p role="alert" className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">{state.saveError}</p>
      )}
      <ul className="mt-6 space-y-3">
        {attempt.answers.map((a) => (
          <AnswerReview key={a.questionId} answer={a} />
        ))}
      </ul>
      <div className="mt-6 flex gap-4">
        <button
          type="button"
          onClick={() => navigate(`/quiz/${attempt.categoryId}`, { state: { categoryName: attempt.categoryName } })}
          className="rounded-md bg-slate-800 px-5 py-2 font-medium text-white hover:bg-slate-700"
        >
          Retake Quiz
        </button>
        <Link to="/dashboard" className="rounded-md border border-slate-300 px-5 py-2 font-medium text-slate-700">
          Dashboard
        </Link>
        <Link to="/" className="rounded-md border border-slate-300 px-5 py-2 font-medium text-slate-700">Home</Link>
      </div>
    </section>
  );
}
