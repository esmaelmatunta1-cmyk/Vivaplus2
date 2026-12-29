import { useCallback, useEffect, useState } from 'react';
import { Heart, Pause, Play, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import type { DifficultyLevel, GameItem } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatTimer } from '../utils/gameLogic';
import { gameMusic, playSfx } from '../utils/audioEngine';
import { ActionGame } from '../components/games/ActionGame';
import { CarRaceGame } from '../components/games/CarRaceGame';
import { RapidShootGame } from '../components/games/RapidShootGame';
import { FootballGame } from '../components/games/FootballGame';
import { FighterGame } from '../components/games/FighterGame';
import { ZombieGame } from '../components/games/ZombieGame';
import { WarGame } from '../components/games/WarGame';
import { RunnerGame } from '../components/games/RunnerGame';

interface SoloGameScreenProps {
  game: GameItem;
  bestScore: number;
  difficulty: DifficultyLevel;
  soundEnabled: boolean;
  t: TranslationDict;
  onChangeDifficulty: (d: DifficultyLevel) => void;
  onToggleSound: () => void;
  onFinishAndSave: (points: number, durationSeconds: number, difficulty: DifficultyLevel) => void;
}

const CONFETTI_COLORS = ['#a78bfa', '#38bdf8', '#4ade80', '#fde047', '#f472b6', '#fb923c'];

