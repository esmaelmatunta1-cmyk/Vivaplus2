import { useEffect, useRef, useState } from 'react';
import type { ActionGameProps } from './ActionGame';
import { playSfx } from '../../utils/audioEngine';

const DIFF = {
  easy: { gkSpeed: 125, wall: false, shots: 6, mult: 1 },
  medium: { gkSpeed: 195, wall: false, shots: 6, mult: 1.5 },
  hard: { gkSpeed: 265, wall: true, shots: 6, mult: 2.2 },
  extreme: { gkSpeed: 340, wall: true, shots: 6, mult: 3.2 },
};

export function FootballGame({ paused, difficulty, onAddPoints, onLivesChange, onStatusChange, onComplete }: ActionGameProps) {
  const cfg = DIFF[difficulty];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [banner, setBanner] = useState('Clica/toca na baliza para rematar!');
  const [power, setPower] = useState(75);
  const stateRef = useRef({ goals: 0, taken: 0, flying: false, ballX: 340, ballY: 326, targetX: 340, targetY: 110, progress: 0, gkX: 340, gkDir: 1, scored: false });

  useEffect(() => {
    onLivesChange?.(cfg.shots, cfg.shots);
    onStatusChange('Golos', `0/${cfg.shots}`);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    let rafId = 0;
    let last = performance.now();
    let over = false;
    const s = stateRef.current;
    s.goals = 0; s.taken = 0; s.flying = false; s.ballX = W / 2; s.ballY = H - 46; s.gkX = W / 2;

    const shoot = (tx: number, ty: number) => {
      if (pausedRef.current || over || s.flying) return;
      s.flying = true;
      s.targetX = Math.max(120, Math.min(W - 120, tx));
      s.targetY = Math.max(58, Math.min(182, ty));
      s.progress = 0;
      playSfx('shoot');
    };

    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      shoot(((e.clientX - rect.left) / rect.width) * W, ((e.clientY - rect.top) / rect.height) * H);
    };
    canvas.addEventListener('pointerdown', onDown);

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && !over) {
        s.gkX += s.gkDir * cfg.gkSpeed * dt;
        if (s.gkX < 175 || s.gkX > W - 175) s.gkDir *= -1;

        if (s.flying) {
          s.progress += dt * (1.8 + (power / 100) * 1.4);
          const p = Math.min(1, s.progress);
          const curve = Math.sin(p * Math.PI) * 24;
          s.ballX = W / 2 + (s.targetX - W / 2) * p + curve * 0.25;
          s.ballY = (H - 46) + (s.targetY - (H - 46)) * p;

          // Goalkeeper dives toward shot
          s.gkX += (s.targetX - s.gkX) * dt * (difficulty === 'extreme' ? 4.8 : difficulty === 'hard' ? 3.5 : 2.1);

          if (p >= 1) {
            s.flying = false;
            s.taken += 1;
            const hitWall = cfg.wall && s.targetY > 142 && Math.abs(s.targetX - W / 2) < 58;
            const saved = Math.abs(s.targetX - s.gkX) < (difficulty === 'extreme' ? 52 : difficulty === 'hard' ? 44 : 36);
            if (!hitWall && !saved) {
              s.goals += 1;
              playSfx('goal');
              setBanner('GOOOLOOO!!');
              onAddPoints(Math.round(100 * cfg.mult));
            } else {
              playSfx('crowd');
              setBanner(hitWall ? 'Bateu na barreira!' : 'Defesa do guarda-redes!');
            }
            onLivesChange?.(Math.max(0, cfg.shots - s.taken), cfg.shots);
            onStatusChange('Golos', `${s.goals}/${cfg.shots}`);

            if (s.taken >= cfg.shots) {
              over = true;
              const win = s.goals >= Math.ceil(cfg.shots * 0.5);
              playSfx(win ? 'win' : 'gameover');
              onComplete(win, win ? `Campeão! Marcaste ${s.goals} em ${cfg.shots} remates!` : `Marcaste ${s.goals} em ${cfg.shots}. Tenta de novo!`);
            } else {
              window.setTimeout(() => { s.ballX = W / 2; s.ballY = H - 46; }, 420);
            }
          }
        }
      }

      // Stadium field
      const grass = ctx.createLinearGradient(0, 140, 0, H);
      grass.addColorStop(0, '#0f5132');
      grass.addColorStop(1, '#062c1b');
      ctx.fillStyle = '#070b18'; ctx.fillRect(0, 0, W, 160);
      ctx.fillStyle = grass; ctx.fillRect(0, 160, W, H - 160);

      // Goal net
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 6;
      ctx.strokeRect(110, 48, W - 220, 138);
      ctx.strokeStyle = '#ffffff25'; ctx.lineWidth = 1;
      for (let x = 130; x < W - 110; x += 24) { ctx.beginPath(); ctx.moveTo(x, 48); ctx.lineTo(x, 186); ctx.stroke(); }
      for (let y = 72; y < 186; y += 22) { ctx.beginPath(); ctx.moveTo(110, y); ctx.lineTo(W - 110, y); ctx.stroke(); }

      // Optional defender wall on Hard / Extreme
      if (cfg.wall) {
        for (const ox of [-36, 0, 36]) {
          ctx.fillStyle = '#3b82f6'; ctx.fillRect(W / 2 + ox - 12, 138, 24, 52);
          ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(W / 2 + ox, 130, 9, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Goalkeeper
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(s.gkX - 18, 122, 36, 56);
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(s.gkX, 112, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.gkX - 24, 132, 8, 0, Math.PI * 2); ctx.arc(s.gkX + 24, 132, 8, 0, Math.PI * 2); ctx.fill();

      // Ball
      const ballR = s.flying ? 18 - s.progress * 6 : 18;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s.ballX, s.ballY, ballR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => { window.cancelAnimationFrame(rafId); canvas.removeEventListener('pointerdown', onDown); };
  }, [cfg, difficulty, power, onAddPoints, onLivesChange, onStatusChange, onComplete]);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#070b18]">
        <canvas ref={canvasRef} width={680} height={370} className="block h-auto w-full cursor-crosshair touch-none" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b1124] px-4 py-3">
        <span className="text-sm font-bold text-emerald-300">{banner}</span>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          Força <input type="range" min="45" max="100" value={power} onChange={(e) => setPower(Number(e.target.value))} className="w-24 accent-emerald-500" /> <span className="font-mono text-white">{power}%</span>
        </label>
      </div>
    </div>
  );
}
