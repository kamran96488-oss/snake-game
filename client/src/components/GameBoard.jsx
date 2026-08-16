import { useEffect, useRef } from 'react';
import { GRID } from '../game/stages.js';

export default function GameBoard({ snake, food, stage, direction, onSwipe }) {
  const canvasRef = useRef(null);
  const touchRef = useRef({ x: null, y: null });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const CELL = canvas.width / GRID;
    const { theme, obstacles } = stage;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Checkerboard background
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? theme.bgA : theme.bgB;
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }

    // Obstacles (change per stage)
    ctx.fillStyle = theme.border;
    obstacles.forEach((o) => {
      ctx.fillRect(o.x * CELL + 1, o.y * CELL + 1, CELL - 2, CELL - 2);
    });

    // Food
    ctx.fillStyle = theme.food;
    ctx.shadowColor = theme.food;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    snake.forEach((seg, i) => {
      ctx.fillStyle = i === 0 ? theme.head : theme.body;
      const pad = i === 0 ? 1 : 2;
      const r = CELL / 2 - pad;
      ctx.beginPath();
      ctx.roundRect(seg.x * CELL + pad, seg.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, r);
      ctx.fill();
    });

    // Eyes on head
    const head = snake[0];
    const hx = head.x * CELL, hy = head.y * CELL;
    ctx.fillStyle = '#0f2027';
    const eyeOffset = 4, eyeR = 2.5;
    const perp = { x: -direction.y, y: direction.x };
    ctx.beginPath();
    ctx.arc(hx + CELL / 2 + perp.x * eyeOffset + direction.x * 2, hy + CELL / 2 + perp.y * eyeOffset + direction.y * 2, eyeR, 0, Math.PI * 2);
    ctx.arc(hx + CELL / 2 - perp.x * eyeOffset + direction.x * 2, hy + CELL / 2 - perp.y * eyeOffset + direction.y * 2, eyeR, 0, Math.PI * 2);
    ctx.fill();
  }, [snake, food, stage, direction]);

  const handleTouchStart = (e) => {
    touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchMove = (e) => {
    e.preventDefault();
    const t = touchRef.current;
    if (t.x === null) return;
    const dx = e.touches[0].clientX - t.x;
    const dy = e.touches[0].clientY - t.y;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    const nd = Math.abs(dx) > Math.abs(dy)
      ? { x: dx > 0 ? 1 : -1, y: 0 }
      : { x: 0, y: dy > 0 ? 1 : -1 };
    onSwipe(nd);
    touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  return (
    <canvas
      ref={canvasRef}
      id="game"
      width="400"
      height="400"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    />
  );
}
