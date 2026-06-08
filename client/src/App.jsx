import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import UsernameGate from './components/UsernameGate.jsx';
import Home from './screens/Home.jsx';
import Quiz from './screens/Quiz.jsx';
import Results from './screens/Results.jsx';
import Dashboard from './screens/Dashboard.jsx';

// 404 fallback for unknown routes.
const NotFound = () => (
  <section className="p-8">
    <h2 className="text-2xl font-bold text-slate-800">Page not found</h2>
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
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </UsernameGate>
  );
}
