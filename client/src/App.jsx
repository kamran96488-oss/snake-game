import { useState } from 'react';
import GameBoard from './components/GameBoard.jsx';
import Hud from './components/Hud.jsx';
import DPad from './components/DPad.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import { useSnakeGame } from './game/useSnakeGame.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('snakeName') || '');
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error

  const {
    snake, food, score, best, gameOver, paused, win, stage, stageToast, direction,
    setDirection, togglePause, reset,
  } = useSnakeGame({ onGameOver: () => setSaveStatus('idle') });

  const handleSaveScore = async () => {
    const name = playerName.trim() || 'Player';
    localStorage.setItem('snakeName', name);
    setSaveStatus('saving');
    try {
      const res = await fetch(`${API_BASE}/api/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, score }),
      });
      if (!res.ok) throw new Error('Save failed');
      setSaveStatus('saved');
      setRefreshKey((k) => k + 1);
    } catch {
      setSaveStatus('error');
    }
  };

  return (
    <div
      className="container"
      style={{
        '--bg-a': stage.theme.bgA,
        '--bg-b': stage.theme.bgB,
        '--border': stage.theme.border,
        '--accent': stage.theme.accent,
      }}
    >
      <h1>🐍 Snake</h1>
      <Hud score={score} best={best} stageName={stage.name} />

      <div className="canvas-wrap">
        <GameBoard snake={snake} food={food} stage={stage} direction={direction} onSwipe={setDirection} />

        {stageToast && <div className="stage-toast">Stage Up: {stageToast}!</div>}

        {gameOver && (
          <div className="overlay show">
            <h2>{win ? 'You Win! 🏆' : 'Game Over'}</h2>
            <p>Score: {score}{score > best ? ' · New Best!' : ''}</p>
            <input
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Your name"
              maxLength={20}
            />
            <div className="gameover-actions">
              <button onClick={handleSaveScore} disabled={saveStatus === 'saving' || saveStatus === 'saved'}>
                {saveStatus === 'saved' ? 'Saved ✓' : saveStatus === 'saving' ? 'Saving...' : 'Save Score'}
              </button>
              <button onClick={reset}>Play Again</button>
            </div>
            {saveStatus === 'error' && <p className="lb-status">Score save nahi hua, backend check karo</p>}
          </div>
        )}

        {paused && !gameOver && (
          <div className="overlay show">
            <h2>Paused</h2>
            <p>Press Space or tap Resume</p>
            <button onClick={togglePause}>Resume</button>
          </div>
        )}
      </div>

      <div className="controls">
        <span className="keys-hint">↑ ↓ ← → or W A S D to move · Space to pause</span>
        <span className="touch-hint">Swipe on the board or use the buttons below to move</span>
        <h3 className="kamran">This game is created by Kamran Khan!</h3>
      </div>

      <DPad onDirection={setDirection} />

      <Leaderboard refreshKey={refreshKey} />
    </div>
  );
}
