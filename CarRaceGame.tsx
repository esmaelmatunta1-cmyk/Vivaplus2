import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { baseSpd: 300, spawn: 1.05, lives: 4, mult: 1, goalDist: 1600 },
  medium: { baseSpd: 400, spawn: 0.78, lives: 3, mult: 1.5, goalDist: 2400 },
  hard: { baseSpd: 510, spawn: 0.56, lives: 3, mult: 2.2, goalDist: 3200 },
  extreme: { baseSpd: 620, spawn: 0.42, lives: 2, mult: 3.2, goalDist: 4200 },
};

interface RoadObj { lane: number; y: number; kind: 'car' | 'truck' | 'star' | 'fuel'; color: string; }

export function CarRaceGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const laneRef = useRef(1);
  const turboRef = useRef(false);

  const moveLane = (delta: number) => {
    laneRef.current = Math.max(0, Math.min(2, laneRef.current + delta));
    playSfx('tap');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const roadW = 330;
    const roadX = (W - roadW) / 2;
    const laneW = roadW / 3;

    let rafId = 0;
    let last = performance.now();
    let over = false;
    let lives = cfg.lives;
    let invuln = 0;
    let dist = 0;
    let stripe = 0;
    let curve = 0;
    let nitro = 100;
    let spawnT = 0.45;
    let shake = 0;
    let playerX = roadX + laneW * 1.5;

    const objs: RoadObj[] = [
      { lane: 0, y: 120, kind: 'car', color: '#ef4444' },
      { lane: 2, y: 40, kind: 'star', color: '#fde047' },
    ];

    onLivesChange?.(lives, cfg.lives);
    onStatusChange('Vel.', `${Math.round(cfg.baseSpd / 2)} km/h`);

    const kd = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { moveLane(-1); e.preventDefault(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { moveLane(1); e.preventDefault(); }
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { turboRef.current = true; e.preventDefault(); }
    };
    const ku = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') turboRef.current = false;
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current && !over) {
        const boosting = turboRef.current && nitro > 2;
        if (boosting) {
          if (Math.random() < 0.08) playSfx('turbo');
          nitro = Math.max(0, nitro - dt * 42);
        } else {
          nitro = Math.min(100, nitro + dt * 10);
        }

        const speed = (cfg.baseSpd + (dist / cfg.goalDist) * 180) * (boosting ? 1.55 : 1);
        dist += (speed * dt) / 6;
        stripe = (stripe + speed * dt) % 60;
        curve = Math.sin(now / 1500) * (difficulty === 'extreme' ? 42 : difficulty === 'hard' ? 28 : 16);
        invuln = Math.max(0, invuln - dt);
        shake = Math.max(0, shake - dt * 26);

        const targetX = roadX + curve * 0.4 + laneW * (laneRef.current + 0.5);
        playerX += (targetX - playerX) * Math.min(1, dt * 16);

        onStatusChange('Vel.', `${Math.round(speed / 2.2)} km/h`);

        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = cfg.spawn * (0.75 + Math.random() * 0.45);
          const lane = Math.floor(Math.random() * 3);
          const roll = Math.random();
          if (roll < 0.22) objs.push({ lane, y: -60, kind: 'star', color: '#fde047' });
          else if (roll < 0.34) objs.push({ lane, y: -60, kind: 'fuel', color: '#38bdf8' });
          else if (roll < 0.52) objs.push({ lane, y: -90, kind: 'truck', color: '#f97316' });
          else objs.push({ lane, y: -70, kind: 'car', color: ['#ef4444', '#ec4899', '#a855f7'][Math.floor(Math.random() * 3)] });
        }

        const playerY = H - 86;
        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          o.y += speed * (o.kind === 'truck' ? 0.85 : 1) * dt;
          const ox = roadX + curve * 0.4 + laneW * (o.lane + 0.5);
          const oh = o.kind === 'truck' ? 76 : o.kind === 'car' ? 54 : 30;
          if (Math.abs(ox - playerX) < 34 && Math.abs(o.y - playerY) < (oh / 2 + 26)) {
            if (o.kind === 'star') {
              playSfx('score');
              onAddPoints(Math.round(35 * cfg.mult));
              objs.splice(i, 1); continue;
            }
            if (o.kind === 'fuel') {
              playSfx('turbo');
              nitro = Math.min(100, nitro + 45);
              objs.splice(i, 1); continue;
            }
            if (invuln <= 0) {
              lives -= 1;
              invuln = 1.4;
              shake = 14;
              playSfx('explosion');
              onLivesChange?.(lives, cfg.lives);
              objs.splice(i, 1);
              if (lives <= 0) {
                over = true;
                playSfx('gameover');
                onComplete(false, `Bateste após ${Math.round(dist)}m! Tenta de novo!`);
              }
            }
            continue;
          }
          if (o.y > H + 90) {
            if (o.kind === 'car' || o.kind === 'truck') onAddPoints(Math.round(10 * cfg.mult));
            objs.splice(i, 1);
          }
        }

        if (dist >= cfg.goalDist) {
          over = true;
          playSfx('win');
          onAddPoints(Math.round(200 * cfg.mult));
          onComplete(true, `Chegaste à meta em primeiro lugar (${Math.round(dist)}m)!`);
        }
      }

      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, W, H);
      // Asphalt road with dynamic sway
      const rx = roadX + curve * 0.4;
      ctx.fillStyle = '#151b32'; ctx.fillRect(rx, 0, roadW, H);
      ctx.fillStyle = '#7c3aed'; ctx.fillRect(rx - 8, 0, 8, H); ctx.fillRect(rx + roadW, 0, 8, H);

      ctx.fillStyle = '#ffffff44';
      for (let y = stripe - 60; y < H; y += 60) {
        ctx.fillRect(rx + laneW - 3, y, 6, 30);
        ctx.fillRect(rx + laneW * 2 - 3, y, 6, 30);
      }

      for (const o of objs) {
        const ox = rx + laneW * (o.lane + 0.5);
        if (o.kind === 'star') {
          ctx.fillStyle = o.color;
          ctx.beginPath(); ctx.arc(ox, o.y, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', ox, o.y + 5);
        } else if (o.kind === 'fuel') {
          ctx.fillStyle = '#0ea5e9'; ctx.fillRect(ox - 12, o.y - 12, 24, 24);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center'; ctx.fillText('N', ox, o.y + 4);
        } else if (o.kind === 'truck') {
          ctx.fillStyle = o.color; ctx.fillRect(ox - 24, o.y - 38, 48, 76);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(ox - 19, o.y - 28, 38, 18);
        } else {
          ctx.fillStyle = o.color; ctx.fillRect(ox - 20, o.y - 28, 40, 56);
          ctx.fillStyle = '#bae6fd'; ctx.fillRect(ox - 14, o.y - 14, 28, 12);
        }
      }

      // Player car
      if (Math.floor(invuln * 14) % 2 === 0) {
        const py = H - 86;
        if (turboRef.current && nitro > 2) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.moveTo(playerX - 10, py + 28); ctx.lineTo(playerX, py + 58 + Math.random() * 14); ctx.lineTo(playerX + 10, py + 28); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(playerX - 20, py - 28, 40, 56);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(playerX - 14, py - 12, 28, 14);
        ctx.fillStyle = '#fde047'; ctx.fillRect(playerX - 16, py - 28, 8, 5); ctx.fillRect(playerX + 8, py - 28, 8, 5);
      }

      // Nitro & progress HUD bar inside canvas
      ctx.fillStyle = '#0f172acc'; ctx.fillRect(14, 14, 140, 14);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(16, 16, (136 * nitro) / 100, 10);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'left'; ctx.fillText(`NITRO`, 14, 42);
      ctx.fillText(`META: ${Math.min(100, Math.round((dist / cfg.goalDist) * 100))}%`, W - 106, 26);

      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => { window.cancelAnimationFrame(rafId); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [cfg, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#070b18]">
        <canvas ref={canvasRef} width={680} height={380} className="block h-auto w-full touch-none" />
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        <button type="button" onPointerDown={() => moveLane(-1)} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-[#16203d] text-sm font-bold text-white"><ChevronLeft className="h-5 w-5" /> Esq.</button>
        <button type="button" onPointerDown={() => { turboRef.current = true; }} onPointerUp={() => { turboRef.current = false; }} onPointerLeave={() => { turboRef.current = false; }} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-blue-600 text-sm font-bold text-white"><Flame className="h-4 w-4" /> Nitro</button>
        <button type="button" onPointerDown={() => moveLane(1)} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-[#16203d] text-sm font-bold text-white">Dir. <ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
}
