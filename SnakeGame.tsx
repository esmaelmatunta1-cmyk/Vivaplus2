import { useEffect, useRef } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const GRID = 16;
const CELL = 22;
const SIZE = GRID * CELL;

export function SnakeGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const nextDirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const cbRef = useRef({ onAddPoints, onStatusChange, onComplete });

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { cbRef.current = { onAddPoints, onStatusChange, onComplete }; }, [onAddPoints, onStatusChange, onComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let snake = [{ x: 4, y: 8 }, { x: 3, y: 8 }, { x: 2, y: 8 }];
    let food = { x: 11, y: 8 };
    let eaten = 0;
    let dead = false;
    cbRef.current.onStatusChange('Frutos', '0');

    const spawnFood = () => {
      for (let guard = 0; guard < 50; guard++) {
        const fx = Math.floor(Math.random() * GRID);
        const fy = Math.floor(Math.random() * GRID);
        if (!snake.some((s) => s.x === fx && s.y === fy)) { food = { x: fx, y: fy }; return; }
      }
    };

    const draw = () => {
      ctx.fillStyle = '#060a18';
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.strokeStyle = 'rgba(148,163,184,0.06)';
      for (let i = 0; i <= GRID; i++) {
        ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, SIZE); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(SIZE, i * CELL); ctx.stroke();
      }
      // Food
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
      ctx.fill();
      // Snake
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#a78bfa' : idx % 2 === 0 ? '#7c3aed' : '#3b82f6';
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });
    };

    const tick = () => {
      if (pausedRef.current || dead) return;
      const nd = nextDirRef.current;
      const cd = dirRef.current;
      if (nd.x !== -cd.x || nd.y !== -cd.y) dirRef.current = nd;
      const d = dirRef.current;
      const head = { x: snake[0].x + d.x, y: snake[0].y + d.y };
      // Wrap walls gently or lose? Classic wall check with safe start
      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || snake.some((s) => s.x === head.x && s.y === head.y)) {
        dead = true;
        playSfx('hit');
        cbRef.current.onComplete(eaten >= 5, `Comeste ${eaten} frutos!`);
        return;
      }
      snake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        eaten++;
        cbRef.current.onAddPoints(20);
        cbRef.current.onStatusChange('Frutos', String(eaten));
        playSfx('score');
        spawnFood();
      } else {
        snake.pop();
      }
      draw();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') nextDirRef.current = { x: 0, y: -1 };
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') nextDirRef.current = { x: 0, y: 1 };
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') nextDirRef.current = { x: -1, y: 0 };
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') nextDirRef.current = { x: 1, y: 0 };
    };

    draw();
    window.addEventListener('keydown', onKey);
    const id = window.setInterval(tick, 185);
    return () => { window.clearInterval(id); window.removeEventListener('keydown', onKey); };
  }, []);

  const setDir = (x: number, y: number) => { nextDirRef.current = { x, y }; };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center">
      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#060a18]">
        <canvas ref={canvasRef} width={SIZE} height={SIZE} data-testid="snake-canvas" className="block h-auto w-full touch-none" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 w-44">
        <div />
        <button type="button" onClick={() => setDir(0, -1)} aria-label="Cima" className="flex h-12 items-center justify-center rounded-xl bg-[#16203d] text-white active:bg-violet-600"><ChevronUp /></button>
        <div />
        <button type="button" onClick={() => setDir(-1, 0)} aria-label="Esquerda" className="flex h-12 items-center justify-center rounded-xl bg-[#16203d] text-white active:bg-violet-600"><ChevronLeft /></button>
        <button type="button" onClick={() => setDir(0, 1)} aria-label="Baixo" className="flex h-12 items-center justify-center rounded-xl bg-[#16203d] text-white active:bg-violet-600"><ChevronDown /></button>
        <button type="button" onClick={() => setDir(1, 0)} aria-label="Direita" className="flex h-12 items-center justify-center rounded-xl bg-[#16203d] text-white active:bg-violet-600"><ChevronRight /></button>
      </div>
    </div>
  );
}
