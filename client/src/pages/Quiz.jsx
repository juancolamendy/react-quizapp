import { useCallback, useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { getQuestions } from '../lib/api.js';
import { gradeAnswer, scoreAttempt, tierFor } from '../lib/scoring.js';
import { saveAttempt, getUsername } from '../lib/storage.js';
import QuestionCard from '../components/QuestionCard.jsx';

// Quiz: one question at a time with immediate feedback and progress (FR5–FR8).
// On finish it assembles a snapshotted attempt, persists it, and hands it to
// Results via router state (SDD §3 UC2, D6).
export default function Quiz() {
  const { categoryId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const categoryName = location.state?.categoryName ?? categoryId;

  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selections, setSelections] = useState([]);

  useEffect(() => {
    let active = true;
    getQuestions(categoryId)
      .then((qs) => {
        if (!active) return;
        setQuestions(qs);
        setSelections(Array(qs.length).fill(null));
        setStatus('ready');
      })
      .catch(() => active && setStatus('error'));
    return () => {
      active = false;
    };
  }, [categoryId]);

  const select = useCallback((optionIndex) => {
    setSelections((prev) => {
      if (prev[index] != null) return prev; // lock after first answer (ignores dup clicks)
      return prev.map((v, i) => (i === index ? optionIndex : v));
    });
  }, [index]);

  if (status === 'loading') return <p className="p-8 text-slate-500">Loading questions…</p>;
  if (status === 'error') return <p role="alert" className="p-8 text-red-600">Couldn’t load this quiz.</p>;
  if (questions.length === 0) return <p className="p-8 text-slate-500">This category has no questions yet.</p>;

  const isLast = index === questions.length - 1;
  const answered = selections[index] != null;

  function buildAttempt() {
    const answers = questions.map((q, i) => ({
      questionId: q.id,
      selectedIndex: selections[i],
      correct: gradeAnswer(selections[i], q.correctIndex),
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));
    const { score, total, percentage } = scoreAttempt(answers);
    const timestamp = new Date().toISOString();
    return {
      id: `${categoryId}-${Date.parse(timestamp)}`,
      username: getUsername(),
      categoryId,
      categoryName,
      score,
      total,
      percentage,
      tier: tierFor(percentage),
      answers,
      timestamp,
    };
  }

  function next() {
    if (!isLast) return setIndex((i) => i + 1);
    const attempt = buildAttempt();
    let saveError = null;
    try {
      saveAttempt(attempt);
    } catch (err) {
      saveError = err.message; // surfaced on Results, never silent (SDD §6)
    }
    navigate('/results', { state: { attempt, saveError } });
  }

  return (
    <section className="mx-auto max-w-2xl p-8">
      <p className="text-sm font-medium text-slate-400">Question {index + 1} of {questions.length}</p>
      <h1 className="mt-1 text-lg font-bold text-slate-700">{categoryName}</h1>
      <div className="mt-6">
        <QuestionCard question={questions[index]} selectedIndex={selections[index]} onSelect={select} />
      </div>
      <button
        type="button"
        onClick={next}
        disabled={!answered}
        className="mt-6 rounded-md bg-slate-800 px-5 py-2 font-medium text-white enabled:hover:bg-slate-700 disabled:opacity-40"
      >
        {isLast ? 'Finish' : 'Next'}
      </button>
    </section>
  );
}
