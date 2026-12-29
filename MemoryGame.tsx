import { useEffect, useState } from 'react';
import { Gem, Globe, Music, Rocket, Shield, Star, Trophy, Zap } from 'lucide-react';
import { calculateMemoryMatchPoints, createMemoryDeck, type MemoryCard, type MemorySymbol } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const SYMBOLS: Record<MemorySymbol, { icon: typeof Rocket; color: string }> = {
  foguete: { icon: Rocket, color: 'text-violet-200' },
  raio: { icon: Zap, color: 'text-amber-300' },
  estrela: { icon: Star, color: 'text-yellow-200' },
  diamante: { icon: Gem, color: 'text-sky-200' },
  musica: { icon: Music, color: 'text-pink-200' },
  trofeu: { icon: Trophy, color: 'text-emerald-200' },
  planeta: { icon: Globe, color: 'text-blue-200' },
  escudo: { icon: Shield, color: 'text-indigo-200' },
};

export function MemoryGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [deck, setDeck] = useState<MemoryCard[]>(() => createMemoryDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [matched, setMatched] = useState(0);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => { onStatusChange('Pares', `${matched}/8`); }, [matched, onStatusChange]);

  const flip = (idx: number) => {
    if (paused || locked || deck[idx].flipped || deck[idx].matched) return;
    playSfx('tap');
    const next = deck.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const sel = [...selected, idx];
    setDeck(next);
    setSelected(sel);

    if (sel.length === 2) {
      const [a, b] = sel;
      setMoves((m) => m + 1);
      if (next[a].symbol === next[b].symbol) {
        onAddPoints(calculateMemoryMatchPoints(streak));
        setStreak((s) => s + 1);
        const nm = matched + 1;
        setMatched(nm);
        playSfx('match');
        setDeck((p) => p.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
        setSelected([]);
        if (nm === 8) {
          playSfx('win');
          window.setTimeout(() => onComplete(true, `8/8 pares em ${moves + 1} jogadas!`), 300);
        }
      } else {
        setStreak(0);
        setLocked(true);
        window.setTimeout(() => {
          setDeck((p) => p.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setSelected([]);
          setLocked(false);
        }, 580);
      }
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center">
      <div className="grid w-full grid-cols-4 gap-2.5 sm:gap-3" role="grid">
        {deck.map((card, idx) => {
          const open = card.flipped || card.matched;
          const Icon = SYMBOLS[card.symbol].icon;
          return (
            <button
              key={card.id}
              type="button"
              disabled={open || paused}
              onClick={() => flip(idx)}
              aria-label={open ? card.symbol : `Carta ${idx + 1}`}
              className={`aspect-square rounded-2xl border flex items-center justify-center transition-transform active:scale-95 ${
                card.matched
                  ? 'border-emerald-400/50 bg-emerald-600/20'
                  : open
                    ? 'border-violet-400 bg-gradient-to-br from-violet-600 to-blue-600'
                    : 'border-white/15 bg-[#16203d] hover:border-violet-400/60'
              }`}
            >
              {open ? <Icon className={`h-7 w-7 ${SYMBOLS[card.symbol].color}`} /> : <span className="font-display text-xl text-slate-400">?</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-slate-400 tabular-nums">Jogadas: {moves}</p>
    </div>
  );
}
