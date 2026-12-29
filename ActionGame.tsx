import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Crosshair, Zap } from 'lucide-react';
import type { DifficultyLevel } from '../../types';
import { playSfx } from '../../utils/audioEngine';

export interface ActionGameProps {
  paused: boolean;
  difficulty: DifficultyLevel;
  onAddPoints: (delta: number) => void;
  onLivesChange?: (lives: number, maxLives: number) => void;
  onStatusChange: (label: string, value: string) => void;
  onComplete: (victory: boolean, summary: string) => void;
}

const DIFF = {
  easy: { speed: 220, spawnSec: 1.75, enemyHp: 1, lives: 4, mult: 1, goal: 22 },
  medium: { speed: 295, spawnSec: 1.3, enemyHp: 2, lives: 3, mult: 1.5, goal: 32 },
  hard: { speed: 375, spawnSec: 0.92, enemyHp: 2, lives: 3, mult: 2.2, goal: 42 },
  extreme: { speed: 460, spawnSec: 0.68, enemyHp: 3, lives: 2, mult: 3.2, goal: 55 },
};

interface Entity { x: number; y: number; w: number; h: number; hp: number; kind: 'thug' | 'drone' | 'barrier' | 'medkit' | 'boss'; vy?: number; flash?: number; }
interface Bullet { x: number; y: number; vx: number; vy: number; fromPlayer: boolean; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; r: number; }

