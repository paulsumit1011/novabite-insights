import { useState } from 'react';
import { sendChat } from '../api';

export default function Chat() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!question.trim()) return;
    const q = question.trim();
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setLoading(true);
    try {
      const res = await sendChat(q);
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data.answer }]);
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', text: '⚠️ Error getting response. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Ask NovaBite AI</h1>
      <p style={styles.subtitle}>Ask any question about sales performance, regions, products, or trends.</p>
      <div style={styles.chatBox}>
        {messages.length === 0 && (
          <p style={styles.placeholder}>Try: "Which region had the highest revenue in Q1 2024?"</p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={m.role === 'user' ? styles.userMsg : styles.assistantMsg}>
            <span style={styles.roleBadge}>{m.role === 'user' ? 'You' : 'AI'}</span>
            <p style={styles.msgText}>{m.text}</p>
          </div>
        ))}
        {loading && (
          <div style={styles.assistantMsg}>
            <span style={styles.roleBadge}>AI</span>
            <p style={{ ...styles.msgText, color: '#9ca3af' }}>Thinking...</p>
          </div>
        )}
      </div>
      <div style={styles.inputRow}>
        <textarea
          style={styles.input}
          rows={2}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your question..."
        />
        <button style={styles.btn} onClick={handleSend} disabled={loading || !question.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem', fontFamily: 'sans-serif', maxWidth: 800, margin: '0 auto' },
  title: { fontSize: '1.5rem', fontWeight: 700, color: '#1e1b4b' },
  subtitle: { color: '#6b7280', marginBottom: '1.5rem' },
  chatBox: { minHeight: 300, background: '#f9fafb', borderRadius: 12, padding: '1rem', marginBottom: '1rem', border: '1px solid #e5e7eb' },
  placeholder: { color: '#9ca3af', fontStyle: 'italic' },
  userMsg: { background: '#ede9fe', borderRadius: 8, padding: '0.75rem', marginBottom: '0.75rem' },
  assistantMsg: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '0.75rem', marginBottom: '0.75rem' },
  roleBadge: { fontSize: '0.7rem', fontWeight: 700, color: '#6366f1', textTransform: 'uppercase', letterSpacing: 1 },
  msgText: { margin: '0.25rem 0 0', color: '#111827', lineHeight: 1.6 },
  inputRow: { display: 'flex', gap: '0.75rem' },
  input: { flex: 1, padding: '0.75rem', borderRadius: 8, border: '1px solid #d1d5db', fontSize: '0.95rem', resize: 'none' },
  btn: { padding: '0 1.5rem', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
};