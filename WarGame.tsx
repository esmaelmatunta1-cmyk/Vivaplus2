import { useEffect, useRef } from 'react';
import { Crosshair, Shield } from 'lucide-react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { spawn: 1.25, eSpeed: 110, lives: 4, mult: 1, goal: 22 },
  medium: { spawn: 0.9, eSpeed: 150, lives: 3, mult: 1.5, goal: 34 },
  hard: { spawn: 0.65, eSpeed: 195, lives: 3, mult: 2.2, goal: 46 },
  extreme: { spawn: 0.45, eSpeed: 245, lives: 2, mult: 3.2, goal: 60 },
};

interface Enemy { x: number; y: number; w: number; h: number; hp: number; kind: 'jet' | 'tank' | 'heli'; fireT: number; }
interface Shot { x: number; y: number; vx: number; vy: number; fromPlayer: boolean; }
interface Boom { x: number; y: number; r: number; life: number; color: string; }

export function WarGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const ctrl = useRef({ left: false, right: false, up: false, down: false, fire: false, shield: false });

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
    let kills = 0;
    let spawnT = 0.5;
    let fireCd = 0;
    let shieldT = 0;
    let shieldCd = 0;
    let shake = 0;
    let scroll = 0;

    const jet = { x: W / 2, y: H - 64 };
    const enemies: Enemy[] = [];
    const shots: Shot[] = [];
    const booms: Boom[] = [];

    onLivesChange?.(lives, cfg.lives);
    onStatusChange('Abates', `0/${cfg.goal}`);

    const boom = (x: number, y: number, color: string, r = 22) => booms.push({ x, y, r, life: 0.4, color });

    const key = (down: boolean) => (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { ctrl.current.left = down; e.preventDefault(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { ctrl.current.right = down; e.preventDefault(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { ctrl.current.up = down; e.preventDefault(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { ctrl.current.down = down; e.preventDefault(); }
      if (e.code === 'Space') { ctrl.current.fire = down; e.preventDefault(); }
      if (e.code === 'ShiftLeft' || e.code === 'KeyE') { ctrl.current.shield = down; }
    };
    const kd = key(true); const ku = key(false);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

    const lose = () => {
      if (shieldT > 0 || over) return;
      lives -= 1;
      shieldT = 1.4;
      shake = 12;
      playSfx('explosion');
      boom(jet.x, jet.y, '#fb7185', 34);
      onLivesChange?.(lives, cfg.lives);
      if (lives <= 0) {
        over = true;
        playSfx('gameover');
        onComplete(false, `Abateste ${kills} inimigos na guerra aérea. Tenta de novo!`);
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && !over) {
        scroll += 120 * dt;
        fireCd = Math.max(0, fireCd - dt);
        shieldT = Math.max(0, shieldT - dt);
        shieldCd = Math.max(0, shieldCd - dt);
        shake = Math.max(0, shake - dt * 26);

        if (ctrl.current.left) jet.x -= 300 * dt;
        if (ctrl.current.right) jet.x += 300 * dt;
        if (ctrl.current.up) jet.y -= 260 * dt;
        if (ctrl.current.down) jet.y += 260 * dt;
        jet.x = Math.max(24, Math.min(W - 24, jet.x));
        jet.y = Math.max(80, Math.min(H - 36, jet.y));

        if (ctrl.current.shield && shieldCd <= 0) {
          shieldT = 2.6;
          shieldCd = 8;
          playSfx('turbo');
        }

        if (ctrl.current.fire && fireCd <= 0) {
          fireCd = 0.13;
          shots.push({ x: jet.x - 10, y: jet.y - 16, vx: 0, vy: -580, fromPlayer: true });
          shots.push({ x: jet.x + 10, y: jet.y - 16, vx: 0, vy: -580, fromPlayer: true });
          playSfx('shoot');
        }

        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = cfg.spawn * (0.7 + Math.random() * 0.6);
          const r = Math.random();
          const kind: Enemy['kind'] = r < 0.25 ? 'tank' : r < 0.55 ? 'heli' : 'jet';
          enemies.push({
            x: 40 + Math.random() * (W - 80),
            y: -36,
            w: kind === 'tank' ? 40 : 32,
            h: kind === 'tank' ? 40 : 30,
            hp: kind === 'tank' ? 3 : kind === 'heli' ? 2 : 1,
            kind,
            fireT: 0.7 + Math.random() * 1.1,
          });
        }

        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i];
          s.x += s.vx * dt; s.y += s.vy * dt;
          if (s.y < -20 || s.y > H + 20) { shots.splice(i, 1); continue; }
          if (!s.fromPlayer) {
            if (Math.hypot(s.x - jet.x, s.y - jet.y) < 19) { shots.splice(i, 1); lose(); }
            continue;
          }
          for (let j = enemies.length - 1; j >= 0; j--) {
            const en = enemies[j];
            if (Math.abs(s.x - en.x) < en.w / 2 + 5 && Math.abs(s.y - en.y) < en.h / 2 + 5) {
              shots.splice(i, 1);
              en.hp -= 1;
              if (en.hp <= 0) {
                playSfx('explosion');
                boom(en.x, en.y, en.kind === 'tank' ? '#f59e0b' : '#38bdf8', en.kind === 'tank' ? 32 : 24);
                enemies.splice(j, 1);
                kills += 1;
                shake = 5;
                onAddPoints(Math.round((en.kind === 'tank' ? 45 : en.kind === 'heli' ? 30 : 20) * cfg.mult));
                onStatusChange('Abates', `${kills}/${cfg.goal}`);
                if (kills >= cfg.goal) {
                  over = true;
                  playSfx('win');
                  onComplete(true, `Vitória aérea! ${kills} forças inimigas destruídas!`);
                }
              }
              break;
            }
          }
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          en.y += (en.kind === 'tank' ? cfg.eSpeed * 0.55 : cfg.eSpeed) * dt;
          if (en.kind === 'jet') en.x += Math.sin(now / 320 + i) * 75 * dt;
          en.fireT -= dt;
          if (en.fireT <= 0 && en.y > 20 && en.y < H - 100) {
            en.fireT = difficulty === 'extreme' ? 0.9 : difficulty === 'hard' ? 1.25 : 1.8;
            const ang = Math.atan2(jet.y - en.y, jet.x - en.x);
            shots.push({ x: en.x, y: en.y + 12, vx: Math.cos(ang) * 260, vy: Math.sin(ang) * 260, fromPlayer: false });
          }
          if (Math.abs(en.x - jet.x) < 26 && Math.abs(en.y - jet.y) < 26) {
            enemies.splice(i, 1);
            lose();
            continue;
          }
          if (en.y > H + 50) enemies.splice(i, 1);
        }

        for (let i = booms.length - 1; i >= 0; i--) {
          booms[i].life -= dt;
          booms[i].r += 65 * dt;
          if (booms[i].life <= 0) booms.splice(i, 1);
        }
      }

      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.fillStyle = '#07111f'; ctx.fillRect(0, 0, W, H);
      // Terrain strips
      for (let i = 0; i < 12; i++) {
        const y = ((i * 42 + scroll) % (H + 60)) - 30;
        ctx.fillStyle = '#1e293b33';
        ctx.fillRect(0, y, W, 12);
      }

      for (const en of enemies) {
        if (en.kind === 'tank') {
          ctx.fillStyle = '#92400e'; ctx.fillRect(en.x - 18, en.y - 18, 36, 36);
          ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(en.x, en.y, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fde68a'; ctx.fillRect(en.x - 3, en.y + 4, 6, 18);
        } else if (en.kind === 'heli') {
          ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.ellipse(en.x, en.y, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(en.x - 22, en.y); ctx.lineTo(en.x + 22, en.y); ctx.stroke();
        } else {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.moveTo(en.x, en.y + 16); ctx.lineTo(en.x - 15, en.y - 14); ctx.lineTo(en.x + 15, en.y - 14); ctx.closePath(); ctx.fill();
        }
      }

      // Player fighter jet
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(jet.x, jet.y - 22); ctx.lineTo(jet.x - 20, jet.y + 16); ctx.lineTo(jet.x, jet.y + 8); ctx.lineTo(jet.x + 20, jet.y + 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.fillRect(jet.x - 4, jet.y + 12, 8, 8);
      if (shieldT > 0) {
        ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(jet.x, jet.y, 30, 0, Math.PI * 2); ctx.stroke();
      }

      for (const s of shots) {
        ctx.fillStyle = s.fromPlayer ? '#fde047' : '#fb7185';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.fromPlayer ? 3.5 : 5, 0, Math.PI * 2); ctx.fill();
      }
      for (const b of booms) {
        ctx.globalAlpha = Math.max(0, b.life * 2.4);
        ctx.strokeStyle = b.color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => { window.cancelAnimationFrame(rafId); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [cfg, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#07111f]">
        <canvas ref={canvasRef} width={680} height={380} className="block h-auto w-full touch-none" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        <button type="button" onPointerDown={() => { ctrl.current.left = true; }} onPointerUp={() => { ctrl.current.left = false; }} onPointerLeave={() => { ctrl.current.left = false; }} className="h-12 rounded-xl bg-[#16203d] font-bold text-white">←</button>
        <button type="button" onPointerDown={() => { ctrl.current.right = true; }} onPointerUp={() => { ctrl.current.right = false; }} onPointerLeave={() => { ctrl.current.right = false; }} className="h-12 rounded-xl bg-[#16203d] font-bold text-white">→</button>
        <button type="button" onPointerDown={() => { ctrl.current.shield = true; }} onPointerUp={() => { ctrl.current.shield = false; }} className="inline-flex h-12 items-center justify-center gap-1 rounded-xl bg-blue-600 text-xs font-bold text-white"><Shield className="h-4 w-4" /> Escudo</button>
        <button type="button" onPointerDown={() => { ctrl.current.fire = true; }} onPointerUp={() => { ctrl.current.fire = false; }} onPointerLeave={() => { ctrl.current.fire = false; }} className="inline-flex h-12 items-center justify-center gap-1 rounded-xl bg-rose-600 text-xs font-bold text-white"><Crosshair className="h-4 w-4" /> Fogo</button>
      </div>
      <p className="text-center text-xs text-slate-400">WASD/Setas para voar · Espaço Fogo duplo · Shift Escudo!</p>
    </div>
  );
}
