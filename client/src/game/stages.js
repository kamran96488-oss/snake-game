export const GRID = 20;

function makeCross() {
  const obs = [];
  const c = Math.floor(GRID / 2);
  for (let y = 6; y <= 13; y++) {
    obs.push({ x: c, y });
  }
  return obs;
}

function makeMaze() {
  const obs = [];
  for (let x = 4; x <= 15; x++) {
    if (x !== 9 && x !== 10) {
      obs.push({ x, y: 5 });
      obs.push({ x, y: 14 });
    }
  }
  return obs;
}

// Add as many stages as you want here. Each one kicks in once the
// player's score reaches `minScore`. Layout, colors and speed all
// change together, just like the old Nokia Snake level-ups.
export const STAGES = [
  {
    id: 1,
    name: 'Classic Field',
    minScore: 0,
    speed: 110,
    wrap: false,
    obstacles: [],
    theme: {
      bgA: '#12232e',
      bgB: '#162a37',
      border: '#3a6b7e',
      head: '#7ef9a5',
      body: '#4fae7a',
      food: '#ff6b6b',
      accent: '#7ef9a5',
    },
  },
  {
    id: 2,
    name: 'Walled Arena',
    minScore: 10,
    speed: 100,
    wrap: false,
    obstacles: makeCross(),
    theme: {
      bgA: '#1a1030',
      bgB: '#221540',
      border: '#7a4ae0',
      head: '#c58bff',
      body: '#8d5fd3',
      food: '#ffd166',
      accent: '#c58bff',
    },
  },
  {
    id: 3,
    name: 'Wrap Zone',
    minScore: 20,
    speed: 92,
    wrap: true,
    obstacles: [],
    theme: {
      bgA: '#0e2e2e',
      bgB: '#123939',
      border: '#2fbfa0',
      head: '#5df2c0',
      body: '#33a583',
      food: '#ff8e6b',
      accent: '#5df2c0',
    },
  },
  {
    id: 4,
    name: 'Maze Rush',
    minScore: 30,
    speed: 85,
    wrap: true,
    obstacles: makeMaze(),
    theme: {
      bgA: '#2e0e1e',
      bgB: '#3a1326',
      border: '#e04a8a',
      head: '#ff9ecf',
      body: '#c95f92',
      food: '#ffe66d',
      accent: '#ff9ecf',
    },
  },
];

// Returns the stage that matches the current score. Once the player
// passes the last defined stage, it keeps that stage's layout but
// speeds the game up a little every 10 extra points (capped), so it
// never runs out of stages.
export function getStageForScore(score) {
  let stage = STAGES[0];
  for (const s of STAGES) {
    if (score >= s.minScore) stage = s;
  }
  const lastStage = STAGES[STAGES.length - 1];
  if (stage.id === lastStage.id) {
    const extraLevels = Math.floor((score - lastStage.minScore) / 10);
    const rampedSpeed = Math.max(55, lastStage.speed - extraLevels * 5);
    return { ...stage, speed: rampedSpeed };
  }
  return stage;
}
