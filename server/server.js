const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

function readScores() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeScores(scores) {
  fs.writeFileSync(DB_FILE, JSON.stringify(scores, null, 2));
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// GET top scores, sorted highest first
app.get('/api/scores/top', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  const scores = readScores()
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  res.json(scores);
});

// POST a new score
app.post('/api/scores', (req, res) => {
  const { name, score } = req.body || {};
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0) {
    return res.status(400).json({ error: 'Invalid score' });
  }
  const cleanName = (typeof name === 'string' && name.trim() ? name.trim() : 'Player').slice(0, 20);

  const scores = readScores();
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    name: cleanName,
    score: Math.floor(score),
    createdAt: new Date().toISOString(),
  };
  scores.push(entry);
  writeScores(scores);

  res.status(201).json(entry);
});

app.listen(PORT, () => {
  console.log(`Snake leaderboard server running on port ${PORT}`);
});
