import { useEffect, useState } from 'react';
import { scrambleWord } from '../../utils/gameLogic';
import { playSfx } from '../../utils/audioEngine';

interface GameProps {
  paused: boolean;
  onAddPoints: (delta: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const WORDS = [
  { word: 'PLANETA', hint: 'Corpo celeste que orbita uma estrela' },
  { word: 'ESCOLA', hint: 'Lugar onde aprendemos' },
  { word: 'MUSICA', hint: 'Arte dos sons e ritmos' },
  { word: 'FUTEBOL', hint: 'Desporto rei com bola e baliza' },
  { word: 'OCEANO', hint: 'Grande massa de água salgada' },
  { word: 'LUANDA', hint: 'Capital de Angola' },
  { word: 'ESTRELA', hint: 'Brilha no céu noturno' },
  { word: 'AMIZADE', hint: 'Ligação especial entre pessoas' },
];

export function WordScrambleGame({ paused, onAddPoints, onStatusChange, onComplete }: GameProps) {
  const [index, setIndex] = useState(0);
  const [scrambled, setScrambled] = useState(() => scrambleWord(WORDS[0].word));
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState('');
  const [solvedCount, setSolvedCount] = useState(0);

  useEffect(() => { onStatusChange('Palavra', `${Math.min(index + 1, WORDS.length)}/${WORDS.length}`); }, [index, onStatusChange]);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (paused) return;
    const current = WORDS[index];
    if (guess.trim().toUpperCase() === current.word) {
      playSfx('score');
      onAddPoints(30);
      const ns = solvedCount + 1;
      setSolvedCount(ns);
      setGuess('');
      setFeedback('Correto! +30 pts');
      if (index + 1 >= WORDS.length) {
        playSfx('win');
        onComplete(true, `Acertaste ${ns} de ${WORDS.length} palavras!`);
      } else {
        const ni = index + 1;
        setIndex(ni);
        setScrambled(scrambleWord(WORDS[ni].word));
      }
    } else {
      playSfx('hit');
      setFeedback('Tenta novamente!');
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center space-y-5">
      <div className="w-full rounded-2xl border border-white/15 bg-[#0b1124] p-6 text-center">
        <p className="text-xs text-slate-400">Dica: {WORDS[index].hint}</p>
        <div className="mt-3 font-display text-3xl font-extrabold tracking-[0.22em] text-violet-300">{scrambled}</div>
      </div>
      <form onSubmit={check} className="flex w-full gap-2.5">
        <input type="text" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Escreve a palavra..." className="h-12 flex-1 rounded-xl border border-white/15 bg-[#070b17] px-4 text-sm uppercase text-white focus:border-violet-500 focus:outline-none" />
        <button type="submit" disabled={paused} className="h-12 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500">Validar</button>
      </form>
      {feedback && <p className="text-sm font-medium text-violet-200">{feedback}</p>}
    </div>
  );
}
