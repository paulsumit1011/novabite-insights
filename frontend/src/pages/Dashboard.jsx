import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer
} from 'recharts';
import { getSummary, getTrends } from '../api';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getSummary(), getTrends()])
      .then(([s, t]) => {
        setSummary(s.data.data);
        setTrends(t.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={styles.loading}>Loading dashboard...</p>;

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>NovaBite — Sales Dashboard</h1>
      <div style={styles.kpiRow}>
        <KPICard label="Total Net Revenue" value={`$${Number(summary.total_net_revenue).toLocaleString()}`} />
        <KPICard label="Gross Profit Margin" value={`${summary.gross_profit_margin_pct}%`} />
        <KPICard label="Top Region" value={summary.top_region} />
      </div>
      <div style={styles.chartBox}>
        <h2 style={styles.chartTitle}>Monthly Net Revenue Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
            <Line type="monotone" dataKey="net_revenue" stroke="#6366f1" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function KPICard({ label, value }) {
  return (
    <div style={styles.card}>
      <p style={styles.cardLabel}>{label}</p>
      <p style={styles.cardValue}>{value}</p>
    </div>
  );
}

const styles = {
  page: { padding: '2rem', fontFamily: 'sans-serif', maxWidth: 900, margin: '0 auto' },
  title: { fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem', color: '#1e1b4b' },
  kpiRow: { display: 'flex', gap: '1rem', marginBottom: '2rem' },
  card: { flex: 1, background: '#f5f3ff', borderRadius: 12, padding: '1.25rem', borderLeft: '4px solid #6366f1' },
  cardLabel: { fontSize: '0.8rem', color: '#6b7280', marginBottom: 4 },
  cardValue: { fontSize: '1.4rem', fontWeight: 700, color: '#1e1b4b' },
  chartBox: { background: '#fff', borderRadius: 12, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  chartTitle: { fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: '#374151' },
  loading: { textAlign: 'center', marginTop: '4rem', color: '#6b7280' },
};