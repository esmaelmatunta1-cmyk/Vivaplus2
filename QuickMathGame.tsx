import { useEffect, useState } from 'react';
import { createMathQuestion, type MathQuestion } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const TOTAL = 12;

export function QuickMathGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [q, setQ] = useState<MathQuestion>(() => createMathQuestion(0));
  const [fb, setFb] = useState<'none' | 'ok' | 'err'>('none');

  useEffect(() => { onStatusChange('Ronda', `${Math.min(round, TOTAL)}/${TOTAL}`); }, [round, onStatusChange]);

  const answer = (val: number) => {
    if (paused || fb !== 'none') return;
    const ok = val === q.answer;
    if (ok) {
      onAddPoints(15 + streak * 5);
      setStreak((s) => s + 1);
      setCorrect((c) => c + 1);
      playSfx('score');
      setFb('ok');
    } else {
      setStreak(0);
      playSfx('hit');
      setFb('err');
    }
    const nextCorrect = ok ? correct + 1 : correct;
    window.setTimeout(() => {
      if (round >= TOTAL) {
        playSfx('win');
        onComplete(nextCorrect >= 6, `Acertaste ${nextCorrect}/${TOTAL} contas!`);
      } else {
        const nr = round + 1;
        setRound(nr);
        setQ(createMathQuestion(nr));
        setFb('none');
      }
    }, 280);
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center">
      <div className={`w-full rounded-2xl border px-6 py-10 text-center ${
        fb === 'ok' ? 'border-emerald-400/60 bg-emerald-950/30' : fb === 'err' ? 'border-rose-400/60 bg-rose-950/30' : 'border-white/15 bg-[#0b1124]'
      }`}>
        <div className="font-display text-4xl font-extrabold text-white tabular-nums">{q.prompt}</div>
      </div>
      <div className="mt-4 grid w-full grid-cols-2 gap-3">
        {q.options.map((opt) => (
          <button key={opt} type="button" disabled={paused || fb !== 'none'} onClick={() => answer(opt)} className="h-14 rounded-xl border border-white/15 bg-[#16203d] font-display text-2xl font-bold text-white tabular-nums hover:bg-violet-600/35">
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
