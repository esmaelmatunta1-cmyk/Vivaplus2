import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, Heart, Image as ImageIcon, Music, Newspaper, Pause, Play, Trash2, Video } from 'lucide-react';
import type { FavoriteItem } from '../types';
import type { TranslationDict } from '../i18n/translations';

interface Props {
  favorites: FavoriteItem[];
  t: TranslationDict;
  onBack: () => void;
  onRemoveFavorite: (id: string) => void;
}

type KindFilter = 'all' | FavoriteItem['kind'];

function safeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '#';
  } catch {
    return '#';
  }
}

export function FavoritesScreen({ favorites, t, onBack, onRemoveFavorite }: Props) {
  const [filter, setFilter] = useState<KindFilter>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const visible = useMemo(
    () => (filter === 'all' ? favorites : favorites.filter((f) => f.kind === filter)),
    [favorites, filter],
  );

  const toggleAudio = (item: FavoriteItem) => {
    const el = audioRef.current;
    if (!el || !item.previewUrl) return;
    if (playingId === item.id) {
      el.pause();
      setPlayingId(null);
      return;
    }
    el.src = safeUrl(item.previewUrl);
    el.play().then(() => setPlayingId(item.id)).catch(() => setPlayingId(null));
  };

  const tabs: { id: KindFilter; label: string }[] = [
    { id: 'all', label: `Todos (${favorites.length})` },
    { id: 'video', label: 'Vídeos' },
    { id: 'music', label: 'Músicas' },
    { id: 'news', label: 'Notícias' },
    { id: 'photo', label: 'Fotos' },
  ];

  const kindIcon = (k: FavoriteItem['kind']) => {
    if (k === 'video') return <Video className="h-3.5 w-3.5 text-rose-300" />;
    if (k === 'music') return <Music className="h-3.5 w-3.5 text-violet-300" />;
    if (k === 'news') return <Newspaper className="h-3.5 w-3.5 text-sky-300" />;
    return <ImageIcon className="h-3.5 w-3.5 text-emerald-300" />;
  };

  return (
    <div className="screen-enter space-y-6">
      <audio ref={audioRef} onEnded={() => setPlayingId(null)} className="hidden" />

      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">Os Meus Favoritos</h1>
          <p className="text-sm text-slate-300">Vídeos reais, músicas, notícias e fotos guardados no teu dispositivo.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setFilter(tb.id)}
            className={`h-9 rounded-xl px-3.5 text-xs font-bold ${filter === tb.id ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'}`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0f162b] p-10 text-center space-y-2">
          <Heart className="mx-auto h-8 w-8 text-slate-500" />
          <p className="text-sm font-semibold text-white">Ainda não tens favoritos nesta categoria.</p>
          <p className="text-xs text-slate-400">Toca no coração em qualquer vídeo, música, notícia ou foto real para guardar aqui.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="favorites-grid">
          {visible.map((item) => {
            const href = safeUrl(item.url);
            const isPlaying = playingId === item.id;
            return (
              <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
                {item.thumbnailUrl && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#070b17]">
                    <img src={safeUrl(item.thumbnailUrl)} alt={item.title} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300">
                    {kindIcon(item.kind)} <span className="capitalize">{item.kind === 'news' ? 'Notícia' : item.kind === 'music' ? 'Música' : item.kind === 'photo' ? 'Foto' : 'Vídeo'}</span>
                  </div>
                  <h2 className="mt-1 font-display text-sm font-bold text-white line-clamp-2">{item.title}</h2>
                  <p className="mt-0.5 flex-1 text-xs text-slate-400 line-clamp-2">{item.subtitle}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-1.5">
                      {item.previewUrl && (
                        <button type="button" onClick={() => toggleAudio(item)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-violet-600 px-2.5 text-xs font-bold text-white">
                          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                          {isPlaying ? 'Pausa' : 'Ouvir'}
                        </button>
                      )}
                      {item.previewUrl && (
                        <a href={safeUrl(item.previewUrl)} download className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10" aria-label="Baixar">
                          <Download className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {href !== '#' && (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#16203d] px-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10">
                          Abrir <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <button type="button" onClick={() => onRemoveFavorite(item.id)} aria-label="Remover dos favoritos" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-rose-300 hover:bg-rose-500/20">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
