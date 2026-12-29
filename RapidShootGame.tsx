import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { spawn: 1.05, life: 2.8, lives: 4, mult: 1, goal: 22, bombChance: 0.14 },
  medium: { spawn: 0.78, life: 2.1, lives: 3, mult: 1.5, goal: 32, bombChance: 0.22 },
  hard: { spawn: 0.56, life: 1.55, lives: 3, mult: 2.2, goal: 42, bombChance: 0.28 },
  extreme: { spawn: 0.4, life: 1.15, lives: 2, mult: 3.2, goal: 55, bombChance: 0.34 },
};

interface Target { x: number; y: number; vx: number; vy: number; r: number; ttl: number; maxTtl: number; kind: 'normal' | 'gold' | 'bomb'; }
interface Ring { x: number; y: number; r: number; life: number; color: string; }

export function RapidShootGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const ammoRef = useRef(10);
  const [ammoUi, setAmmoUi] = useState(10);

  const reload = () => {
    ammoRef.current = 10;
    setAmmoUi(10);
    playSfx('reload');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;

    let rafId = 0;
    let last = performance.now();
    let over = false;
    let lives = cfg.lives;
    let hits = 0;
    let combo = 0;
    let spawnT = 0.4;
    let shake = 0;
    const targets: Target[] = [];
    const rings: Ring[] = [];

    onLivesChange?.(lives, cfg.lives);
    onStatusChange('Acertos', `0/${cfg.goal}`);

    const shootAt = (px: number, py: number) => {
      if (pausedRef.current || over) return;
      if (ammoRef.current <= 0) { playSfx('tap'); return; }
      ammoRef.current -= 1;
      setAmmoUi(ammoRef.current);
      playSfx('shoot');
      rings.push({ x: px, y: py, r: 8, life: 0.25, color: '#fde047' });

      let hitAny = false;
      for (let i = targets.length - 1; i >= 0; i--) {
        const t = targets[i];
        if (Math.hypot(px - t.x, py - t.y) <= t.r + 8) {
          hitAny = true;
          targets.splice(i, 1);
          if (t.kind === 'bomb') {
            lives -= 1;
            combo = 0;
            shake = 14;
            playSfx('explosion');
            rings.push({ x: t.x, y: t.y, r: 24, life: 0.45, color: '#fb7185' });
            onLivesChange?.(lives, cfg.lives);
            if (lives <= 0) {
              over = true;
              playSfx('gameover');
              onComplete(false, `Acertaste numa bomba! ${hits} alvos abatidos. Tenta de novo!`);
            }
          } else {
            hits += 1;
            combo += 1;
            playSfx(t.kind === 'gold' ? 'score' : 'match');
            rings.push({ x: t.x, y: t.y, r: 16, life: 0.35, color: t.kind === 'gold' ? '#fde047' : '#38bdf8' });
            onAddPoints(Math.round((t.kind === 'gold' ? 45 : 20) * cfg.mult * (1 + Math.min(combo, 5) * 0.2)));
            onStatusChange('Acertos', `${hits}/${cfg.goal}`);
            if (hits >= cfg.goal) {
              over = true;
              playSfx('win');
              onComplete(true, `Mira de elite! ${hits} alvos destruídos!`);
            }
          }
          break;
        }
      }
      if (!hitAny) combo = 0;
    };

    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      shootAt(((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H);
    };
    const onKey = (e: KeyboardEvent) => { if (e.code === 'KeyR') reload(); };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && !over) {
        shake = Math.max(0, shake - dt * 30);
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = cfg.spawn * (0.7 + Math.random() * 0.5);
          const roll = Math.random();
          const kind: Target['kind'] = roll < cfg.bombChance ? 'bomb' : roll < cfg.bombChance + 0.18 ? 'gold' : 'normal';
          targets.push({
            x: 50 + Math.random() * (W - 100),
            y: 50 + Math.random() * (H - 100),
            vx: (Math.random() - 0.5) * (difficulty === 'extreme' ? 230 : difficulty === 'hard' ? 165 : 100),
            vy: (Math.random() - 0.5) * (difficulty === 'extreme' ? 160 : 90),
            r: kind === 'gold' ? 20 : kind === 'bomb' ? 22 : 25,
            ttl: cfg.life,
            maxTtl: cfg.life,
            kind,
          });
        }
        for (let i = targets.length - 1; i >= 0; i--) {
          const t = targets[i];
          t.x += t.vx * dt; t.y += t.vy * dt; t.ttl -= dt;
          if (t.x < t.r + 12 || t.x > W - t.r - 12) t.vx *= -1;
          if (t.y < t.r + 12 || t.y > H - t.r - 12) t.vy *= -1;
          if (t.ttl <= 0) {
            if (t.kind !== 'bomb') {
              lives -= 1; combo = 0; shake = 8; playSfx('hit');
              onLivesChange?.(lives, cfg.lives);
              if (lives <= 0) {
                over = true; playSfx('gameover');
                onComplete(false, `Escaparam demasiados alvos! ${hits} acertos. Tenta de novo!`);
              }
            }
            targets.splice(i, 1);
          }
        }
        for (let i = rings.length - 1; i >= 0; i--) {
          rings[i].life -= dt; rings[i].r += 80 * dt;
          if (rings[i].life <= 0) rings.splice(i, 1);
        }
      }

      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.fillStyle = '#0d081e'; ctx.fillRect(0, 0, W, H);
      for (const t of targets) {
        const pct = Math.max(0, t.ttl / t.maxTtl);
        if (t.kind === 'bomb') {
          ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#ef4444'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✕', t.x, t.y + 6);
        } else {
          ctx.fillStyle = t.kind === 'gold' ? '#f59e0b' : '#e11d48';
          ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.62, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = t.kind === 'gold' ? '#f59e0b' : '#e11d48';
          ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = t.kind === 'bomb' ? '#ef4444' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 5, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); ctx.stroke();
      }
      for (const r of rings) {
        ctx.globalAlpha = Math.max(0, r.life * 3);
        ctx.strokeStyle = r.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (combo >= 2) {
        ctx.fillStyle = '#fde047'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'left';
        ctx.fillText(`COMBO x${combo}`, 14, 28);
      }
      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => { window.cancelAnimationFrame(rafId); canvas.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, [cfg, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#0d081e]">
        <canvas ref={canvasRef} width={680} height={380} className="block h-auto w-full cursor-crosshair touch-none" />
      </div>
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#0b1124] px-4 py-2.5">
        <div className="font-mono text-sm font-bold text-white tabular-nums">
          Munição: <span className={ammoUi === 0 ? 'text-rose-400' : 'text-amber-300'}>{ammoUi}/10</span>
        </div>
        <button type="button" onClick={reload} className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-violet-600 px-4 text-xs font-bold text-white hover:bg-violet-500">
          <RotateCcw className="h-3.5 w-3.5" /> Recarregar (R)
        </button>
      </div>
      <p className="text-center text-xs text-slate-400">Dispara rápido nos alvos vermelhos/dourados · Evita as bombas vermelhas!</p>
    </div>
  );
}
