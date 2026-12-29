import { useCallback, useEffect, useState } from 'react';
import { calculatePuzzleWinBonus, canSlideTile, createShuffledPuzzle, isPuzzleSolved, slideTile } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

export function PuzzleGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [tiles, setTiles] = useState<number[]>(() => createShuffledPuzzle(26));
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);

  useEffect(() => { onStatusChange('Jogadas', String(moves)); }, [moves, onStatusChange]);

  const move = useCallback((idx: number) => {
    if (paused || solved) return;
    const next = slideTile(tiles, idx);
    if (!next) return;
    playSfx('tap');
    const nm = moves + 1;
    setTiles(next);
    setMoves(nm);
    onAddPoints(5);
    if (isPuzzleSolved(next)) {
      setSolved(true);
      const bonus = calculatePuzzleWinBonus(nm);
      onAddPoints(bonus);
      playSfx('win');
      window.setTimeout(() => onComplete(true, `Resolvido em ${nm} jogadas (+${bonus} bónus)!`), 280);
    }
  }, [paused, solved, tiles, moves, onAddPoints, onComplete]);

  useEffect(() => {
    if (paused || solved) return;
    const onKey = (e: KeyboardEvent) => {
      const empty = tiles.indexOf(0);
      const r = Math.floor(empty / 3);
      const c = empty % 3;
      let target = -1;
      if (e.key === 'ArrowUp' && r < 2) target = empty + 3;
      else if (e.key === 'ArrowDown' && r > 0) target = empty - 3;
      else if (e.key === 'ArrowLeft' && c < 2) target = empty + 1;
      else if (e.key === 'ArrowRight' && c > 0) target = empty - 1;
      if (target !== -1) { e.preventDefault(); move(target); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tiles, paused, solved, move]);

  return (
    <div className="mx-auto flex w-full max-w-xs flex-col items-center">
      <div className="grid w-full grid-cols-3 gap-2.5 rounded-2xl border border-white/10 bg-[#0b1124] p-3">
        {tiles.map((val, idx) =>
          val === 0 ? (
            <div key={`e-${idx}`} className="aspect-square rounded-xl border border-dashed border-white/15 bg-black/20" />
          ) : (
            <button
              key={val}
              type="button"
              disabled={!canSlideTile(tiles, idx) || paused || solved}
              onClick={() => move(idx)}
              aria-label={`Peça ${val}`}
              className={`aspect-square rounded-xl font-display text-3xl font-extrabold tabular-nums transition-transform active:scale-95 ${
                val === idx + 1 ? 'bg-violet-600 text-white' : 'bg-[#1a274a] text-slate-100'
              } ${canSlideTile(tiles, idx) && !paused ? 'border border-violet-300/45 hover:bg-violet-500' : 'border border-white/10 opacity-90'}`}
            >
              {val}
            </button>
          )
        )}
      </div>
    </div>
  );
}
