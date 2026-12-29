import { useEffect, useState } from 'react';
import { createInitialMiniChess, getMiniChessMoves, type ChessPiece } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const GLYPHS: Record<Exclude<ChessPiece, null>, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bN: '♞', bP: '♟',
};

const VAL: Record<string, number> = { P: 10, N: 30, R: 45, Q: 80, K: 500 };

export function SimpleChessGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [board, setBoard] = useState<ChessPiece[][]>(() => createInitialMiniChess());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [validMoves, setValidMoves] = useState<Array<[number, number]>>([]);
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [done, setDone] = useState(false);

  useEffect(() => { onStatusChange('Vez', turn === 'w' ? 'Brancas' : 'IA'); }, [turn, onStatusChange]);

  const applyAiMove = (current: ChessPiece[][]) => {
    const candidates: Array<{ fr: number; fc: number; tr: number; tc: number; score: number }> = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const p = current[r][c];
        if (!p || p[0] !== 'b') continue;
        for (const [tr, tc] of getMiniChessMoves(current, r, c)) {
          const cap = current[tr][tc];
          candidates.push({ fr: r, fc: c, tr, tc, score: (cap ? VAL[cap[1]] : 0) + Math.random() * 6 });
        }
      }
    }
    if (candidates.length === 0) {
      setDone(true);
      onComplete(true, 'Vitória! O adversário ficou sem jogadas.');
      return;
    }
    candidates.sort((a, b) => b.score - a.score);
    const best = candidates[0];
    const next = current.map((row) => [...row]);
    const captured = next[best.tr][best.tc];
    let moved = next[best.fr][best.fc];
    if (moved === 'bP' && best.tr === 5) moved = 'bQ';
    next[best.tr][best.tc] = moved;
    next[best.fr][best.fc] = null;
    setBoard(next);
    if (captured === 'wK') {
      setDone(true);
      playSfx('hit');
      onComplete(false, 'O teu Rei foi capturado.');
      return;
    }
    setTurn('w');
  };

  const handleCell = (r: number, c: number) => {
    if (paused || done || turn !== 'w') return;
    const isTarget = validMoves.some(([mr, mc]) => mr === r && mc === c);
    if (selected && isTarget) {
      const next = board.map((row) => [...row]);
      const captured = next[r][c];
      let moved = next[selected[0]][selected[1]];
      if (moved === 'wP' && r === 0) moved = 'wQ';
      next[r][c] = moved;
      next[selected[0]][selected[1]] = null;
      setBoard(next);
      setSelected(null);
      setValidMoves([]);
      playSfx(captured ? 'score' : 'tap');
      if (captured) onAddPoints(VAL[captured[1]] || 10);
      if (captured === 'bK') {
        setDone(true);
        playSfx('win');
        onComplete(true, 'Xeque-mate! Capturaste o Rei adversário.');
        return;
      }
      setTurn('b');
      window.setTimeout(() => applyAiMove(next), 320);
      return;
    }
    const piece = board[r][c];
    if (piece && piece[0] === 'w') {
      setSelected([r, c]);
      setValidMoves(getMiniChessMoves(board, r, c));
    } else {
      setSelected(null);
      setValidMoves([]);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center">
      <div className="grid w-full grid-cols-6 overflow-hidden rounded-2xl border border-white/15">
        {board.map((row, r) =>
          row.map((piece, c) => {
            const dark = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isMove = validMoves.some(([mr, mc]) => mr === r && mc === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCell(r, c)}
                aria-label={`Casa ${r + 1},${c + 1}`}
                className={`relative aspect-square flex items-center justify-center text-3xl sm:text-4xl transition-colors ${
                  isSel ? 'bg-violet-600' : dark ? 'bg-[#1a2444]' : 'bg-[#2c3b6b]'
                }`}
              >
                {isMove && !piece && <span className="h-3 w-3 rounded-full bg-violet-300/75" />}
                {isMove && piece && <span className="absolute inset-1 rounded-lg border-2 border-amber-300" />}
                {piece && <span className={piece[0] === 'w' ? 'text-white drop-shadow' : 'text-[#0b0e1c]'}>{GLYPHS[piece]}</span>}
              </button>
            );
          })
        )}
      </div>
      <p className="mt-3 text-xs text-slate-400">Captura o Rei adversário (♔/♚) para vencer.</p>
    </div>
  );
}
