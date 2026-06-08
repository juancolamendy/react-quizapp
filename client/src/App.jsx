import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import UsernameGate from './components/UsernameGate.jsx';
import Home from './screens/Home.jsx';
import Quiz from './screens/Quiz.jsx';
import Results from './screens/Results.jsx';

// Placeholder screens — replaced by real implementations in Phase 10.
const Placeholder = ({ title }) => (
  <section className="p-8">
    <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
    <p className="mt-2 text-slate-500">Coming in a later phase.</p>
    <nav className="mt-4 flex gap-4 text-sm text-slate-600">
      <Link to="/">Home</Link>
      <Link to="/dashboard">Dashboard</Link>
    </nav>
  </section>
);

// React Router v6 route table (SDD §3, FR4). The whole app sits behind the
// username gate so attempts always have an owner.
export default function App() {
  return (
    <UsernameGate>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/quiz/:categoryId" element={<Quiz />} />
          <Route path="/results" element={<Results />} />
          <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
          <Route path="*" element={<Placeholder title="Not found" />} />
        </Routes>
      </BrowserRouter>
    </UsernameGate>
  );
}
