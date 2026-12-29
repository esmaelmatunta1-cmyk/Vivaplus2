import { useEffect, useState } from 'react';
import { calculateHandValue, createCardDeck, type PlayingCard } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

export function CardGame21({ paused, onAddPoints, onStatusChange }: GameProps) {
  const [deck, setDeck] = useState<PlayingCard[]>(() => createCardDeck());
  const [player, setPlayer] = useState<PlayingCard[]>(() => []);
  const [dealer, setDealer] = useState<PlayingCard[]>(() => []);
  const [round, setRound] = useState(0);
  const [status, setStatus] = useState('Prime Nova Ronda para jogar.');
  const [active, setActive] = useState(false);

  const pVal = calculateHandValue(player);
  const dVal = calculateHandValue(dealer);

  useEffect(() => { onStatusChange('Ronda', String(round)); }, [round, onStatusChange]);

  const startRound = () => {
    const fresh = deck.length < 12 ? createCardDeck() : [...deck];
    const p = [fresh.pop()!, fresh.pop()!];
    const d = [fresh.pop()!, fresh.pop()!];
    setDeck(fresh);
    setPlayer(p);
    setDealer(d);
    setRound((r) => r + 1);
    setActive(true);
    setStatus('Pede carta ou fica com a tua mão.');
  };

  const hit = () => {
    if (!active || paused) return;
    playSfx('tap');
    const fresh = [...deck];
    const next = [...player, fresh.pop()!];
    setDeck(fresh);
    setPlayer(next);
    if (calculateHandValue(next) > 21) {
      setActive(false);
      playSfx('hit');
      setStatus('Ultrapassaste 21! A banca ganhou esta ronda.');
    }
  };

  const stand = () => {
    if (!active || paused) return;
    const fresh = [...deck];
    const dHand = [...dealer];
    while (calculateHandValue(dHand) < 17 && fresh.length > 0) {
      dHand.push(fresh.pop()!);
    }
    setDeck(fresh);
    setDealer(dHand);
    setActive(false);
    const dv = calculateHandValue(dHand);
    if (dv > 21 || pVal > dv) {
      onAddPoints(40);
      playSfx('win');
      setStatus(`Venceste! (${pVal} contra ${dv}) +40 pts`);
    } else if (pVal === dv) {
      onAddPoints(15);
      playSfx('score');
      setStatus(`Empate! (${pVal} contra ${dv}) +15 pts`);
    } else {
      playSfx('hit');
      setStatus(`A banca venceu (${dv} contra ${pVal}).`);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center space-y-5">
      <div className="w-full rounded-2xl border border-white/10 bg-[#0b1124] p-4">
        <div className="mb-2 text-xs text-slate-400">Banca: {active ? '?' : dVal}</div>
        <div className="flex flex-wrap gap-2">
          {dealer.map((c, i) => (
            <div key={i} className="flex h-16 w-12 items-center justify-center rounded-xl border border-white/15 bg-[#16203d] font-bold text-white">
              {active && i === 1 ? '?' : `${c.rank}${c.suit}`}
            </div>
          ))}
        </div>
      </div>

      <div className="w-full rounded-2xl border border-violet-400/30 bg-[#0b1124] p-4">
        <div className="mb-2 text-xs text-violet-300">A tua mão: {pVal}</div>
        <div className="flex flex-wrap gap-2">
          {player.map((c, i) => (
            <div key={i} className={`flex h-16 w-12 items-center justify-center rounded-xl border border-white/20 bg-white font-bold ${c.suit === '♥' || c.suit === '♦' ? 'text-rose-600' : 'text-slate-900'}`}>
              {c.rank}{c.suit}
            </div>
          ))}
        </div>
      </div>

      <p className="text-center text-sm font-medium text-slate-200">{status}</p>

      <div className="flex w-full gap-3">
        {active ? (
          <>
            <button type="button" onClick={hit} className="h-12 flex-1 rounded-xl bg-violet-600 text-sm font-semibold text-white hover:bg-violet-500">Pedir carta</button>
            <button type="button" onClick={stand} className="h-12 flex-1 rounded-xl bg-blue-600 text-sm font-semibold text-white hover:bg-blue-500">Ficar</button>
          </>
        ) : (
          <button type="button" onClick={startRound} className="h-12 w-full rounded-xl bg-violet-600 text-sm font-semibold text-white hover:bg-violet-500">Nova Ronda</button>
        )}
      </div>
    </div>
  );
}
