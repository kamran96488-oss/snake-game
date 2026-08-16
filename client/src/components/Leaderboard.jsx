import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function Leaderboard({ refreshKey }) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE}/api/scores/top`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load leaderboard');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setScores(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <div className="leaderboard">
      <h3>🏆 Top Scores</h3>
      {loading && <p className="lb-status">Loading...</p>}
      {error && <p className="lb-status">Leaderboard is currently unavailable.</p>}
      {!loading && !error && (
        <ol>
          {scores.length === 0 && <li className="lb-empty">There is no score yet. Please create it first!</li>}
          {scores.map((s, i) => (
            <li key={s.id || i}>
              <span className="lb-rank">#{i + 1}</span>
              
              <span className="lb-name">{s.name}</span>
              <span className="lb-score">{s.score}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
