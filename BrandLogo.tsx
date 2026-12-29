import type { ThemeAccent } from '../types';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  accent?: ThemeAccent;
}

export function BrandLogo({ size = 'md', accent = 'gold' }: BrandLogoProps) {
  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-16 w-16' : 'h-9 w-9';
  const isGold = accent === 'gold';
  const gradId = isGold ? 'vivaGoldGrad' : 'vivaVioletGrad';
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dims} shrink-0 ${isGold ? 'drop-shadow-[0_0_10px_rgba(250,204,21,0.45)]' : ''}`}
      aria-hidden="true"
    >
      <defs>
        {isGold ? (
          <linearGradient id={gradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
        ) : (
          <linearGradient id={gradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        )}
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${gradId})`} />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="white" strokeOpacity={isGold ? '0.45' : '0.22'} strokeWidth="1.5" />
      <path d="M9.5 13L15.4 27H18.4L24.3 13H20.8L16.9 22.8L13 13H9.5Z" fill={isGold ? '#09090b' : '#FFFFFF'} />
      <path d="M27.8 14.5V18.2H24.1V20.8H27.8V24.5H30.4V20.8H34.1V18.2H30.4V14.5H27.8Z" fill={isGold ? '#09090b' : '#FFFFFF'} />
    </svg>
  );
}