export function ActionGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const inputRef = useRef({ jump: false, duck: false, shoot: false, dash: false });
  const [killsUi, setKillsUi] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const GROUND = H - 56;

    let rafId = 0;
    let last = performance.now();
    let over = false;
    let scroll = 0;
    let shake = 0;
    let spawnTimer = 0.6;
    let shotCd = 0;
    let dashCd = 0;
    let invuln = 0;
    let kills = 0;
    let lives = cfg.lives;
    let combo = 0;
    let comboTimer = 0;

    const player = { x: 96, y: GROUND - 46, w: 32, h: 46, vy: 0, onGround: true, jumps: 0 };
    const enemies: Entity[] = [];
    const bullets: Bullet[] = [];
    const particles: Particle[] = [];

    onLivesChange?.(lives, cfg.lives);
    onStatusChange('Alvos', `0/${cfg.goal}`);

    const burst = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 80 + Math.random() * 240;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.35 + Math.random() * 0.3, color, r: 2 + Math.random() * 3.5 });
      }
    };

    const handleKey = (down: boolean) => (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS', 'KeyJ', 'KeyK', 'ShiftLeft'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (down && !inputRef.current.jump) inputRef.current.jump = true;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') inputRef.current.duck = down;
      if (e.code === 'Space' || e.code === 'KeyJ') inputRef.current.shoot = down;
      if (e.code === 'ShiftLeft' || e.code === 'KeyK') inputRef.current.dash = down;
    };
    const kd = handleKey(true);
    const ku = handleKey(false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const loseLife = () => {
      if (invuln > 0 || over) return;
      lives -= 1;
      invuln = 1.2;
      combo = 0;
      shake = 12;
      playSfx('hit');
      burst(player.x + player.w / 2, player.y + player.h / 2, '#fb7185', 16);
      onLivesChange?.(lives, cfg.lives);
      if (lives <= 0) {
        over = true;
        playSfx('gameover');
        onComplete(false, `Eliminaste ${kills} inimigos no modo ${difficulty.toUpperCase()}. Tenta de novo!`);
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current && !over) {
        const dashBonus = dashCd > 1.2 ? 1.85 : 1;
        scroll += cfg.speed * dashBonus * dt;
        shotCd = Math.max(0, shotCd - dt);
        dashCd = Math.max(0, dashCd - dt);
        invuln = Math.max(0, invuln - dt);
        shake = Math.max(0, shake - dt * 28);
        if (comboTimer > 0) comboTimer -= dt; else combo = 0;

        // Player jump (double jump!)
        if (inputRef.current.jump) {
          inputRef.current.jump = false;
          if (player.jumps < 2) {
            player.vy = player.jumps === 0 ? -560 : -490;
            player.onGround = false;
            player.jumps += 1;
            playSfx('jump');
            burst(player.x + 16, player.y + player.h, '#a78bfa', 6);
          }
        }
        // Dash
        if (inputRef.current.dash && dashCd <= 0) {
          dashCd = 1.5;
          invuln = Math.max(invuln, 0.35);
          playSfx('turbo');
          burst(player.x, player.y + 22, '#38bdf8', 10);
        }

        // Duck & Gravity
        const targetH = inputRef.current.duck && player.onGround ? 26 : 46;
        if (targetH !== player.h) {
          player.y += player.h - targetH;
          player.h = targetH;
        }
        player.vy += 1450 * dt;
        player.y += player.vy * dt;
        if (player.y + player.h >= GROUND) {
          player.y = GROUND - player.h;
          player.vy = 0;
          player.onGround = true;
          player.jumps = 0;
        }

        // Shooting
        if (inputRef.current.shoot && shotCd <= 0) {
          shotCd = 0.14;
          bullets.push({ x: player.x + player.w + 4, y: player.y + player.h * 0.38, vx: 720, vy: 0, fromPlayer: true });
          playSfx('shoot');
          burst(player.x + player.w + 6, player.y + player.h * 0.38, '#fde047', 4);
        }

        // Spawning enemies & obstacles
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = cfg.spawnSec * (0.75 + Math.random() * 0.5);
          const r = Math.random();
          if (r < 0.08 && lives < cfg.lives) {
            enemies.push({ x: W + 30, y: GROUND - 78, w: 26, h: 26, hp: 1, kind: 'medkit' });
          } else if (r < 0.35) {
            enemies.push({ x: W + 30, y: GROUND - 115 - Math.random() * 65, w: 38, h: 28, hp: cfg.enemyHp, kind: 'drone', vy: 0 });
          } else if (r < 0.58) {
            enemies.push({ x: W + 30, y: GROUND - 38, w: 26, h: 38, hp: 99, kind: 'barrier' });
          } else {
            enemies.push({ x: W + 30, y: GROUND - 46, w: 34, h: 46, hp: cfg.enemyHp + 1, kind: 'thug' });
          }
        }

        // Update bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x > W + 40 || b.x < -40) {
            bullets.splice(i, 1);
            continue;
          }
          if (!b.fromPlayer) {
            if (b.x > player.x && b.x < player.x + player.w && b.y > player.y && b.y < player.y + player.h) {
              bullets.splice(i, 1);
              loseLife();
            }
            continue;
          }
          for (let j = enemies.length - 1; j >= 0; j--) {
            const en = enemies[j];
            if (en.kind === 'medkit') continue;
            if (b.x > en.x && b.x < en.x + en.w && b.y > en.y && b.y < en.y + en.h) {
              bullets.splice(i, 1);
              if (en.kind !== 'barrier') {
                en.hp -= 1;
                en.flash = 0.08;
                burst(b.x, b.y, '#fbbf24', 5);
                if (en.hp <= 0) {
                  playSfx('explosion');
                  burst(en.x + en.w / 2, en.y + en.h / 2, en.kind === 'drone' ? '#38bdf8' : '#f472b6', 18);
                  enemies.splice(j, 1);
                  kills += 1;
                  combo += 1;
                  comboTimer = 2.4;
                  const pts = Math.round((en.kind === 'drone' ? 25 : 20) * cfg.mult * (1 + Math.min(combo, 5) * 0.2));
                  onAddPoints(pts);
                  setKillsUi(kills);
                  onStatusChange('Alvos', `${kills}/${cfg.goal}`);
                  shake = 6;
                  if (kills >= cfg.goal) {
                    over = true;
                    playSfx('win');
                    onComplete(true, `Missão cumprida! ${kills} alvos eliminados com combo máximo!`);
                  }
                }
              } else {
                burst(b.x, b.y, '#94a3b8', 4);
              }
              break;
            }
          }
        }

        // Update enemies
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          const spd = en.kind === 'drone' ? cfg.speed * 1.15 : en.kind === 'thug' ? cfg.speed * 1.05 : cfg.speed;
          en.x -= spd * dashBonus * dt;
          if (en.kind === 'drone') {
            en.y += Math.sin(now / 260 + i) * 55 * dt;
            if (Math.random() < (difficulty === 'extreme' ? 0.025 : difficulty === 'hard' ? 0.015 : 0.008)) {
              bullets.push({ x: en.x, y: en.y + 14, vx: -420, vy: 0, fromPlayer: false });
            }
          }
          if (en.flash) en.flash = Math.max(0, en.flash - dt);

          // Player collision
          if (player.x + player.w - 4 > en.x && player.x + 4 < en.x + en.w && player.y + player.h - 4 > en.y && player.y + 4 < en.y + en.h) {
            if (en.kind === 'medkit') {
              lives = Math.min(cfg.lives, lives + 1);
              onLivesChange?.(lives, cfg.lives);
              playSfx('score');
              burst(en.x + 13, en.y + 13, '#4ade80', 14);
              enemies.splice(i, 1);
              continue;
            }
            loseLife();
            if (en.kind !== 'barrier') {
              burst(en.x + en.w / 2, en.y + en.h / 2, '#fb7185', 10);
              enemies.splice(i, 1);
            }
            continue;
          }
          if (en.x + en.w < -40) enemies.splice(i, 1);
        }

        // Particles
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 400 * dt;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }
      }

      // Render
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

      // Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070a1c');
      sky.addColorStop(0.65, '#1e1348');
      sky.addColorStop(1, '#3b105a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Parallax city skyline
      ctx.fillStyle = '#0e1430';
      for (let i = 0; i < 12; i++) {
        const bx = ((i * 95 - scroll * 0.25) % (W + 120) + (W + 120)) % (W + 120) - 80;
        const bh = 80 + ((i * 37) % 100);
        ctx.fillRect(bx, GROUND - bh, 72, bh);
        ctx.fillStyle = '#a78bfa44';
        ctx.fillRect(bx + 12, GROUND - bh + 18, 6, 8);
        ctx.fillRect(bx + 36, GROUND - bh + 32, 6, 8);
        ctx.fillStyle = '#0e1430';
      }

      // Ground
      ctx.fillStyle = '#0b0f22';
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(0, GROUND, W, 3);
      for (let i = 0; i < 16; i++) {
        const gx = ((i * 60 - scroll) % W + W) % W;
        ctx.fillStyle = '#38bdf844';
        ctx.fillRect(gx, GROUND + 18, 28, 4);
      }

      // Enemies
      for (const en of enemies) {
        if (en.kind === 'medkit') {
          ctx.fillStyle = '#10b981';
          ctx.fillRect(en.x, en.y, en.w, en.h);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(en.x + 11, en.y + 5, 4, 16);
          ctx.fillRect(en.x + 5, en.y + 11, 16, 4);
        } else if (en.kind === 'barrier') {
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(en.x, en.y, en.w, en.h);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(en.x, en.y + 8, en.w, 6);
          ctx.fillRect(en.x, en.y + 22, en.w, 6);
        } else if (en.kind === 'drone') {
          ctx.fillStyle = en.flash ? '#ffffff' : '#38bdf8';
          ctx.beginPath();
          ctx.ellipse(en.x + en.w / 2, en.y + en.h / 2, en.w / 2, en.h / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fb7185';
          ctx.fillRect(en.x + 4, en.y + 11, 10, 6);
        } else {
          ctx.fillStyle = en.flash ? '#ffffff' : '#f43f5e';
          ctx.fillRect(en.x, en.y, en.w, en.h);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(en.x + 4, en.y + 8, 10, 6);
        }
      }

      // Player
      if (Math.floor(invuln * 14) % 2 === 0) {
        ctx.fillStyle = dashCd > 1.2 ? '#38bdf8' : '#a78bfa';
        ctx.fillRect(player.x, player.y, player.w, player.h);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(player.x + 16, player.y + 8, 12, 8);
        // Blaster
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(player.x + player.w - 4, player.y + player.h * 0.34, 14, 6);
      }

      // Bullets
      for (const b of bullets) {
        ctx.fillStyle = b.fromPlayer ? '#fde047' : '#fb7185';
        ctx.fillRect(b.x - 5, b.y - 3, b.fromPlayer ? 14 : 10, 6);
      }

      // Particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (combo >= 2) {
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 18px JetBrains Mono, monospace';
        ctx.fillText(`COMBO x${combo}`, 18, 30);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [cfg, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#070a1c]">
        <canvas ref={canvasRef} width={680} height={360} className="block h-auto w-full touch-none" />
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        <button type="button" onPointerDown={() => { inputRef.current.jump = true; }} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-violet-600 text-xs font-bold text-white active:scale-95">
          <ArrowUp className="h-4 w-4" /> Saltar
        </button>
        <button type="button" onPointerDown={() => { inputRef.current.duck = true; }} onPointerUp={() => { inputRef.current.duck = false; }} onPointerLeave={() => { inputRef.current.duck = false; }} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#16203d] text-xs font-bold text-white active:scale-95">
          <ArrowDown className="h-4 w-4" /> Baixar
        </button>
        <button type="button" onPointerDown={() => { inputRef.current.dash = true; }} onPointerUp={() => { inputRef.current.dash = false; }} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-blue-600 text-xs font-bold text-white active:scale-95">
          <Zap className="h-4 w-4" /> Turbo
        </button>
        <button type="button" onPointerDown={() => { inputRef.current.shoot = true; }} onPointerUp={() => { inputRef.current.shoot = false; }} onPointerLeave={() => { inputRef.current.shoot = false; }} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-rose-600 text-xs font-bold text-white active:scale-95">
          <Crosshair className="h-4 w-4" /> Atirar
        </button>
      </div>
      <p className="text-center text-xs text-slate-400">
        Teclado: W/↑ Saltar duplo · S/↓ Baixar · Shift Turbo · Espaço Atirar · Alvos: {killsUi}/{cfg.goal}
      </p>
    </div>
  );
}
