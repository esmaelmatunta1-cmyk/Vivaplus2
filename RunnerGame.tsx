import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { baseSpd: 320, spawn: 1.05, lives: 4, mult: 1, goalDist: 1000 },
  medium: { baseSpd: 420, spawn: 0.78, lives: 3, mult: 1.5, goalDist: 1500 },
  hard: { baseSpd: 530, spawn: 0.56, lives: 3, mult: 2.2, goalDist: 2100 },
  extreme: { baseSpd: 640, spawn: 0.42, lives: 2, mult: 3.2, goalDist: 2800 },
};

type ObjKind = 'train' | 'low' | 'high' | 'coin' | 'shield' | 'magnet';

interface TrackObj {
  lane: number;
  z: number; // 0 = far horizon, 1 = player plane, >1.18 = behind camera
  len: number; // depth length in z units
  kind: ObjKind;
  color: string;
  collected?: boolean;
}

export function RunnerGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const laneRef = useRef(1);
  const jumpTimerRef = useRef(0);
  const rollTimerRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const changeLane = (delta: number) => {
    const next = Math.max(0, Math.min(2, laneRef.current + delta));
    if (next !== laneRef.current) {
      laneRef.current = next;
      playSfx('tap');
    }
  };

  const triggerJump = () => {
    if (jumpTimerRef.current <= 0.05) {
      jumpTimerRef.current = 0.62;
      rollTimerRef.current = 0;
      playSfx('jump');
    }
  };

  const triggerRoll = () => {
    rollTimerRef.current = 0.58;
    jumpTimerRef.current = 0;
    playSfx('turbo');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const horizonY = 112;
    const playerY = H - 56;
    const bottomHalfW = 245;
    const topHalfW = 46;

    const project = (laneFloat: number, z: number) => {
      const clampedZ = Math.max(0.02, z);
      const t = Math.pow(clampedZ, 1.35);
      const y = horizonY + (playerY - horizonY) * t;
      const halfW = topHalfW + (bottomHalfW - topHalfW) * t;
      const laneOffset = (laneFloat - 1) * (2 / 3);
      const x = W / 2 + laneOffset * halfW;
      const scale = Math.max(0.18, 0.22 + 0.92 * t);
      return { x, y, halfW, scale };
    };

    let rafId = 0;
    let last = performance.now();
    let over = false;
    let lives = cfg.lives;
    let invuln = 0;
    let shieldTimer = 0;
    let magnetTimer = 0;
    let coins = 0;
    let dist = 0;
    let tieOffset = 0;
    let spawnT = 0.35;
    let shake = 0;
    let visualLane = 1;
    let runPhase = 0;

    const objs: TrackObj[] = [
      { lane: 0, z: 0.35, len: 0.16, kind: 'train', color: '#ef4444' },
      { lane: 1, z: 0.48, len: 0.03, kind: 'coin', color: '#fde047' },
      { lane: 1, z: 0.56, len: 0.03, kind: 'coin', color: '#fde047' },
      { lane: 2, z: 0.22, len: 0.04, kind: 'low', color: '#f97316' },
    ];

    onLivesChange?.(lives, cfg.lives);
    onStatusChange('Moedas', '0');

    const kd = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { changeLane(-1); e.preventDefault(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { changeLane(1); e.preventDefault(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') { triggerJump(); e.preventDefault(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { triggerRoll(); e.preventDefault(); }
    };
    window.addEventListener('keydown', kd);

    const spawnWave = () => {
      const lanes = [0, 1, 2];
      const trainLane = lanes[Math.floor(Math.random() * 3)];
      const roll = Math.random();

      if (roll < 0.38) {
        objs.push({
          lane: trainLane,
          z: 0.03,
          len: 0.18,
          kind: 'train',
          color: ['#ef4444', '#a855f7', '#0ea5e9', '#e11d48'][Math.floor(Math.random() * 4)],
        });
        if (Math.random() < 0.45) {
          const other = (trainLane + 1 + Math.floor(Math.random() * 2)) % 3;
          objs.push({ lane: other, z: 0.05, len: 0.04, kind: Math.random() < 0.5 ? 'low' : 'high', color: '#f59e0b' });
        }
      } else if (roll < 0.65) {
        const bLane = Math.floor(Math.random() * 3);
        objs.push({ lane: bLane, z: 0.04, len: 0.04, kind: 'low', color: '#f97316' });
      } else if (roll < 0.85) {
        const hLane = Math.floor(Math.random() * 3);
        objs.push({ lane: hLane, z: 0.04, len: 0.04, kind: 'high', color: '#ec4899' });
      } else {
        // Double train forcing quick lane choice
        const safe = Math.floor(Math.random() * 3);
        for (let l = 0; l < 3; l++) {
          if (l !== safe) objs.push({ lane: l, z: 0.03, len: 0.16, kind: 'train', color: '#7c3aed' });
        }
      }

      // Coin arc in a free lane
      const coinLane = (trainLane + 2) % 3;
      for (let i = 0; i < 3; i++) {
        objs.push({ lane: coinLane, z: 0.04 + i * 0.075, len: 0.025, kind: 'coin', color: '#fde047' });
      }

      // Occasional powerup
      if (Math.random() < 0.14) {
        const pLane = Math.floor(Math.random() * 3);
        objs.push({ lane: pLane, z: 0.08, len: 0.03, kind: Math.random() < 0.5 ? 'shield' : 'magnet', color: '#38bdf8' });
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current && !over) {
        const speed = cfg.baseSpd + (dist / cfg.goalDist) * 190;
        const zSpeed = speed / 640;
        dist += (speed * dt) / 12;
        runPhase += dt * (11 + speed / 120);
        tieOffset = (tieOffset + zSpeed * dt * 10) % 1;
        invuln = Math.max(0, invuln - dt);
        shieldTimer = Math.max(0, shieldTimer - dt);
        magnetTimer = Math.max(0, magnetTimer - dt);
        jumpTimerRef.current = Math.max(0, jumpTimerRef.current - dt);
        rollTimerRef.current = Math.max(0, rollTimerRef.current - dt);
        shake = Math.max(0, shake - dt * 28);

        visualLane += (laneRef.current - visualLane) * Math.min(1, dt * 16);

        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = cfg.spawn * (0.78 + Math.random() * 0.42);
          spawnWave();
        }

        const isJumping = jumpTimerRef.current > 0;
        const isRolling = rollTimerRef.current > 0;

        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          o.z += zSpeed * dt;

          // Magnet pulls nearby coins into player lane
          if (magnetTimer > 0 && o.kind === 'coin' && o.z > 0.45 && o.z < 1.05) {
            o.lane += (visualLane - o.lane) * Math.min(1, dt * 12);
          }

          const hitsZ = o.z >= 0.90 && o.z - o.len <= 1.04;
          const hitsLane = Math.abs(o.lane - visualLane) < (o.kind === 'coin' ? 0.56 : 0.42);

          if (!o.collected && hitsZ && hitsLane) {
            if (o.kind === 'coin') {
              o.collected = true;
              coins += 1;
              playSfx('score');
              onAddPoints(Math.round(15 * cfg.mult));
              onStatusChange('Moedas', String(coins));
              objs.splice(i, 1);
              continue;
            }
            if (o.kind === 'shield') {
              o.collected = true;
              shieldTimer = 7;
              playSfx('turbo');
              onAddPoints(Math.round(30 * cfg.mult));
              objs.splice(i, 1);
              continue;
            }
            if (o.kind === 'magnet') {
              o.collected = true;
              magnetTimer = 8;
              playSfx('match');
              onAddPoints(Math.round(30 * cfg.mult));
              objs.splice(i, 1);
              continue;
            }

            // Avoidable barriers
            if (o.kind === 'low' && isJumping) continue;
            if (o.kind === 'high' && isRolling) continue;

            if (shieldTimer > 0) {
              shieldTimer = 0;
              shake = 9;
              playSfx('hit');
              objs.splice(i, 1);
              continue;
            }

            if (invuln <= 0) {
              lives -= 1;
              invuln = 1.45;
              shake = 14;
              playSfx('explosion');
              onLivesChange?.(lives, cfg.lives);
              objs.splice(i, 1);
              if (lives <= 0) {
                over = true;
                playSfx('gameover');
                onComplete(false, `Apanhado após ${Math.round(dist)}m e ${coins} moedas! Tenta de novo!`);
              }
            }
            continue;
          }

          if (o.z > 1.24) {
            if (o.kind === 'train' || o.kind === 'low' || o.kind === 'high') {
              onAddPoints(Math.round(8 * cfg.mult));
            }
            objs.splice(i, 1);
          }
        }

        if (dist >= cfg.goalDist) {
          over = true;
          playSfx('win');
          onAddPoints(Math.round(250 * cfg.mult));
          onComplete(true, `Completaste o Metro Dash (${Math.round(dist)}m) com ${coins} moedas!`);
        }
      }

      // Draw scene
      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

      // Night neon city sky
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#070b1e');
      sky.addColorStop(1, '#2d1a5e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizonY + 8);

      // Skyline silhouettes
      ctx.fillStyle = '#140f33';
      const towers = [40, 68, 34, 82, 52, 92, 46, 74, 58, 86, 40, 66, 48];
      towers.forEach((h, i) => {
        ctx.fillRect(i * 54, horizonY - h, 46, h + 4);
        ctx.fillStyle = i % 2 === 0 ? '#a855f766' : '#38bdf866';
        ctx.fillRect(i * 54 + 8, horizonY - h + 10, 6, 8);
        ctx.fillRect(i * 54 + 22, horizonY - h + 22, 6, 8);
        ctx.fillStyle = '#140f33';
      });

      // Ground
      ctx.fillStyle = '#0c1229';
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Perspective track bed
      ctx.fillStyle = '#1b2140';
      ctx.beginPath();
      ctx.moveTo(W / 2 - topHalfW, horizonY);
      ctx.lineTo(W / 2 + topHalfW, horizonY);
      ctx.lineTo(W / 2 + bottomHalfW, playerY + 56);
      ctx.lineTo(W / 2 - bottomHalfW, playerY + 56);
      ctx.closePath();
      ctx.fill();

      // Side neon rails
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - topHalfW, horizonY);
      ctx.lineTo(W / 2 - bottomHalfW, playerY + 56);
      ctx.moveTo(W / 2 + topHalfW, horizonY);
      ctx.lineTo(W / 2 + bottomHalfW, playerY + 56);
      ctx.stroke();

      // Wooden sleepers / ties
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const z = ((i + tieOffset) / 10);
        const pL = project(-0.5, z);
        const pR = project(2.5, z);
        ctx.beginPath();
        ctx.moveTo(pL.x, pL.y);
        ctx.lineTo(pR.x, pR.y);
        ctx.stroke();
      }

      // Lane dividers
      ctx.strokeStyle = '#94a3b855';
      ctx.lineWidth = 2;
      for (const div of [0.5, 1.5]) {
        const p0 = project(div, 0.02);
        const p1 = project(div, 1.15);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }

      // Draw objects sorted back-to-front
      const sorted = [...objs].sort((a, b) => a.z - b.z);
      for (const o of sorted) {
        const p = project(o.lane, o.z);
        const s = p.scale;

        if (o.kind === 'coin') {
          const bob = Math.sin(now / 150 + o.lane * 2) * 4 * s;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(p.x, p.y - 22 * s + bob, 11 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ca8a04';
          ctx.lineWidth = Math.max(1, 2 * s);
          ctx.stroke();
        } else if (o.kind === 'shield' || o.kind === 'magnet') {
          ctx.fillStyle = o.kind === 'shield' ? '#38bdf8' : '#e879f9';
          ctx.beginPath();
          ctx.arc(p.x, p.y - 26 * s, 14 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#070b17';
          ctx.font = `bold ${Math.max(8, Math.round(13 * s))}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(o.kind === 'shield' ? 'S' : 'M', p.x, p.y - 22 * s);
        } else if (o.kind === 'low') {
          const w = 92 * s;
          const h = 34 * s;
          ctx.fillStyle = o.color;
          ctx.fillRect(p.x - w / 2, p.y - h, w, h);
          ctx.fillStyle = '#fff';
          ctx.fillRect(p.x - w / 2 + 4 * s, p.y - h + 6 * s, w - 8 * s, 6 * s);
        } else if (o.kind === 'high') {
          const w = 96 * s;
          const barY = p.y - 68 * s;
          ctx.fillStyle = '#475569';
          ctx.fillRect(p.x - w / 2, barY, 7 * s, 68 * s);
          ctx.fillRect(p.x + w / 2 - 7 * s, barY, 7 * s, 68 * s);
          ctx.fillStyle = o.color;
          ctx.fillRect(p.x - w / 2, barY, w, 24 * s);
          ctx.fillStyle = '#fff';
          ctx.font = `bold ${Math.max(7, Math.round(10 * s))}px monospace`;
          ctx.textAlign = 'center';
          ctx.fillText('ROLA', p.x, barY + 15 * s);
        } else if (o.kind === 'train') {
          const pBack = project(o.lane, Math.max(0.02, o.z - o.len));
          const fw = 94 * s;
          const fh = 96 * s;
          const bw = 94 * pBack.scale;
          const bh = 96 * pBack.scale;

          // Roof
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.moveTo(pBack.x - bw / 2, pBack.y - bh);
          ctx.lineTo(pBack.x + bw / 2, pBack.y - bh);
          ctx.lineTo(p.x + fw / 2, p.y - fh);
          ctx.lineTo(p.x - fw / 2, p.y - fh);
          ctx.closePath();
          ctx.fill();

          // Front face
          ctx.fillStyle = o.color;
          ctx.fillRect(p.x - fw / 2, p.y - fh, fw, fh);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(p.x - fw / 2 + 10 * s, p.y - fh + 16 * s, fw - 20 * s, 26 * s);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(p.x - fw / 2 + 12 * s, p.y - 22 * s, 16 * s, 9 * s);
          ctx.fillRect(p.x + fw / 2 - 28 * s, p.y - 22 * s, 16 * s, 9 * s);
        }
      }

      // Draw Player Runner
      const pp = project(visualLane, 1.0);
      const jumpProgress = jumpTimerRef.current / 0.62;
      const jumpLift = jumpTimerRef.current > 0 ? Math.sin(jumpProgress * Math.PI) * 66 : 0;
      const rolling = rollTimerRef.current > 0;
      const py = pp.y - jumpLift;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(pp.x, pp.y + 4, rolling ? 24 : 20, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (Math.floor(invuln * 14) % 2 === 0) {
        if (shieldTimer > 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pp.x, py - 32, 36, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (rolling) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(pp.x, py - 18, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(pp.x - 10, py - 24, 20, 8);
        } else {
          const swing = Math.sin(runPhase) * 9;
          // Legs
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(pp.x - 7, py - 24);
          ctx.lineTo(pp.x - 9, py - 4 + swing);
          ctx.moveTo(pp.x + 7, py - 24);
          ctx.lineTo(pp.x + 9, py - 4 - swing);
          ctx.stroke();
          // Hoodie torso
          ctx.fillStyle = '#7c3aed';
          ctx.fillRect(pp.x - 15, py - 52, 30, 30);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(pp.x - 11, py - 48, 22, 10);
          // Cap & head
          ctx.fillStyle = '#fcd34d';
          ctx.beginPath();
          ctx.arc(pp.x, py - 62, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(pp.x - 12, py - 74, 24, 8);
        }
      }

      // Canvas HUD
      ctx.fillStyle = '#070b17cc';
      ctx.fillRect(14, 14, 182, 26);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`META: ${Math.min(100, Math.round((dist / cfg.goalDist) * 100))}% · ${Math.round(dist)}m`, 22, 31);

      if (shieldTimer > 0) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillText(`ESCUDO ${Math.ceil(shieldTimer)}s`, 14, 58);
      }
      if (magnetTimer > 0) {
        ctx.fillStyle = '#e879f9';
        ctx.fillText(`ÍMAN ${Math.ceil(magnetTimer)}s`, shieldTimer > 0 ? 110 : 14, 58);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', kd);
    };
  }, [cfg, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#070b18]">
        <canvas
          ref={canvasRef}
          width={680}
          height={380}
          onPointerDown={(e) => {
            touchStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const start = touchStartRef.current;
            touchStartRef.current = null;
            if (!start) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
            if (Math.abs(dx) > Math.abs(dy)) {
              changeLane(dx > 0 ? 1 : -1);
            } else {
              if (dy < 0) triggerJump();
              else triggerRoll();
            }
          }}
          className="block h-auto w-full touch-none select-none"
        />
      </div>
      <div className="grid grid-cols-4 gap-2">
        <button type="button" onPointerDown={() => changeLane(-1)} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-[#16203d] text-xs font-bold text-white"><ChevronLeft className="h-5 w-5" /> Esq.</button>
        <button type="button" onPointerDown={triggerJump} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-violet-600 text-xs font-bold text-white"><ArrowUp className="h-4 w-4" /> Saltar</button>
        <button type="button" onPointerDown={triggerRoll} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-blue-600 text-xs font-bold text-white"><ArrowDown className="h-4 w-4" /> Rolar</button>
        <button type="button" onPointerDown={() => changeLane(1)} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-[#16203d] text-xs font-bold text-white">Dir. <ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
}
