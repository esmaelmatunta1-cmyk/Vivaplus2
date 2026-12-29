import { useEffect, useState } from 'react';
import { calculateGuessScore, evaluateNumberGuess } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

export function NumberGuessGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [secret] = useState(() => Math.floor(Math.random() * 100) + 1);
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [hint, setHint] = useState('Escolhe um número entre 1 e 100.');
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => { onStatusChange('Tentativas', String(attempts)); }, [attempts, onStatusChange]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paused) return;
    const val = Number(input);
    if (!Number.isInteger(val) || val < 1 || val > 100) {
      setHint('Escreve um número inteiro de 1 a 100.');
      return;
    }
    const na = attempts + 1;
    setAttempts(na);
    setHistory((h) => [val, ...h].slice(0, 8));
    setInput('');

    const res = evaluateNumberGuess(val, secret);
    if (res === 'exact') {
      const pts = calculateGuessScore(na);
      onAddPoints(pts);
      playSfx('win');
      onComplete(true, `Acertaste o número ${secret} em ${na} tentativas!`);
    } else if (res === 'low') {
      playSfx('tap');
      setHint(`O número secreto é MAIOR que ${val}.`);
    } else {
      playSfx('tap');
      setHint(`O número secreto é MENOR que ${val}.`);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center space-y-5">
      <div className="w-full rounded-2xl border border-white/15 bg-[#0b1124] p-6 text-center">
        <div className="font-display text-5xl font-extrabold text-violet-300">?</div>
        <p className="mt-3 text-sm font-medium text-slate-200">{hint}</p>
      </div>
      <form onSubmit={submit} className="flex w-full gap-2.5">
        <input type="number" min={1} max={100} value={input} onChange={(e) => setInput(e.target.value)} placeholder="1 - 100" className="h-12 flex-1 rounded-xl border border-white/15 bg-[#070b17] px-4 text-center font-mono text-lg text-white focus:border-violet-500 focus:outline-none" />
        <button type="submit" disabled={paused} className="h-12 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500">Testar</button>
      </form>
      {history.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-400 tabular-nums">
          {history.map((n, i) => <span key={`${n}-${i}`} className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1">{n}</span>)}
        </div>
      )}
    </div>
  );
}
