import { useEffect, useRef } from 'react';
import { Shield, Zap } from 'lucide-react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { aiRate: 1.35, aiDmg: 8, mult: 1 },
  medium: { aiRate: 0.9, aiDmg: 12, mult: 1.5 },
  hard: { aiRate: 0.62, aiDmg: 15, mult: 2.2 },
  extreme: { aiRate: 0.42, aiDmg: 19, mult: 3.2 },
};

export function FighterGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const ctrl = useRef({ left: false, right: false, guard: false, action: '' as '' | 'punch' | 'kick' | 'special' });

  const act = (kind: 'punch' | 'kick' | 'special') => { ctrl.current.action = kind; };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const FLOOR = H - 56;
    let rafId = 0;
    let last = performance.now();
    let over = false;
    let shake = 0;
    let aiTimer = cfg.aiRate;
    let energy = 50;

    const p = { x: 180, hp: 100, anim: 0, act: '', hit: 0 };
    const e = { x: 500, hp: 100, anim: 0, act: '', hit: 0 };

    onLivesChange?.(1, 1);
    onStatusChange('Vida', '100%');

    const kd = (ev: KeyboardEvent) => {
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') ctrl.current.left = true;
      if (ev.code === 'ArrowRight' || ev.code === 'KeyD') ctrl.current.right = true;
      if (ev.code === 'KeyS' || ev.code === 'ArrowDown') ctrl.current.guard = true;
      if (ev.code === 'KeyJ') ctrl.current.action = 'punch';
      if (ev.code === 'KeyK') ctrl.current.action = 'kick';
      if (ev.code === 'Space' || ev.code === 'KeyL') { ctrl.current.action = 'special'; ev.preventDefault(); }
    };
    const ku = (ev: KeyboardEvent) => {
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') ctrl.current.left = false;
      if (ev.code === 'ArrowRight' || ev.code === 'KeyD') ctrl.current.right = false;
      if (ev.code === 'KeyS' || ev.code === 'ArrowDown') ctrl.current.guard = false;
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && !over) {
        shake = Math.max(0, shake - dt * 30);
        p.anim = Math.max(0, p.anim - dt);
        e.anim = Math.max(0, e.anim - dt);
        p.hit = Math.max(0, p.hit - dt);
        e.hit = Math.max(0, e.hit - dt);
        energy = Math.min(100, energy + dt * 11);

        if (ctrl.current.left) p.x -= 240 * dt;
        if (ctrl.current.right) p.x += 240 * dt;
        p.x = Math.max(70, Math.min(W - 70, p.x));

        const dist = Math.abs(e.x - p.x);

        if (ctrl.current.action) {
          const a = ctrl.current.action;
          ctrl.current.action = '';
          p.act = a; p.anim = 0.22;
          if (a === 'special' && energy >= 45) {
            energy -= 45;
            playSfx('special');
            if (dist < 220) {
              e.hp = Math.max(0, e.hp - 28); e.hit = 0.2; e.x = Math.min(W - 60, e.x + 48);
              shake = 14; onAddPoints(Math.round(80 * cfg.mult));
            }
          } else if (a === 'kick') {
            playSfx('punch');
            if (dist < 118) { e.hp = Math.max(0, e.hp - 15); e.hit = 0.14; e.x = Math.min(W - 60, e.x + 24); shake = 8; onAddPoints(Math.round(35 * cfg.mult)); }
          } else if (a === 'punch') {
            playSfx('punch');
            if (dist < 98) { e.hp = Math.max(0, e.hp - 10); e.hit = 0.12; e.x = Math.min(W - 60, e.x + 14); shake = 5; onAddPoints(Math.round(25 * cfg.mult)); }
          }
        }

        // AI opponent movement & attacks
        if (dist > 82) e.x += (p.x < e.x ? -1 : 1) * (difficulty === 'extreme' ? 210 : difficulty === 'hard' ? 165 : 120) * dt;
        aiTimer -= dt;
        if (aiTimer <= 0 && dist < 115) {
          aiTimer = cfg.aiRate * (0.8 + Math.random() * 0.4);
          e.anim = 0.24; e.act = 'punch';
          const dmg = ctrl.current.guard ? Math.ceil(cfg.aiDmg * 0.25) : cfg.aiDmg;
          p.hp = Math.max(0, p.hp - dmg);
          p.hit = 0.15;
          shake = ctrl.current.guard ? 3 : 10;
          playSfx('hit');
          onStatusChange('Vida', `${p.hp}%`);
        }

        if (e.hp <= 0) {
          over = true;
          playSfx('win');
          onAddPoints(Math.round(250 * cfg.mult));
          onComplete(true, `K.O.! Venceste o duelo com ${p.hp}% de vida restante!`);
        } else if (p.hp <= 0) {
          over = true;
          playSfx('gameover');
          onComplete(false, 'Foste derrotado por K.O.! Tenta de novo!');
        }
      }

      ctx.save();
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#120826'); bg.addColorStop(1, '#2b0f3f');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#090d1c'; ctx.fillRect(0, FLOOR, W, H - FLOOR);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(0, FLOOR, W, 3);

      // Health bars
      ctx.fillStyle = '#1f2937'; ctx.fillRect(28, 22, 260, 18); ctx.fillRect(W - 288, 22, 260, 18);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(28, 22, (260 * p.hp) / 100, 18);
      ctx.fillStyle = '#fb7185'; ctx.fillRect(W - 288 + (260 * (100 - e.hp)) / 100, 22, (260 * e.hp) / 100, 18);
      // Energy
      ctx.fillStyle = '#1f2937'; ctx.fillRect(28, 46, 180, 8);
      ctx.fillStyle = '#fde047'; ctx.fillRect(28, 46, (180 * energy) / 100, 8);

      const drawFighter = (x: number, color: string, facing: number, hit: number, anim: number, actKind: string, guard: boolean) => {
        ctx.fillStyle = hit > 0 ? '#ffffff' : color;
        ctx.fillRect(x - 22, FLOOR - 96, 44, 96);
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(x, FLOOR - 114, 18, 0, Math.PI * 2); ctx.fill();
        if (guard) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x + facing * 22, FLOOR - 68, 34, -Math.PI / 2, Math.PI / 2, facing < 0); ctx.stroke();
        }
        if (anim > 0) {
          ctx.fillStyle = actKind === 'special' ? '#fde047' : '#ffffff';
          ctx.fillRect(x + facing * 18, FLOOR - 76, facing * (actKind === 'special' ? 120 : 48), actKind === 'special' ? 24 : 16);
        }
      };

      drawFighter(p.x, '#6366f1', 1, p.hit, p.anim, p.act, ctrl.current.guard);
      drawFighter(e.x, '#e11d48', -1, e.hit, e.anim, e.act, false);

      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => { window.cancelAnimationFrame(rafId); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [cfg, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#120826]">
        <canvas ref={canvasRef} width={680} height={360} className="block h-auto w-full touch-none" />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <button type="button" onPointerDown={() => { ctrl.current.left = true; }} onPointerUp={() => { ctrl.current.left = false; }} onPointerLeave={() => { ctrl.current.left = false; }} className="h-12 rounded-xl bg-[#16203d] font-bold text-white">←</button>
        <button type="button" onPointerDown={() => { ctrl.current.right = true; }} onPointerUp={() => { ctrl.current.right = false; }} onPointerLeave={() => { ctrl.current.right = false; }} className="h-12 rounded-xl bg-[#16203d] font-bold text-white">→</button>
        <button type="button" onPointerDown={() => { ctrl.current.guard = true; }} onPointerUp={() => { ctrl.current.guard = false; }} onPointerLeave={() => { ctrl.current.guard = false; }} className="inline-flex h-12 items-center justify-center gap-1 rounded-xl bg-blue-600 text-xs font-bold text-white"><Shield className="h-4 w-4" /> Defesa</button>
        <button type="button" onPointerDown={() => act('punch')} className="h-12 rounded-xl bg-violet-600 text-xs font-bold text-white">Soco (J)</button>
        <button type="button" onPointerDown={() => act('kick')} className="h-12 rounded-xl bg-fuchsia-600 text-xs font-bold text-white">Chute (K)</button>
        <button type="button" onPointerDown={() => act('special')} className="inline-flex h-12 items-center justify-center gap-1 rounded-xl bg-amber-500 text-xs font-bold text-slate-950"><Zap className="h-4 w-4" /> Especial</button>
      </div>
    </div>
  );
}
