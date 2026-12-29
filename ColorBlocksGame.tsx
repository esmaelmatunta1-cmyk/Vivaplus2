import { useEffect, useState } from 'react';
import { findColorCluster } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const SIZE = 6;
const COLORS = ['bg-violet-500', 'bg-blue-500', 'bg-emerald-500', 'bg-rose-500'];

function makeGrid(): number[][] {
  return Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => Math.floor(Math.random() * COLORS.length))
  );
}

export function ColorBlocksGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [grid, setGrid] = useState<number[][]>(() => makeGrid());
  const [movesLeft, setMovesLeft] = useState(15);

  useEffect(() => { onStatusChange('Jogadas', String(movesLeft)); }, [movesLeft, onStatusChange]);

  const tap = (r: number, c: number) => {
    if (paused || movesLeft <= 0) return;
    const cluster = findColorCluster(grid, r, c);
    if (cluster.length < 2) { playSfx('hit'); return; }

    playSfx('score');
    onAddPoints(cluster.length * cluster.length * 5);

    const next = grid.map((row) => [...row]);
    for (const [cr, cc] of cluster) next[cr][cc] = -1;

    // Gravity drop & refill
    for (let col = 0; col < SIZE; col++) {
      const kept: number[] = [];
      for (let row = SIZE - 1; row >= 0; row--) {
        if (next[row][col] !== -1) kept.push(next[row][col]);
      }
      while (kept.length < SIZE) kept.push(Math.floor(Math.random() * COLORS.length));
      for (let row = SIZE - 1; row >= 0; row--) {
        next[row][col] = kept[SIZE - 1 - row];
      }
    }

    setGrid(next);
    const left = movesLeft - 1;
    setMovesLeft(left);
    if (left === 0) {
      playSfx('win');
      onComplete(true, 'Completaste as 15 jogadas de blocos!');
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-xs flex-col items-center">
      <div className="grid w-full grid-cols-6 gap-1.5 rounded-2xl border border-white/10 bg-[#0b1124] p-2.5">
        {grid.map((row, r) =>
          row.map((col, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => tap(r, c)}
              aria-label={`Bloco ${r + 1},${c + 1}`}
              className={`aspect-square rounded-lg ${COLORS[col]} transition-transform active:scale-90`}
            />
          ))
        )}
      </div>
      <p className="mt-3 text-xs text-slate-400">Toca em 2 ou mais blocos iguais juntos.</p>
    </div>
  );
}
