import { useCallback, useEffect, useRef, useState } from 'react';
import { GRID, getStageForScore } from './stages.js';

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
const INITIAL_DIRECTION = { x: 1, y: 0 };

// User-adjustable speed levels. Level 3 is the game's normal/default
// speed; lower levels slow every stage down, higher levels speed
// every stage up. This multiplier is applied on top of each stage's
// own speed, so it works consistently across all stages and survives
// automatic stage-based speed increases.
export const SPEED_LEVELS = [
  { level: 1, label: 'Slow', multiplier: 0.7 },
  { level: 2, label: 'Relaxed', multiplier: 0.85 },
  { level: 3, label: 'Normal', multiplier: 1 },
  { level: 4, label: 'Fast', multiplier: 1.3 },
  { level: 5, label: 'Very Fast', multiplier: 1.6 },
];

export function useSnakeGame({ onGameOver } = {}) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 14, y: 10 });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => parseInt(localStorage.getItem('snakeBest') || '0', 10));
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);
  const [win, setWin] = useState(false);
  const [stageToast, setStageToast] = useState(null);
  const [direction, setDirectionState] = useState(INITIAL_DIRECTION);
  const [speedLevel, setSpeedLevel] = useState(() => parseInt(localStorage.getItem('snakeSpeedLevel') || '3', 10));

  const setSpeedLevelAndSave = useCallback((level) => {
    setSpeedLevel(level);
    localStorage.setItem('snakeSpeedLevel', String(level));
  }, []);

  const directionRef = useRef(INITIAL_DIRECTION);
  const nextDirectionRef = useRef(INITIAL_DIRECTION);
  const stageIdRef = useRef(getStageForScore(0).id);

  const stage = getStageForScore(score);

  const isBlocked = useCallback(
    (x, y, obstacles) => obstacles.some((o) => o.x === x && o.y === y),
    []
  );

  const spawnFood = useCallback(
    (currentSnake, obstacles) => {
      const free = [];
      for (let x = 0; x < GRID; x++) {
        for (let y = 0; y < GRID; y++) {
          if (!currentSnake.some((s) => s.x === x && s.y === y) && !isBlocked(x, y, obstacles)) {
            free.push({ x, y });
          }
        }
      }
      if (free.length === 0) return null;
      return free[Math.floor(Math.random() * free.length)];
    },
    [isBlocked]
  );

  const reset = useCallback((startScore = 0) => {
    const startStage = getStageForScore(startScore);
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    stageIdRef.current = startStage.id;
    setDirectionState(INITIAL_DIRECTION);
    setSnake(INITIAL_SNAKE);
    setScore(startScore);
    setGameOver(false);
    setPaused(false);
    setWin(false);
    setStageToast(null);
    setFood(spawnFood(INITIAL_SNAKE, startStage.obstacles) || { x: 14, y: 10 });
  }, [spawnFood]);

  // Init on mount
  useEffect(() => {
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setDirection = useCallback((nd) => {
    const cur = directionRef.current;
    if (nd.x === -cur.x && nd.y === -cur.y) return; // no 180-degree turns
    nextDirectionRef.current = nd;
  }, []);

  const togglePause = useCallback(() => {
    setPaused((p) => (gameOver ? p : !p));
  }, [gameOver]);

  // Main game tick
  useEffect(() => {
    if (gameOver || paused) return undefined;
    const currentStage = getStageForScore(score);
    const multiplier = SPEED_LEVELS.find((s) => s.level === speedLevel)?.multiplier || 1;
    const effectiveInterval = Math.max(30, Math.round(currentStage.speed / multiplier));

    const id = setInterval(() => {
      directionRef.current = nextDirectionRef.current;
      const dir = directionRef.current;
      setDirectionState(dir);

      setSnake((prevSnake) => {
        let head = { x: prevSnake[0].x + dir.x, y: prevSnake[0].y + dir.y };

        if (currentStage.wrap) {
          head = { x: (head.x + GRID) % GRID, y: (head.y + GRID) % GRID };
        } else if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
          setGameOver(true);
          onGameOver && onGameOver(score);
          return prevSnake;
        }

        if (isBlocked(head.x, head.y, currentStage.obstacles)) {
          setGameOver(true);
          onGameOver && onGameOver(score);
          return prevSnake;
        }

        const willGrow = head.x === food.x && head.y === food.y;
        const bodyToCheck = willGrow ? prevSnake : prevSnake.slice(0, -1);
        if (bodyToCheck.some((s) => s.x === head.x && s.y === head.y)) {
          setGameOver(true);
          onGameOver && onGameOver(score);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];
        if (!willGrow) {
          newSnake.pop();
          return newSnake;
        }

        const newScore = score + 1;
        setScore(newScore);
        setBest((b) => {
          if (newScore > b) {
            localStorage.setItem('snakeBest', String(newScore));
            return newScore;
          }
          return b;
        });

        const newStage = getStageForScore(newScore);
        if (newStage.id !== stageIdRef.current) {
          stageIdRef.current = newStage.id;
          setStageToast(newStage.name);
          setTimeout(() => setStageToast(null), 1600);
        }

        const nextFood = spawnFood(newSnake, newStage.obstacles);
        if (nextFood) {
          setFood(nextFood);
        } else {
          setWin(true);
          setGameOver(true);
          onGameOver && onGameOver(newScore);
        }
        return newSnake;
      });
    }, effectiveInterval);

    return () => clearInterval(id);
  }, [gameOver, paused, score, food, isBlocked, spawnFood, onGameOver, speedLevel]);

  // Keyboard controls
  useEffect(() => {
    const dirs = {
      arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
      arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
      arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
      arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
    };
    const handler = (e) => {
      const key = e.key.toLowerCase();
      if (key === ' ' || key === 'p') {
        e.preventDefault();
        togglePause();
        return;
      }
      const nd = dirs[key];
      if (nd) {
        e.preventDefault();
        setDirection(nd);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setDirection, togglePause]);

  return {
    snake, food, score, best, gameOver, paused, win, stage, stageToast, direction,
    speedLevel, setSpeedLevel: setSpeedLevelAndSave,
    setDirection, togglePause, reset,
  };
}
