import { useEffect, useState } from 'react';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

interface Target { id: number; x: number; y: number; size: number; bonus: boolean; }

export function TargetShootGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [targets, setTargets] = useState<Target[]>(() => [
    { id: 1, x: 25, y: 35, size: 54, bonus: false },
    { id: 2, x: 70, y: 55, size: 46, bonus: true },
  ]);
  const [hits, setHits] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => { onStatusChange('Resta', `${timeLeft}s`); }, [timeLeft, onStatusChange]);

  useEffect(() => {
    if (paused) return;
    const tId = window.setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          window.clearInterval(tId);
          onComplete(hits >= 10, `Acertaste em ${hits} alvos em 30 segundos!`);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(tId);
  }, [paused, hits, onComplete]);

  useEffect(() => {
    if (paused) return;
    const sId = window.setInterval(() => {
      setTargets((prev) => {
        const next = prev.slice(-2);
        next.push({
          id: Date.now() + Math.random(),
          x: 14 + Math.random() * 72,
          y: 16 + Math.random() * 68,
          size: Math.random() < 0.3 ? 42 : 54,
          bonus: Math.random() < 0.28,
        });
        return next;
      });
    }, 950);
    return () => window.clearInterval(sId);
  }, [paused]);

  const hit = (target: Target) => {
    if (paused) return;
    playSfx('score');
    onAddPoints(target.bonus ? 30 : 15);
    setHits((h) => h + 1);
    setTargets((prev) => prev.filter((t) => t.id !== target.id));
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-3">
      <div className="relative h-80 w-full overflow-hidden rounded-2xl border border-white/15 bg-[#060a18]">
        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => hit(t)}
            aria-label="Alvo"
            style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.size}px`, height: `${t.size}px`, transform: 'translate(-50%, -50%)' }}
            className={`absolute rounded-full border-4 transition-transform active:scale-90 ${
              t.bonus ? 'border-amber-300 bg-amber-500/30' : 'border-rose-400 bg-violet-600/40'
            }`}
          >
            <span className="block h-3 w-3 mx-auto rounded-full bg-white" />
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-slate-400 tabular-nums">Acertos: {hits} · Dourado = +30 pts</p>
    </div>
  );
}
