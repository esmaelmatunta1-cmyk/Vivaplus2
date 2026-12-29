import { useEffect, useRef } from 'react';
import { Crosshair } from 'lucide-react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { spawn: 1.4, zSpeed: 68, lives: 4, mult: 1, wavesToWin: 3 },
  medium: { spawn: 0.98, zSpeed: 96, lives: 3, mult: 1.5, wavesToWin: 4 },
  hard: { spawn: 0.68, zSpeed: 128, lives: 3, mult: 2.2, wavesToWin: 5 },
  extreme: { spawn: 0.46, zSpeed: 162, lives: 2, mult: 3.2, wavesToWin: 6 },
};

interface Zombie { x: number; y: number; r: number; hp: number; maxHp: number; speed: number; kind: 'walker' | 'runner' | 'brute'; }
interface Bullet { x: number; y: number; vx: number; vy: number; life: number; }
interface Pickup { x: number; y: number; kind: 'medkit' | 'shotgun'; life: number; }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; color: string; }

export function ZombieGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const moveRef = useRef({ up: false, down: false, left: false, right: false });
  const pointerRef = useRef<{ x: number; y: number; down: boolean }>({ x: 340, y: 180, down: false });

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
    let invuln = 0;
    let wave = 1;
    let kills = 0;
    let waveTarget = 8;
    let spawnTimer = 0.5;
    let fireCd = 0;
    let shotgunTimer = 0;
    let shake = 0;

    const player = { x: W / 2, y: H / 2, r: 15, angle: 0 };
    const zombies: Zombie[] = [];
    const bullets: Bullet[] = [];
    const pickups: Pickup[] = [];
    const sparks: Spark[] = [];

    onLivesChange?.(lives, cfg.lives);
    onStatusChange('Onda', `1/${cfg.wavesToWin}`);

    const burst = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 60 + Math.random() * 200;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.3 + Math.random() * 0.25, color });
      }
    };

    const spawnZombie = () => {
      const side = Math.floor(Math.random() * 4);
      let x = 0; let y = 0;
      if (side === 0) { x = Math.random() * W; y = -22; }
      else if (side === 1) { x = W + 22; y = Math.random() * H; }
      else if (side === 2) { x = Math.random() * W; y = H + 22; }
      else { x = -22; y = Math.random() * H; }

      const roll = Math.random();
      const kind: Zombie['kind'] = roll < 0.16 && wave >= 2 ? 'brute' : roll < 0.45 ? 'runner' : 'walker';
      const hp = kind === 'brute' ? 4 + wave : kind === 'runner' ? 1 : 2;
      const spd = kind === 'brute' ? cfg.zSpeed * 0.7 : kind === 'runner' ? cfg.zSpeed * 1.45 : cfg.zSpeed;
      zombies.push({ x, y, r: kind === 'brute' ? 22 : kind === 'runner' ? 13 : 16, hp, maxHp: hp, speed: spd, kind });
      if (Math.random() < 0.2) playSfx('zombie');
    };

    const keyHandler = (down: boolean) => (e: KeyboardEvent) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { moveRef.current.up = down; e.preventDefault(); }
      if (e.code === 'KeyS' || e.code === 'ArrowDown') { moveRef.current.down = down; e.preventDefault(); }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') { moveRef.current.left = down; e.preventDefault(); }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') { moveRef.current.right = down; e.preventDefault(); }
      if (e.code === 'Space') { pointerRef.current.down = down; e.preventDefault(); }
    };
    const kd = keyHandler(true);
    const ku = keyHandler(false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * W;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * H;
      if (e.type === 'pointerdown') pointerRef.current.down = true;
      if (e.type === 'pointerup') pointerRef.current.down = false;
    };
    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerdown', onPointer);
    window.addEventListener('pointerup', onPointer);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current && !over) {
        invuln = Math.max(0, invuln - dt);
        fireCd = Math.max(0, fireCd - dt);
        shotgunTimer = Math.max(0, shotgunTimer - dt);
        shake = Math.max(0, shake - dt * 26);

        let dx = 0; let dy = 0;
        if (moveRef.current.left) dx -= 1;
        if (moveRef.current.right) dx += 1;
        if (moveRef.current.up) dy -= 1;
        if (moveRef.current.down) dy += 1;
        if (dx || dy) {
          const len = Math.hypot(dx, dy);
          player.x = Math.max(24, Math.min(W - 24, player.x + (dx / len) * 235 * dt));
          player.y = Math.max(24, Math.min(H - 24, player.y + (dy / len) * 235 * dt));
        }

        // Aim at pointer or nearest zombie when space firing
        let aimAngle = Math.atan2(pointerRef.current.y - player.y, pointerRef.current.x - player.x);
        if (zombies.length > 0 && !pointerRef.current.down) {
          let near = zombies[0];
          let minD = Infinity;
          for (const z of zombies) {
            const d = Math.hypot(z.x - player.x, z.y - player.y);
            if (d < minD) { minD = d; near = z; }
          }
          if (minD < 340) aimAngle = Math.atan2(near.y - player.y, near.x - player.x);
        }
        player.angle = aimAngle;

        if (pointerRef.current.down && fireCd <= 0) {
          if (shotgunTimer > 0) {
            fireCd = 0.28;
            for (const off of [-0.22, -0.1, 0, 0.1, 0.22]) {
              bullets.push({ x: player.x, y: player.y, vx: Math.cos(player.angle + off) * 580, vy: Math.sin(player.angle + off) * 580, life: 0.7 });
            }
            playSfx('shotgun');
            shake = 4;
          } else {
            fireCd = 0.14;
            bullets.push({ x: player.x, y: player.y, vx: Math.cos(player.angle) * 640, vy: Math.sin(player.angle) * 640, life: 0.9 });
            playSfx('shoot');
          }
        }

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = Math.max(0.28, cfg.spawn - wave * 0.06);
          spawnZombie();
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
          if (b.life <= 0 || b.x < -10 || b.x > W + 10 || b.y < -10 || b.y > H + 10) {
            bullets.splice(i, 1); continue;
          }
          for (let j = zombies.length - 1; j >= 0; j--) {
            const z = zombies[j];
            if (Math.hypot(b.x - z.x, b.y - z.y) < z.r + 5) {
              bullets.splice(i, 1);
              z.hp -= 1;
              burst(b.x, b.y, '#4ade80', 6);
              if (z.hp <= 0) {
                playSfx('explosion');
                burst(z.x, z.y, z.kind === 'brute' ? '#a855f7' : '#4ade80', 16);
                if (Math.random() < 0.16) {
                  pickups.push({ x: z.x, y: z.y, kind: Math.random() < 0.55 ? 'shotgun' : 'medkit', life: 9 });
                }
                zombies.splice(j, 1);
                kills += 1;
                onAddPoints(Math.round((z.kind === 'brute' ? 50 : z.kind === 'runner' ? 30 : 20) * cfg.mult));
                if (kills >= waveTarget) {
                  wave += 1;
                  waveTarget += 10;
                  if (wave > cfg.wavesToWin) {
                    over = true;
                    playSfx('win');
                    onComplete(true, `Sobreviveste às ${cfg.wavesToWin} ondas e eliminaste ${kills} zumbis!`);
                  } else {
                    playSfx('score');
                    onStatusChange('Onda', `${wave}/${cfg.wavesToWin}`);
                  }
                }
              }
              break;
            }
          }
        }

        for (let i = pickups.length - 1; i >= 0; i--) {
          const p = pickups[i];
          p.life -= dt;
          if (Math.hypot(p.x - player.x, p.y - player.y) < player.r + 16) {
            if (p.kind === 'medkit') { lives = Math.min(cfg.lives, lives + 1); onLivesChange?.(lives, cfg.lives); }
            else shotgunTimer = 7;
            playSfx('turbo');
            pickups.splice(i, 1);
            continue;
          }
          if (p.life <= 0) pickups.splice(i, 1);
        }

        for (let i = zombies.length - 1; i >= 0; i--) {
          const z = zombies[i];
          const a = Math.atan2(player.y - z.y, player.x - z.x);
          z.x += Math.cos(a) * z.speed * dt;
          z.y += Math.sin(a) * z.speed * dt;
          if (Math.hypot(z.x - player.x, z.y - player.y) < z.r + player.r && invuln <= 0) {
            lives -= 1;
            invuln = 1.25;
            shake = 12;
            playSfx('hit');
            burst(player.x, player.y, '#fb7185', 16);
            onLivesChange?.(lives, cfg.lives);
            zombies.splice(i, 1);
            if (lives <= 0) {
              over = true;
              playSfx('gameover');
              onComplete(false, `Chegaste à Onda ${wave} com ${kills} eliminações. Tenta de novo!`);
            }
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0) sparks.splice(i, 1);
        }
      }

      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      ctx.fillStyle = '#090e1a';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#ffffff0a';
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      for (const p of pickups) {
        ctx.fillStyle = p.kind === 'medkit' ? '#10b981' : '#f59e0b';
        ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#070b17'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(p.kind === 'medkit' ? '+' : 'S', p.x, p.y + 4);
      }

      for (const z of zombies) {
        ctx.fillStyle = z.kind === 'brute' ? '#9333ea' : z.kind === 'runner' ? '#22c55e' : '#15803d';
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 2; ctx.stroke();
        if (z.hp < z.maxHp) {
          ctx.fillStyle = '#000'; ctx.fillRect(z.x - z.r, z.y - z.r - 8, z.r * 2, 4);
          ctx.fillStyle = '#4ade80'; ctx.fillRect(z.x - z.r, z.y - z.r - 8, (z.r * 2) * (z.hp / z.maxHp), 4);
        }
      }

      if (Math.floor(invuln * 14) % 2 === 0) {
        ctx.save();
        ctx.translate(player.x, player.y);
        ctx.rotate(player.angle);
        ctx.fillStyle = shotgunTimer > 0 ? '#f59e0b' : '#6366f1';
        ctx.beginPath(); ctx.arc(0, 0, player.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(6, -4, 18, 8);
        ctx.restore();
      }

      for (const b of bullets) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
      }

      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, s.life * 2.5);
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (shotgunTimer > 0) {
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
        ctx.fillText(`CAÇADEIRA ${shotgunTimer.toFixed(1)}s`, 14, 24);
      }
      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('pointerup', onPointer);
    };
  }, [cfg, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#090e1a]">
        <canvas ref={canvasRef} width={680} height={380} className="block h-auto w-full cursor-crosshair touch-none" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 sm:hidden">
        <button type="button" onPointerDown={() => { moveRef.current.left = true; }} onPointerUp={() => { moveRef.current.left = false; }} className="h-11 w-14 rounded-xl bg-[#16203d] font-bold text-white">←</button>
        <button type="button" onPointerDown={() => { moveRef.current.up = true; }} onPointerUp={() => { moveRef.current.up = false; }} className="h-11 w-14 rounded-xl bg-[#16203d] font-bold text-white">↑</button>
        <button type="button" onPointerDown={() => { moveRef.current.down = true; }} onPointerUp={() => { moveRef.current.down = false; }} className="h-11 w-14 rounded-xl bg-[#16203d] font-bold text-white">↓</button>
        <button type="button" onPointerDown={() => { moveRef.current.right = true; }} onPointerUp={() => { moveRef.current.right = false; }} className="h-11 w-14 rounded-xl bg-[#16203d] font-bold text-white">→</button>
        <button type="button" onPointerDown={() => { pointerRef.current.down = true; }} onPointerUp={() => { pointerRef.current.down = false; }} className="inline-flex h-11 items-center gap-1 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white"><Crosshair className="h-4 w-4" /> Fogo</button>
      </div>
      <p className="text-center text-xs text-slate-400">Move com WASD/Setas · Mira e segura o clique/toque ou Espaço para disparar!</p>
    </div>
  );
}
