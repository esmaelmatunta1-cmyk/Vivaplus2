import type { GameCode } from '../types';

type ArtworkVariant =
  | GameCode
  | 'baterias'
  | 'telescopio'
  | 'educacao'
  | 'energia'
  | 'musica_arte'
  | 'desporto_estadio'
  | 'classico'
  | 'estadio'
  | 'trofeu';

interface ArtworkCardProps {
  variant: ArtworkVariant;
  className?: string;
  label: string;
}

const GAME_ACCENTS: Partial<Record<ArtworkVariant, { bg1: string; bg2: string; accent: string; glyph: string }>> = {
  runner: { bg1: '#0c1638', bg2: '#7c3aed', accent: '#fde047', glyph: '🏃' },
  acao: { bg1: '#1a0a2e', bg2: '#5b21b6', accent: '#f472b6', glyph: '⚡' },
  corrida: { bg1: '#050b1f', bg2: '#1d4ed8', accent: '#38bdf8', glyph: '🏎' },
  tiro: { bg1: '#230715', bg2: '#7f1d1d', accent: '#fb7185', glyph: '🎯' },
  futebol: { bg1: '#052017', bg2: '#15803d', accent: '#86efac', glyph: '⚽' },
  luta: { bg1: '#22091c', bg2: '#6b21a8', accent: '#fb923c', glyph: '🥊' },
  zumbi: { bg1: '#0c1f10', bg2: '#3f1d5c', accent: '#4ade80', glyph: '☣' },
  guerra: { bg1: '#131826', bg2: '#475569', accent: '#facc15', glyph: '✈' },
  memoria: { bg1: '#10132e', bg2: '#312e81', accent: '#a78bfa', glyph: '★' },
  puzzle: { bg1: '#0d152e', bg2: '#1e3a8a', accent: '#60a5fa', glyph: '⊞' },
  cobrinha: { bg1: '#071a1a', bg2: '#134e4a', accent: '#34d399', glyph: '≈' },
  alvo: { bg1: '#1f0d1b', bg2: '#4c1d95', accent: '#fb7185', glyph: '◎' },
  numero: { bg1: '#0f162b', bg2: '#3730a3', accent: '#fde047', glyph: '7' },
  palavras: { bg1: '#111633', bg2: '#4c1d95', accent: '#c4b5fd', glyph: 'Az' },
  calculo: { bg1: '#0e132c', bg2: '#1d4ed8', accent: '#93c5fd', glyph: '±' },
  xadrez: { bg1: '#0b1020', bg2: '#2e1065', accent: '#e9d5ff', glyph: '♛' },
  damas: { bg1: '#120d1f', bg2: '#451a03', accent: '#fbbf24', glyph: '◉' },
  cartas: { bg1: '#081726', bg2: '#1e3a8a', accent: '#f472b6', glyph: '♠' },
  blocos: { bg1: '#0b1124', bg2: '#4338ca', accent: '#38bdf8', glyph: '▦' },
};

export function ArtworkCard({ variant, className = 'w-full h-full', label }: ArtworkCardProps) {
  const gameCfg = GAME_ACCENTS[variant];
  if (gameCfg) {
    const gradId = `g-${variant}`;
    return (
      <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="400" y2="240" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={gameCfg.bg1} />
            <stop offset="100%" stopColor={gameCfg.bg2} />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill={`url(#${gradId})`} />
        <path d="M-20 220 L140 20 L185 20 L25 220 Z" fill={gameCfg.accent} fillOpacity="0.08" />
        <circle cx="330" cy="48" r="98" fill={gameCfg.accent} fillOpacity="0.18" />
        <circle cx="64" cy="192" r="76" fill="#2563eb" fillOpacity="0.16" />
        <rect x="134" y="54" width="132" height="132" rx="30" fill="#070b17" fillOpacity="0.52" stroke={gameCfg.accent} strokeOpacity="0.55" strokeWidth="3" />
        <text x="200" y="138" textAnchor="middle" fill={gameCfg.accent} fontSize="60" fontWeight="800" fontFamily="Plus Jakarta Sans, system-ui, sans-serif">
          {gameCfg.glyph}
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 240" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
      {variant === 'baterias' && (
        <>
          <rect width="400" height="240" fill="#131636" />
          <circle cx="310" cy="60" r="95" fill="#7c3aed" fillOpacity="0.25" />
          <rect x="96" y="72" width="196" height="96" rx="18" fill="#0b1124" stroke="#8b5cf6" strokeWidth="3" />
          <rect x="292" y="102" width="14" height="36" rx="5" fill="#8b5cf6" />
          <rect x="114" y="90" width="38" height="60" rx="8" fill="#7c3aed" />
          <rect x="162" y="90" width="38" height="60" rx="8" fill="#6366f1" />
          <rect x="210" y="90" width="38" height="60" rx="8" fill="#3b82f6" />
          <path d="M268 92L252 122H265L259 148L280 116H266L268 92Z" fill="#fde68a" />
        </>
      )}
      {variant === 'telescopio' && (
        <>
          <rect width="400" height="240" fill="#0a1230" />
          <circle cx="210" cy="118" r="56" fill="#8b5cf6" fillOpacity="0.24" />
          <ellipse cx="210" cy="118" rx="112" ry="30" transform="rotate(-18 210 118)" stroke="#c4b5fd" strokeWidth="2.5" strokeOpacity="0.7" />
          <circle cx="210" cy="118" r="20" fill="#e0e7ff" />
          <circle cx="210" cy="118" r="10" fill="#7c3aed" />
        </>
      )}
      {variant === 'educacao' && (
        <>
          <rect width="400" height="240" fill="#0d1530" />
          <circle cx="330" cy="190" r="95" fill="#2563eb" fillOpacity="0.22" />
          <rect x="108" y="64" width="184" height="118" rx="14" fill="#162142" stroke="#60a5fa" strokeOpacity="0.45" strokeWidth="2" />
          <path d="M136 96H226" stroke="#c4b5fd" strokeWidth="6" strokeLinecap="round" />
          <path d="M136 118H264" stroke="#94a3b8" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
          <circle cx="256" cy="96" r="12" fill="#8b5cf6" />
        </>
      )}
      {variant === 'energia' && (
        <>
          <rect width="400" height="240" fill="#081326" />
          <circle cx="290" cy="68" r="46" fill="#f59e0b" fillOpacity="0.85" />
          <polygon points="72,188 148,128 288,128 242,188" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
        </>
      )}
      {variant === 'musica_arte' && (
        <>
          <rect width="400" height="240" fill="#110e2a" />
          {[100, 128, 156, 184, 212, 240, 268, 296].map((x, i) => {
            const h = [48, 86, 126, 70, 138, 96, 60, 108][i];
            return <rect key={x} x={x} y={120 - h / 2} width="14" height={h} rx="7" fill={i % 2 === 0 ? '#8b5cf6' : '#3b82f6'} />;
          })}
        </>
      )}
      {(variant === 'desporto_estadio' || variant === 'classico' || variant === 'estadio' || variant === 'trofeu') && (
        <>
          <rect width="400" height="240" fill={variant === 'classico' ? '#1e1b4b' : '#0b292a'} />
          <rect x="44" y="42" width="312" height="156" rx="16" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2.5" />
          <line x1="200" y1="42" x2="200" y2="198" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2.5" />
          <circle cx="200" cy="120" r="34" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="2.5" />
          <circle cx="200" cy="120" r="7" fill="#a78bfa" />
        </>
      )}
    </svg>
  );
}