export function SoloGameScreen({
  game,
  bestScore,
  difficulty,
  soundEnabled,
  t,
  onChangeDifficulty,
  onToggleSound,
  onFinishAndSave,
}: SoloGameScreenProps) {
  const [seconds, setSeconds] = useState(0);
  const [points, setPoints] = useState(0);
  const [lives, setLives] = useState(game.defaultLives ?? 3);
  const [maxLives, setMaxLives] = useState(game.defaultLives ?? 3);
  const [paused, setPaused] = useState(false);
  const [statusLabel, setStatusLabel] = useState('Estado');
  const [statusValue, setStatusValue] = useState('Ativo');
  const [runId, setRunId] = useState(1);
  const [outcome, setOutcome] = useState<{ victory: boolean; summary: string; finalPoints: number; finalSeconds: number } | null>(null);

  const gameTitle = (t as unknown as Record<string, string>)[game.nameKey] ?? game.code;

  // Start background music matching game intensity
  useEffect(() => {
    if (paused || outcome || !soundEnabled) {
      gameMusic.stop();
      return;
    }
    const mode =
      game.code === 'corrida' || game.code === 'runner' ? 'race'
        : game.code === 'futebol' ? 'sports'
          : game.code === 'luta' || game.code === 'guerra' ? 'battle'
            : 'action';
    gameMusic.start(mode);
    return () => { gameMusic.stop(); };
  }, [game.code, paused, outcome, soundEnabled, runId]);

  useEffect(() => {
    document.body.dataset.state = outcome ? 'gameover' : paused ? 'paused' : 'playing';
    return () => { delete document.body.dataset.state; };
  }, [paused, outcome]);

  useEffect(() => {
    if (paused || outcome) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [paused, outcome, runId]);

  const addPts = useCallback((d: number) => setPoints((p) => Math.max(0, p + d)), []);
  const handleLives = useCallback((l: number, max: number) => { setLives(l); setMaxLives(max); }, []);
  const setStatus = useCallback((l: string, v: string) => { setStatusLabel(l); setStatusValue(v); }, []);
  const finish = useCallback((victory: boolean, summary: string) => {
    setOutcome((prev) => prev ?? { victory, summary, finalPoints: points, finalSeconds: seconds });
  }, [points, seconds]);

  useEffect(() => {
    if (outcome && points > outcome.finalPoints) {
      setOutcome((prev) => (prev ? { ...prev, finalPoints: points } : null));
    }
  }, [points, outcome]);

  const restart = () => {
    playSfx('tap');
    setSeconds(0);
    setPoints(0);
    setPaused(false);
    setOutcome(null);
    setRunId((id) => id + 1);
  };

  const gameProps = {
    paused: paused || Boolean(outcome),
    difficulty,
    onAddPoints: addPts,
    onLivesChange: handleLives,
    onStatusChange: setStatus,
    onComplete: finish,
  };

  const diffs: { id: DifficultyLevel; label: string }[] = [
    { id: 'easy', label: t.diffEasy },
    { id: 'medium', label: t.diffMedium },
    { id: 'hard', label: t.diffHard },
    { id: 'extreme', label: t.diffExtreme },
  ];

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-violet-300">{game.category} · {t.offlineLabel}</p>
          <h1 className="font-display text-2xl font-extrabold text-white">{gameTitle}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t.soundOn : t.soundOff}
            aria-pressed={soundEnabled}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#16203d] text-white hover:bg-white/10"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-300" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
          </button>
          <button type="button" onClick={restart} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-3 text-xs font-semibold text-white hover:bg-white/10">
            <RotateCcw className="h-3.5 w-3.5" /> {t.playAgain}
          </button>
          <button type="button" onClick={() => setPaused((p) => !p)} disabled={Boolean(outcome)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-3 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50">
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? t.resume : t.pause}
          </button>
          <button
            type="button"
            onClick={() => {
              gameMusic.stop();
              onFinishAndSave(outcome ? outcome.finalPoints : points, outcome ? outcome.finalSeconds : seconds, difficulty);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-bold text-white hover:bg-rose-500"
          >
            <Square className="h-3 w-3 fill-current" /> {t.finish}
          </button>
        </div>
      </div>

      {/* Live difficulty switch bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {diffs.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => { onChangeDifficulty(d.id); restart(); }}
            className={`h-8 rounded-lg px-3 text-xs font-bold transition-colors ${
              difficulty === d.id ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 divide-x divide-white/10 rounded-2xl border border-white/10 bg-[#0f162b] py-3 text-center">
        <div>
          <div className="text-[11px] text-slate-400">{t.time}</div>
          <div data-testid="solo-timer" className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-white tabular-nums">{formatTimer(seconds)}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">{t.points}</div>
          <div data-testid="solo-points" className="mt-0.5 font-mono text-lg sm:text-xl font-bold text-violet-300 tabular-nums">{points}</div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">{t.lives}</div>
          <div className="mt-1 flex items-center justify-center gap-0.5">
            {Array.from({ length: Math.min(maxLives, 5) }).map((_, i) => (
              <Heart key={i} className={`h-4 w-4 ${i < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} />
            ))}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">{statusLabel}</div>
          <div className="mt-0.5 font-mono text-base sm:text-lg font-bold text-blue-300 tabular-nums">{statusValue}</div>
        </div>
      </div>

      <div className="relative rounded-2xl border border-white/10 bg-[#0f162b] p-3.5 sm:p-5">
        <div key={`${runId}-${difficulty}`}>
          {game.code === 'runner' && <RunnerGame {...gameProps} />}
          {game.code === 'acao' && <ActionGame {...gameProps} />}
          {game.code === 'corrida' && <CarRaceGame {...gameProps} />}
          {(game.code === 'tiro' || game.code === 'alvo') && <RapidShootGame {...gameProps} />}
          {game.code === 'futebol' && <FootballGame {...gameProps} />}
          {game.code === 'luta' && <FighterGame {...gameProps} />}
          {game.code === 'zumbi' && <ZombieGame {...gameProps} />}
          {game.code === 'guerra' && <WarGame {...gameProps} />}
        </div>

        {outcome && (
          <div role="dialog" aria-modal="true" className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-2xl bg-[#070b17]/92 p-6">
            {outcome.victory && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {Array.from({ length: 24 }).map((_, i) => (
                  <span
                    key={i}
                    className="absolute top-2 h-3 w-2 rounded-sm animate-bounce"
                    style={{
                      left: `${(i * 4.2) % 96}%`,
                      backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                      animationDelay: `${(i % 6) * 0.12}s`,
                      animationDuration: `${0.7 + (i % 4) * 0.2}s`,
                    }}
                  />
                ))}
              </div>
            )}
            <div className="relative w-full max-w-sm space-y-5 rounded-2xl border border-white/15 bg-[#121a33] p-6 text-center shadow-2xl">
              <h2 className={`font-display text-3xl font-extrabold ${outcome.victory ? 'text-amber-300' : 'text-rose-400'}`}>
                {outcome.victory ? 'VITÓRIA!' : t.tryAgain}
              </h2>
              <p className="text-sm text-slate-200">{outcome.summary}</p>
              <div className="grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-[#0b1124] py-3">
                <div><div className="text-[11px] text-slate-400">{t.time}</div><div className="font-mono font-bold text-white tabular-nums">{formatTimer(outcome.finalSeconds)}</div></div>
                <div><div className="text-[11px] text-slate-400">{t.points}</div><div className="font-mono font-bold text-violet-300 tabular-nums">{outcome.finalPoints}</div></div>
                <div><div className="text-[11px] text-slate-400">{t.best}</div><div className="font-mono font-bold text-emerald-300 tabular-nums">{Math.max(bestScore, outcome.finalPoints)}</div></div>
              </div>
              <div className="space-y-2">
                <button type="button" data-start="true" onClick={restart} className="h-12 w-full rounded-xl bg-violet-600 text-sm font-bold text-white hover:bg-violet-500">
                  {outcome.victory ? t.playAgain : t.tryAgain}
                </button>
                <button
                  type="button"
                  onClick={() => onFinishAndSave(outcome.finalPoints, outcome.finalSeconds, difficulty)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#1a2649] text-sm font-semibold text-white hover:bg-white/10"
                >
                  {t.saveAndExit}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
