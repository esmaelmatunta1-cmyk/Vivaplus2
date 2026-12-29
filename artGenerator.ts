import type { ImageStyle } from '../types';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getPalette(style: ImageStyle, prompt: string, rng: () => number): string[] {
  const lower = prompt.toLowerCase();
  if (lower.includes('dourad') || lower.includes('pôr do sol') || lower.includes('sol')) {
    return ['#14102b', '#4c1d95', '#be185d', '#f59e0b', '#fde68a'];
  }
  if (lower.includes('floresta') || lower.includes('verde') || lower.includes('natureza')) {
    return ['#06161d', '#0f3d3e', '#047857', '#10b981', '#a7f3d0'];
  }
  if (lower.includes('oceano') || lower.includes('mar')) {
    return ['#050b1f', '#0f2857', '#1d4ed8', '#38bdf8', '#e0f2fe'];
  }
  switch (style) {
    case 'Futurista': return ['#060918', '#1e1b4b', '#6d28d9', '#2563eb', '#c4b5fd'];
    case 'Pintura Digital': return ['#0c1229', '#312e81', '#7c3aed', '#ec4899', '#fbcfe8'];
    case 'Realista': return ['#0a1120', '#1e293b', '#334155', '#64748b', '#e2e8f0'];
    case 'Anime': return ['#110e2d', '#4338ca', '#8b5cf6', '#38bdf8', '#fef08a'];
    case 'Geométrico': return rng() > 0.5 ? ['#0b1026', '#3b0764', '#7c3aed', '#0ea5e9', '#f8fafc'] : ['#091224', '#1d4ed8', '#6366f1', '#f43f5e', '#fde68a'];
    case 'Cinematográfico': return ['#050814', '#172554', '#1e3a8a', '#d97706', '#fef3c7'];
  }
}

export function renderProceduralArtwork(
  canvas: HTMLCanvasElement,
  prompt: string,
  style: ImageStyle,
  seed: number,
  timePhase: number = 0
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const rng = mulberry32(seed);
  const palette = getPalette(style, prompt, rng);
  const lower = prompt.toLowerCase();

  const sky = ctx.createLinearGradient(0, 0, w * 0.25, h);
  sky.addColorStop(0, palette[0]);
  sky.addColorStop(0.5, palette[1]);
  sky.addColorStop(1, palette[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Stars
  for (let i = 0; i < 65; i++) {
    const sx = (rng() * w + timePhase * (8 + (i % 5) * 4)) % w;
    const sy = rng() * h * 0.7;
    const twinkle = 0.45 + 0.5 * Math.sin(timePhase * 2 + i);
    ctx.fillStyle = `rgba(255,255,255,${0.25 + twinkle * 0.65})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.7 + rng() * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun / planet focal glow
  const sunX = w * (0.3 + rng() * 0.4) + Math.sin(timePhase * 0.7) * (timePhase ? 12 : 0);
  const sunY = h * (0.28 + rng() * 0.18) + Math.cos(timePhase * 0.6) * (timePhase ? 6 : 0);
  const sunR = Math.min(w, h) * (0.14 + rng() * 0.06);

  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.5);
  glow.addColorStop(0, palette[4] + '99');
  glow.addColorStop(0.5, palette[3] + '33');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
  ctx.fill();

  const orb = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
  orb.addColorStop(0, palette[4]);
  orb.addColorStop(1, palette[3]);
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  const isSpace =
    lower.includes('galáx') || lower.includes('galax') || lower.includes('aurora') ||
    lower.includes('espaç') || lower.includes('espac') || lower.includes('planeta');
  const isOcean = lower.includes('oceano') || lower.includes('mar');
  const isMountain = lower.includes('montanh') || lower.includes('deserto');
  const isCity = !isSpace && !isOcean && !isMountain && (lower.includes('cidade') || style === 'Futurista');

  if (isSpace) {
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(-0.28 + timePhase * 0.08);
    ctx.strokeStyle = palette[4] + '77';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, sunR * 1.9, sunR * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 80; i++) {
      const t = (i / 80) * Math.PI * 4 + timePhase * 0.3;
      const dist = (i / 80) * w * 0.35;
      ctx.fillStyle = i % 2 === 0 ? palette[4] + '99' : palette[3] + '88';
      ctx.beginPath();
      ctx.arc(sunX + Math.cos(t) * dist, sunY + Math.sin(t) * dist * 0.4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (isCity) {
    const count = 12;
    const bw = w / count;
    for (let i = 0; i < count; i++) {
      const bh = h * (0.16 + rng() * 0.32);
      const bx = i * bw - 2;
      ctx.fillStyle = palette[0];
      ctx.fillRect(bx, h - bh, bw + 4, bh);
      ctx.fillStyle = palette[4] + '99';
      for (let r = 1; r < Math.floor(bh / 14); r++) {
        if (rng() > 0.45) ctx.fillRect(bx + 8, h - bh + r * 12, 4, 5);
        if (rng() > 0.45) ctx.fillRect(bx + bw - 14, h - bh + r * 12, 4, 5);
      }
    }
  } else if (isOcean) {
    const horizon = h * 0.62;
    const sea = ctx.createLinearGradient(0, horizon, 0, h);
    sea.addColorStop(0, palette[2]);
    sea.addColorStop(1, palette[0]);
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, w, h - horizon);
    for (let y = horizon + 6; y < h; y += 8) {
      const shift = Math.sin(timePhase * 2 + y * 0.1) * 10;
      const rw = sunR * (0.5 + ((y - horizon) / (h - horizon)) * 1.4);
      ctx.fillStyle = palette[4] + '66';
      ctx.fillRect(sunX - rw / 2 + shift, y, rw, 2.5);
    }
  } else {
    [palette[1] + 'dd', palette[0]].forEach((col, ri) => {
      ctx.beginPath();
      const base = h * (0.6 + ri * 0.14);
      ctx.moveTo(0, h);
      ctx.lineTo(0, base);
      for (let i = 1; i <= 7; i++) {
        ctx.lineTo((i / 7) * w, base - rng() * h * (0.2 - ri * 0.05));
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    });
  }
}

export function createArtworkDataUrl(prompt: string, style: ImageStyle, seed: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  renderProceduralArtwork(canvas, prompt, style, seed, 0);
  return canvas.toDataURL('image/png');
}
