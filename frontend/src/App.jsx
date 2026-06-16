import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';

function Nav() {
  const loc = useLocation();
  const linkStyle = (path) => ({
    marginRight: '1.5rem',
    color: loc.pathname === path ? '#6366f1' : '#374151',
    fontWeight: loc.pathname === path ? 700 : 400,
    textDecoration: 'none',
  });
  return (
    <nav style={{ padding: '1rem 2rem', borderBottom: '1px solid #e5e7eb', fontFamily: 'sans-serif' }}>
      <Link style={linkStyle('/')} to="/">Dashboard</Link>
      <Link style={linkStyle('/chat')} to="/chat">Chat</Link>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  );
}