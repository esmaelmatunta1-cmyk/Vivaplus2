import { useEffect, useState } from 'react';
import { Pause, Play, Radio } from 'lucide-react';
import type { LiveNewsItem } from '../types';
import { formatTickerHeadline, sanitizeExternalUrl } from '../utils/mediaStudio';

interface NewsTickerProps {
  onOpenNews: () => void;
}

const OFFLINE_HEADLINES = [
  'Angola | Mundo | Futebol | Música — A carregar manchetes internacionais em tempo real',
];

export function NewsTicker({ onOpenNews }: NewsTickerProps) {
  const [items, setItems] = useState<LiveNewsItem[]>([]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/news/live?region=mundo');
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items.slice(0, 12));
        }
      } catch {
        // Stay gracefully on compact fallback label when offline
      }
    };
    void load();
    const interval = window.setInterval(() => { void load(); }, 5 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const hasLive = items.length > 0;
  const loopItems = hasLive ? [...items, ...items] : [];

  return (
    <div
      className="relative z-30 border-b border-rose-500/30 bg-gradient-to-r from-[#240a1d] via-[#1b0e36] to-[#0b1530]"
      data-testid="live-news-ticker"
      aria-label="Notícias do mundo em tempo real"
    >
      <div className="mx-auto flex h-8 max-w-6xl items-center gap-2 px-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenNews}
          className="inline-flex shrink-0 items-center gap-1.5 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white hover:bg-rose-500"
        >
          <Radio className="h-3 w-3" aria-hidden="true" />
          <span className="hidden sm:inline">Ao Vivo</span>
          <span className="sm:hidden">Vivo</span>
        </button>

        <div className="viva-ticker-wrap min-w-0 flex-1 overflow-hidden">
          {hasLive ? (
            <div className={`viva-ticker-track items-center gap-6 ${paused ? 'is-paused' : ''}`}>
              {loopItems.map((item, idx) => (
                <a
                  key={`${item.id}-${idx}`}
                  href={sanitizeExternalUrl(item.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-medium text-slate-100 hover:text-amber-300 transition-colors"
                >
                  {formatTickerHeadline(item.title, item.source)}
                </a>
              ))}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenNews}
              className="block w-full truncate text-left text-xs font-medium text-slate-200 hover:text-white"
            >
              {OFFLINE_HEADLINES[0]}
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {hasLive && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Retomar notícias' : 'Pausar notícias'}
              className="flex h-6 w-6 items-center justify-center rounded text-slate-300 hover:bg-white/10 hover:text-white"
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNews}
            className="hidden sm:inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold text-violet-200 hover:bg-white/10 hover:text-white"
          >
            Ver tudo
          </button>
        </div>
      </div>
    </div>
  );
}
