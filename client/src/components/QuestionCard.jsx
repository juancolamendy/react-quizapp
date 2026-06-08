// Presentational question with immediate answer feedback (FR6). Once answered,
// options lock; the correct option is highlighted and the explanation is shown.
export default function QuestionCard({ question, selectedIndex, onSelect }) {
  const answered = selectedIndex != null;
  const isCorrect = selectedIndex === question.correctIndex;

  function optionClass(i) {
    const base = 'w-full rounded-md border px-4 py-3 text-left transition';
    if (!answered) return `${base} border-slate-300 bg-white hover:border-slate-500`;
    if (i === question.correctIndex) return `${base} border-green-500 bg-green-50 text-green-800`;
    if (i === selectedIndex) return `${base} border-red-500 bg-red-50 text-red-800`;
    return `${base} border-slate-200 bg-white text-slate-400`;
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-800">{question.prompt}</h2>
      <div className="mt-4 space-y-2">
        {question.options.map((opt, i) => (
          <button key={i} type="button" disabled={answered} onClick={() => onSelect(i)} className={optionClass(i)}>
            {opt}
          </button>
        ))}
      </div>
      {answered && (
        <div role="status" className="mt-4 rounded-md bg-slate-50 p-4">
          <p className={`font-semibold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
            {isCorrect ? 'Correct' : 'Incorrect'}
          </p>
          <p className="mt-1 text-sm text-slate-600">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
