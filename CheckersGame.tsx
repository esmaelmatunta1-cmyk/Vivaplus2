import { useEffect, useState } from 'react';
import { createInitialCheckers, getCheckerMoves, type CheckerMove, type CheckerPiece } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

export function CheckersGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [board, setBoard] = useState<CheckerPiece[][]>(() => createInitialCheckers());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [moves, setMoves] = useState<CheckerMove[]>([]);
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [done, setDone] = useState(false);

  useEffect(() => { onStatusChange('Vez', turn === 'w' ? 'Roxas' : 'IA'); }, [turn, onStatusChange]);

  const countPieces = (b: CheckerPiece[][], side: 'w' | 'b') =>
    b.flat().filter((p) => p && p.toLowerCase() === side).length;

  const aiTurn = (curr: CheckerPiece[][]) => {
    const all: Array<{ r: number; c: number; m: CheckerMove }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = curr[r][c];
        if (p === 'b' || p === 'B') {
          for (const m of getCheckerMoves(curr, r, c)) all.push({ r, c, m });
        }
      }
    }
    if (all.length === 0) {
      setDone(true);
      onComplete(true, 'Venceste! O adversário ficou sem jogadas.');
      return;
    }
    all.sort((a, b) => (b.m.captureR !== undefined ? 1 : 0) - (a.m.captureR !== undefined ? 1 : 0));
    const pick = all[0];
    const next = curr.map((row) => [...row]);
    let piece = next[pick.r][pick.c];
    if (piece === 'b' && pick.m.toR === 7) piece = 'B';
    next[pick.m.toR][pick.m.toC] = piece;
    next[pick.r][pick.c] = null;
    if (pick.m.captureR !== undefined && pick.m.captureC !== undefined) {
      next[pick.m.captureR][pick.m.captureC] = null;
    }
    setBoard(next);
    if (countPieces(next, 'w') === 0) {
      setDone(true);
      playSfx('hit');
      onComplete(false, 'Ficaste sem peças.');
      return;
    }
    setTurn('w');
  };

  const clickCell = (r: number, c: number) => {
    if (paused || done || turn !== 'w') return;
    const match = moves.find((m) => m.toR === r && m.toC === c);
    if (selected && match) {
      const next = board.map((row) => [...row]);
      let piece = next[selected[0]][selected[1]];
      if (piece === 'w' && r === 0) piece = 'W';
      next[r][c] = piece;
      next[selected[0]][selected[1]] = null;
      if (match.captureR !== undefined && match.captureC !== undefined) {
        next[match.captureR][match.captureC] = null;
        onAddPoints(35);
        playSfx('score');
      } else {
        onAddPoints(5);
        playSfx('tap');
      }
      setBoard(next);
      setSelected(null);
      setMoves([]);
      if (countPieces(next, 'b') === 0) {
        setDone(true);
        playSfx('win');
        onComplete(true, 'Capturaste todas as peças adversárias!');
        return;
      }
      setTurn('b');
      window.setTimeout(() => aiTurn(next), 320);
      return;
    }
    const p = board[r][c];
    if (p === 'w' || p === 'W') {
      setSelected([r, c]);
      setMoves(getCheckerMoves(board, r, c));
    } else {
      setSelected(null);
      setMoves([]);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center">
      <div className="grid w-full grid-cols-8 overflow-hidden rounded-2xl border border-white/15">
        {board.map((row, r) =>
          row.map((p, c) => {
            const dark = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isDest = moves.some((m) => m.toR === r && m.toC === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => clickCell(r, c)}
                aria-label={`Casa ${r + 1},${c + 1}`}
                className={`aspect-square flex items-center justify-center ${
                  isSel ? 'bg-violet-600' : isDest ? 'bg-emerald-700/60' : dark ? 'bg-[#17213f]' : 'bg-[#2a3865]'
                }`}
              >
                {p && (
                  <span className={`h-3/4 w-3/4 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                    p === 'w' || p === 'W'
                      ? 'border-violet-200 bg-violet-500 text-white'
                      : 'border-amber-300 bg-amber-600 text-amber-50'
                  }`}>
                    {(p === 'W' || p === 'B') ? '★' : ''}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
