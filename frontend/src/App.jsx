import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Home from './pages/Home';
import QuizPage from './pages/QuizPage';
import MetricsDashboard from './pages/MetricsDashboard';
import EvaluationPage from './pages/EvaluationPage';
import { User, BarChart } from 'lucide-react';

function App() {
  const [assistantName, setAssistantName] = useState(localStorage.getItem('assistantName') || '');
  const [tempName, setTempName] = useState('');
  const [chatHistory, setChatHistory] = useState(() => {
    const saved = localStorage.getItem('chatHistory');
    return saved ? JSON.parse(saved) : [];
  });

  React.useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
  }, [chatHistory]);

  const handleSetName = (e) => {
    e.preventDefault();
    if (tempName.trim()) {
      setAssistantName(tempName);
      localStorage.setItem('assistantName', tempName);
    }
  };

  if (!assistantName) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div className="glass-card fade-in" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
          <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', boxShadow: '0 0 30px var(--primary-glow)' }}>
            <User color="white" size={40} />
          </div>
          <h1 style={{ marginBottom: '1rem', fontSize: '2.5rem', fontWeight: '800', background: 'linear-gradient(135deg, #fff 0%, #a5b4fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em', lineHeight: '1.2' }}>Welcome to EduAI</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem' }}>Name your personal AI learning companion to begin.</p>
          <form onSubmit={handleSetName}>
            <input
              type="text"
              placeholder="e.g. Ryle, Jarvis, Athena"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.05)', color: 'white', marginBottom: '1.5rem', outline: 'none' }}
              autoFocus
            />
            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Begin Adventure
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', padding: '1rem 2rem 0' }}>
        <nav className="glass-card slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', maxWidth: '1200px', margin: '0 auto 1rem', padding: '0.75rem 2rem', borderRadius: '100px', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' }}>EduAI</div>
            <Link to="/metrics" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
              <BarChart size={16} /> Analytics
            </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-main)', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 1.2rem', borderRadius: '100px', border: '1px solid var(--glass-border)', boxShadow: 'inset 0 0 10px rgba(255,255,255,0.02)' }}>
            <User size={16} color="var(--primary)" /> <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{assistantName}</span>
            <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '0.5rem' }}>
              <button 
                onClick={() => { 
                  if (window.confirm('Clear all chat history?')) {
                    setChatHistory([]); 
                  }
                }} 
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--glass-border)', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', padding: '4px 12px', borderRadius: '100px', transition: 'all 0.3s', fontWeight: '600' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
              >
                Reset Chat
              </button>
              <button onClick={() => { localStorage.removeItem('assistantName'); setAssistantName(''); }} style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem', padding: '4px 12px', borderRadius: '100px', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', fontWeight: '600' }} onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'; e.currentTarget.style.transform = 'scale(1.05)'; }} onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.transform = 'scale(1)'; }}>Change</button>
            </div>
          </div>
        </nav>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', width: '100%', maxWidth: '900px', margin: '0 auto' }}>
          <Routes>
            <Route path="/" element={<Home assistantName={assistantName} chatHistory={chatHistory} setChatHistory={setChatHistory} />} />
            <Route path="/quiz" element={<QuizPage />} />
            <Route path="/metrics" element={<MetricsDashboard />} />
            <Route path="/evaluate/:requestId" element={<EvaluationPage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
