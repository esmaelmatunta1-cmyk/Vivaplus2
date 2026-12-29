import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { LanguageCode } from '../types';
import { getLanguageOption } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { LANGUAGE_LESSONS } from '../data/seedData';
import { speakText } from '../utils/audioEngine';

interface Props {
  t: TranslationDict;
  onBack: () => void;
}

const TARGETS: LanguageCode[] = ['en', 'fr', 'es', 'de', 'it', 'zh', 'ja', 'ar', 'ln', 'kg', 'umb'];

export function LearnLanguagesScreen({ t, onBack }: Props) {
  const [target, setTarget] = useState<LanguageCode>('en');
  const [mode, setMode] = useState<'cards' | 'quiz'>('cards');
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const targetOpt = getLanguageOption(target);
  const getWord = (lesson: (typeof LANGUAGE_LESSONS)[number]) =>
    lesson.translations[target as keyof typeof lesson.translations] ?? lesson.translations.en ?? lesson.concept;

  const currentCard = LANGUAGE_LESSONS[quizIndex % LANGUAGE_LESSONS.length];
  const options = useMemo(() => {
    const correct = getWord(currentCard);
    const others = LANGUAGE_LESSONS
      .filter((l) => l.id !== currentCard.id)
      .map((l) => getWord(l))
      .slice(0, 3);
    const combined = [correct, ...others];
    return combined.sort((a, b) => a.localeCompare(b));
  }, [currentCard, target]);

  const handlePick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    if (opt === getWord(currentCard)) setScore((s) => s + 10);
  };

  const nextQuestion = () => {
    setPicked(null);
    setQuizIndex((i) => i + 1);
  };

  const resetQuiz = () => {
    setPicked(null);
    setQuizIndex(0);
    setScore(0);
  };

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnLearn}</h1>
            <p className="text-sm text-slate-300">Cartões de vocabulário e teste rápido ({t.offlineLabel}).</p>
          </div>
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-[#0f162b] p-1">
          <button type="button" onClick={() => setMode('cards')} className={`h-9 rounded-lg px-3.5 text-xs font-semibold ${mode === 'cards' ? 'bg-violet-600 text-white' : 'text-slate-300'}`}>Cartões</button>
          <button type="button" onClick={() => { setMode('quiz'); resetQuiz(); }} className={`h-9 rounded-lg px-3.5 text-xs font-semibold ${mode === 'quiz' ? 'bg-violet-600 text-white' : 'text-slate-300'}`}>Quiz</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TARGETS.map((code) => {
          const opt = getLanguageOption(code);
          const active = code === target;
          return (
            <button
              key={code}
              type="button"
              onClick={() => { setTarget(code); resetQuiz(); }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${active ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-200 hover:bg-[#16203d]'}`}
            >
              <span>{opt.flag}</span> {opt.nativeName}
            </button>
          );
        })}
      </div>

      {mode === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LANGUAGE_LESSONS.map((card) => {
            const word = getWord(card);
            return (
              <div key={card.id} className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5">
                <div>
                  <div className="text-xs text-slate-400">{card.concept}</div>
                  <div className="mt-1 font-display text-2xl font-bold text-white">{word}</div>
                  <div className="mt-0.5 text-xs text-violet-300">{targetOpt.flag} {targetOpt.nativeName}</div>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(word, targetOpt.speechCode)}
                  aria-label={`Ouvir ${word}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white hover:bg-violet-500"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0f162b] p-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-300">Pergunta <strong className="font-mono text-white tabular-nums">{quizIndex + 1}</strong></span>
            <span className="font-mono font-bold text-violet-300 tabular-nums">{t.points}: {score}</span>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#070b17] p-6 text-center">
            <div className="text-xs text-slate-400">Como se diz em {targetOpt.nativeName}?</div>
            <div className="mt-2 font-display text-3xl font-extrabold text-white">{currentCard.concept}</div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {options.map((opt) => {
              const correct = getWord(currentCard);
              const isPicked = picked === opt;
              const isRight = opt === correct;
              let cls = 'border-white/15 bg-[#16203d] text-white hover:border-violet-400';
              if (picked) {
                if (isRight) cls = 'border-emerald-500 bg-emerald-600/25 text-emerald-200';
                else if (isPicked) cls = 'border-rose-500 bg-rose-600/25 text-rose-200';
                else cls = 'border-white/10 bg-[#0b1124] text-slate-400';
              }
              return (
                <button key={opt} type="button" onClick={() => handlePick(opt)} className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 text-sm font-semibold ${cls}`}>
                  <span>{opt}</span>
                  {picked && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  {picked && isPicked && !isRight && <XCircle className="h-4 w-4 text-rose-400" />}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between pt-2">
            <button type="button" onClick={resetQuiz} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-semibold text-white">
              <RotateCcw className="h-3.5 w-3.5" /> {t.restart}
            </button>
            <button type="button" disabled={!picked} onClick={nextQuestion} className="h-10 rounded-xl bg-violet-600 px-5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-40">
              Próxima
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
