import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ExternalLink, Heart, Loader2, Music2, Play, Plus, RefreshCw,
  RotateCcw, Search, Share2, X,
} from 'lucide-react';
import type { FavoriteItem, SocialVideo, VideoPlatform } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { sanitizeExternalUrl } from '../utils/mediaStudio';
import {
  loadSeenVideoIds,
  mergeSeenVideoIds,
  nextTopicIndex,
  pickUnseenVideos,
  SEEN_TT_STORAGE_KEY,
  SEEN_YT_STORAGE_KEY,
  TIKTOK_TOPIC_QUERIES,
} from '../utils/videoFeed';

interface Props {
  videos: SocialVideo[];
  favorites: FavoriteItem[];
  t: TranslationDict;
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onAddVideo: (video: SocialVideo) => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const CATEGORIES = ['Tendências', 'Desporto', 'Notícias', 'Música', 'Tech & Ciência'] as const;

const TIKTOK_TRENDS = [
  { label: 'Tendências Angola', url: 'https://www.tiktok.com/search?q=angola%20viral' },
  { label: 'Futebol & Golos', url: 'https://www.tiktok.com/search?q=futebol%20golos%20hoje' },
  { label: 'Kizomba & Afro House', url: 'https://www.tiktok.com/search?q=kizomba%20afro%20house' },
  { label: 'Kuduro & Dança', url: 'https://www.tiktok.com/search?q=kuduro%20danca' },
  { label: 'Amapiano Hits', url: 'https://www.tiktok.com/search?q=amapiano%20viral' },
];

function parseYouTubeEmbed(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.slice(1);
      return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? `https://www.youtube.com/embed/${id}` : undefined;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[A-Za-z0-9_-]{6,20}$/.test(v)) return `https://www.youtube.com/embed/${v}`;
      const m = u.pathname.match(/\/(embed|shorts)\/([A-Za-z0-9_-]{6,20})/);
      if (m?.[2]) return `https://www.youtube.com/embed/${m[2]}`;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function detectPlatform(url: string): VideoPlatform {
  const lower = url.toLowerCase();
  if (lower.includes('tiktok')) return 'TikTok';
  if (lower.includes('facebook') || lower.includes('fb.watch')) return 'Facebook';
  if (lower.includes('instagram')) return 'Instagram';
  if (lower.includes('snapchat')) return 'Snapchat';
  return 'YouTube';
}

interface LiveVideoItem {
  id: string;
  title: string;
  channel: string;
  category: string;
  thumbnailUrl: string;
  views: string;
  viewCount: number;
  duration: string;
  publishedLabel: string;
  url: string;
  embedUrl: string;
  source: 'youtube_api' | 'youtube_rss';
}

function readSeen(key: string): string[] {
  try {
    return loadSeenVideoIds(window.localStorage.getItem(key));
  } catch {
    return [];
  }
}

function writeSeen(key: string, ids: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

export function VideosScreen({
  videos: savedCustomVideos,
  favorites,
  t,
  onBack,
  onAddVideo,
  onToggleFavorite,
  onNotify,
}: Props) {
  const [category, setCategory] = useState<string>('Tendências');
  const [query, setQuery] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);
  const queryRef = useRef(query);
  queryRef.current = query;

  // YouTube rotating unseen feed
  const [ytVideos, setYtVideos] = useState<LiveVideoItem[]>([]);
  const [ytLoading, setYtLoading] = useState(true);
  const [ytError, setYtError] = useState('');
  const [ytAllSeen, setYtAllSeen] = useState(false);
  const [ytRemaining, setYtRemaining] = useState(0);
  const ytPoolRef = useRef<LiveVideoItem[]>([]);

  // TikTok & Viral clips rotating unseen feed
  const [ttVideos, setTtVideos] = useState<LiveVideoItem[]>([]);
  const [ttLoading, setTtLoading] = useState(true);
  const [ttError, setTtError] = useState('');
  const [ttAllSeen, setTtAllSeen] = useState(false);
  const [ttRemaining, setTtRemaining] = useState(0);
  const [ttTopicIdx, setTtTopicIdx] = useState(0);
  const ttPoolRef = useRef<LiveVideoItem[]>([]);
  const ttTopicIdxRef = useRef(0);
  ttTopicIdxRef.current = ttTopicIdx;

  const [activeVideo, setActiveVideo] = useState<{
    id: string;
    title: string;
    creator: string;
    platform: VideoPlatform;
    views: string;
    publishedLabel: string;
    url: string;
    embedUrl?: string;
    thumbnailUrl?: string;
  } | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const isFav = (id: string) => favorites.some((f) => f.id === `vid-${id}`);

  const applyYouTubeBatch = useCallback((pool: LiveVideoItem[], allowRepeats: boolean, showToast: boolean) => {
    const seen = readSeen(SEEN_YT_STORAGE_KEY);
    const picked = pickUnseenVideos(pool, seen, allowRepeats ? 18 : 6, allowRepeats);
    setYtVideos(picked.visible);
    setYtAllSeen(picked.allSeen);
    setYtRemaining(picked.unseenRemaining);

    if (!allowRepeats && picked.newlySeen.length > 0) {
      writeSeen(SEEN_YT_STORAGE_KEY, mergeSeenVideoIds(seen, picked.newlySeen));
    }

    if (showToast) {
      if (picked.allSeen) {
        onNotify('Já viste todos os vídeos novos do YouTube nesta categoria.', 'info');
      } else if (picked.visible.length > 0) {
        onNotify(`${picked.visible.length} vídeos novos do YouTube carregados.`, 'success');
      }
    }
  }, [onNotify]);

  const applyTikTokBatch = useCallback((pool: LiveVideoItem[], showToast: boolean) => {
    const seen = readSeen(SEEN_TT_STORAGE_KEY);
    const picked = pickUnseenVideos(pool, seen, 6, false);
    setTtVideos(picked.visible);
    setTtAllSeen(picked.allSeen);
    setTtRemaining(picked.unseenRemaining);

    if (picked.newlySeen.length > 0) {
      writeSeen(SEEN_TT_STORAGE_KEY, mergeSeenVideoIds(seen, picked.newlySeen));
    }

    if (showToast) {
      if (picked.allSeen) {
        onNotify('Já viste todos os virais desta ronda. Tenta o próximo tema!', 'info');
      } else if (picked.visible.length > 0) {
        onNotify(`${picked.visible.length} vídeos TikTok / virais novos carregados.`, 'success');
      }
    }
  }, [onNotify]);

  const fetchYouTube = useCallback(async (cat: string, searchText: string, manualRefresh = false) => {
    const trimmed = searchText.trim();
    const allowRepeats = trimmed.length > 0;
    setIsSearchMode(allowRepeats);
    setYtLoading(true);
    setYtError('');

    // Fast path: manual refresh without search cycles unseen items already in memory first
    if (manualRefresh && !allowRepeats && ytPoolRef.current.length > 0) {
      const seen = readSeen(SEEN_YT_STORAGE_KEY);
      const preview = pickUnseenVideos(ytPoolRef.current, seen, 6, false);
      if (preview.visible.length > 0) {
        applyYouTubeBatch(ytPoolRef.current, false, true);
        setYtLoading(false);
        return;
      }
    }

    try {
      const params = new URLSearchParams({ category: cat, region: 'PT' });
      if (trimmed) params.set('q', trimmed);
      const res = await fetch(`/api/youtube/videos?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setYtError(data?.message || 'Não foi possível carregar vídeos reais do YouTube agora.');
        setYtVideos([]);
        setYtAllSeen(false);
        return;
      }
      const list: LiveVideoItem[] = Array.isArray(data.videos) ? data.videos : [];
      ytPoolRef.current = list;
      applyYouTubeBatch(list, allowRepeats, manualRefresh);
    } catch {
      setYtError('Sem ligação ao servidor de vídeos. Tenta novamente.');
      setYtVideos([]);
      setYtAllSeen(false);
    } finally {
      setYtLoading(false);
    }
  }, [applyYouTubeBatch]);

  const fetchTikTokVirals = useCallback(async (topicIdx: number, manualRefresh = false) => {
    setTtLoading(true);
    setTtError('');

    // Fast path: manual refresh rotates through unseen viral clips already loaded
    if (manualRefresh && ttPoolRef.current.length > 0) {
      const seen = readSeen(SEEN_TT_STORAGE_KEY);
      const preview = pickUnseenVideos(ttPoolRef.current, seen, 6, false);
      if (preview.visible.length > 0) {
        applyTikTokBatch(ttPoolRef.current, true);
        setTtLoading(false);
        return;
      }
    }

    const q = TIKTOK_TOPIC_QUERIES[topicIdx % TIKTOK_TOPIC_QUERIES.length];
    try {
      const params = new URLSearchParams({ q, region: 'PT' });
      const res = await fetch(`/api/youtube/videos?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTtError(data?.message || 'Não foi possível carregar vídeos TikTok / virais agora.');
        setTtVideos([]);
        setTtAllSeen(false);
        return;
      }
      const list: LiveVideoItem[] = Array.isArray(data.videos) ? data.videos : [];
      ttPoolRef.current = list;
      applyTikTokBatch(list, manualRefresh);
    } catch {
      setTtError('Sem ligação aos virais do TikTok neste momento.');
      setTtVideos([]);
      setTtAllSeen(false);
    } finally {
      setTtLoading(false);
    }
  }, [applyTikTokBatch]);

  const categoryRef = useRef(category);
  categoryRef.current = category;

  // Initial load & category change
  useEffect(() => {
    void fetchYouTube(category, '');
  }, [category, fetchYouTube]);

  useEffect(() => {
    void fetchTikTokVirals(0, false);
  }, [fetchTikTokVirals]);

  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden && !queryRef.current.trim()) {
        void fetchYouTube(categoryRef.current, '', false);
        void fetchTikTokVirals(ttTopicIdxRef.current, false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [fetchYouTube, fetchTikTokVirals]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchYouTube(category, query, false);
  };

  const handleResetSeenYT = () => {
    writeSeen(SEEN_YT_STORAGE_KEY, []);
    setYtAllSeen(false);
    if (ytPoolRef.current.length > 0) {
      applyYouTubeBatch(ytPoolRef.current, false, false);
    } else {
      void fetchYouTube(category, query, false);
    }
  };

  const handleNextTikTokTopic = () => {
    const nextIdx = nextTopicIndex(ttTopicIdx);
    setTtTopicIdx(nextIdx);
    ttPoolRef.current = [];
    void fetchTikTokVirals(nextIdx, true);
  };

  const handleResetSeenTT = () => {
    writeSeen(SEEN_TT_STORAGE_KEY, []);
    setTtAllSeen(false);
    if (ttPoolRef.current.length > 0) {
      applyTikTokBatch(ttPoolRef.current, false);
    } else {
      void fetchTikTokVirals(ttTopicIdx, false);
    }
  };

  const handleShare = async (title: string, url: string) => {
    const clean = sanitizeExternalUrl(url);
    const text = `${title} — ${clean}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url: clean });
      } else {
        await navigator.clipboard.writeText(text);
        onNotify('Link copiado para partilhar.', 'success');
      }
    } catch {
      onNotify('Link pronto: ' + clean, 'info');
    }
  };

  const handleSaveFav = (v: {
    id: string;
    title: string;
    creator: string;
    url: string;
    embedUrl?: string;
    thumbnailUrl?: string;
  }) => {
    onToggleFavorite({
      id: `vid-${v.id}`,
      kind: 'video',
      title: v.title,
      subtitle: v.creator,
      url: sanitizeExternalUrl(v.url),
      embedUrl: v.embedUrl,
      thumbnailUrl: v.thumbnailUrl,
      savedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = sanitizeExternalUrl(newUrl.trim());
    if (!cleanUrl || cleanUrl === '#') {
      onNotify('Insere um link válido começando por https://', 'error');
      return;
    }
    const plat = detectPlatform(cleanUrl);
    const embedUrl = plat === 'YouTube' ? parseYouTubeEmbed(cleanUrl) : undefined;
    const item: SocialVideo = {
      id: `usr-${Date.now()}`,
      title: newTitle.trim() || `Vídeo ${plat}`,
      creator: 'Adicionado por ti',
      platform: plat,
      category: 'Guardado',
      duration: plat,
      views: 'Link próprio',
      likes: 0,
      url: cleanUrl,
      embedUrl,
      publishedLabel: 'Agora',
      source: 'user',
      artworkKey: 'musica_arte',
    };
    onAddVideo(item);
    setNewTitle('');
    setNewUrl('');
    setShowAdd(false);
    setActiveVideo({
      id: item.id,
      title: item.title,
      creator: item.creator,
      platform: item.platform,
      views: item.views,
      publishedLabel: item.publishedLabel,
      url: item.url,
      embedUrl: item.embedUrl,
    });
    onNotify(`Vídeo ${plat} adicionado.`, 'success');
  };

  const combinedCustom = savedCustomVideos.filter((v) => v.source === 'user');

  const renderVideoCard = (v: LiveVideoItem, platformBadge: 'YouTube' | 'TikTok') => {
    const fav = isFav(v.id);
    const isTT = platformBadge === 'TikTok';
    return (
      <article
        key={`${platformBadge}-${v.id}`}
        className={`group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] transition-colors ${
          isTT ? 'hover:border-cyan-400/50' : 'hover:border-red-400/50'
        }`}
      >
        <button
          type="button"
          onClick={() => setActiveVideo({
            id: v.id,
            title: v.title,
            creator: v.channel,
            platform: platformBadge,
            views: v.views,
            publishedLabel: v.publishedLabel,
            url: v.url,
            embedUrl: v.embedUrl,
            thumbnailUrl: v.thumbnailUrl,
          })}
          className="relative aspect-[16/9] w-full overflow-hidden bg-[#070b17]"
        >
          <img
            src={sanitizeExternalUrl(v.thumbnailUrl)}
            alt={v.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/15">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-transform group-hover:scale-110 ${
                isTT ? 'bg-[#00f2ea] text-slate-950' : 'bg-red-600/95 text-white'
              }`}
            >
              <Play className="h-5 w-5 fill-current pl-0.5" />
            </span>
          </div>
          <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums">
            {v.duration}
          </span>
          <span
            className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
              isTT ? 'bg-[#00f2ea] text-slate-950' : 'bg-red-600 text-white'
            }`}
          >
            {isTT ? 'TikTok Viral' : v.category}
          </span>
        </button>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-display text-sm font-bold text-white line-clamp-2">{v.title}</h3>
          <div className="mt-1 text-xs text-slate-400 truncate">
            {v.channel} · {v.views} views · {v.publishedLabel}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => handleSaveFav({
                id: v.id,
                title: v.title,
                creator: v.channel,
                url: v.url,
                embedUrl: v.embedUrl,
                thumbnailUrl: v.thumbnailUrl,
              })}
              className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                fav ? 'bg-rose-500/20 text-rose-300' : 'bg-[#16203d] text-slate-200 hover:bg-white/10'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Salvo' : 'Salvar'}
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => void handleShare(v.title, v.url)}
                aria-label="Partilhar"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
              <a
                href={sanitizeExternalUrl(v.url)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={isTT ? 'Abrir vídeo viral' : 'Abrir no YouTube'}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="screen-enter space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnVideos}</h1>
            <p className="text-sm text-slate-300">Feeds separados de YouTube e TikTok sem repetir vídeos que já viste.</p>
          </div>
        </div>
        <button type="button" onClick={() => setShowAdd((s) => !s)} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-extrabold text-slate-950 hover:bg-amber-300">
          <Plus className="h-4 w-4" /> Colar link
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddSubmit} className="grid grid-cols-1 gap-3 rounded-2xl border border-amber-400/35 bg-[#121a36] p-4 sm:grid-cols-3">
          <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Título (opcional)" className="h-11 rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-amber-400 focus:outline-none" />
          <input type="url" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." className="h-11 rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-amber-400 focus:outline-none" required />
          <button type="submit" className="h-11 rounded-xl bg-amber-400 text-sm font-extrabold text-slate-950 hover:bg-amber-300">Adicionar e ver</button>
        </form>
      )}

      {/* Inline Real Player Stage */}
      {activeVideo && (
        <section className="overflow-hidden rounded-2xl border border-amber-400/45 bg-[#0f162b]" data-testid="video-player-stage">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
            <div className="min-w-0">
              <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold ${activeVideo.platform === 'TikTok' ? 'bg-[#00f2ea] text-slate-950' : 'bg-red-600 text-white'}`}>
                {activeVideo.platform}
              </span>
              <h2 className="mt-1 truncate font-display text-base font-bold text-white">{activeVideo.title}</h2>
            </div>
            <button type="button" onClick={() => setActiveVideo(null)} aria-label="Fechar vídeo" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          {activeVideo.embedUrl ? (
            <div className="aspect-video w-full bg-black">
              <iframe
                src={activeVideo.embedUrl}
                title={activeVideo.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 bg-[#070b17] p-8 text-center">
              <p className="max-w-md text-sm text-slate-300">Abre este link diretamente no {activeVideo.platform}:</p>
              <a href={sanitizeExternalUrl(activeVideo.url)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-slate-950">
                Abrir no {activeVideo.platform} <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-slate-300">
            <span>{activeVideo.creator} · {activeVideo.views} views · {activeVideo.publishedLabel}</span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSaveFav(activeVideo)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 font-semibold ${isFav(activeVideo.id) ? 'bg-rose-500/25 text-rose-300' : 'bg-[#16203d] text-slate-200'}`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFav(activeVideo.id) ? 'fill-current' : ''}`} />
                {isFav(activeVideo.id) ? 'Guardado' : 'Favorito'}
              </button>
              <button type="button" onClick={() => void handleShare(activeVideo.title, activeVideo.url)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#16203d] px-3 font-semibold text-slate-200 hover:bg-white/10">
                <Share2 className="h-3.5 w-3.5" /> Partilhar
              </button>
              <a href={sanitizeExternalUrl(activeVideo.url)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600/25 px-3 font-semibold text-rose-200 hover:bg-red-600/35">
                Abrir YouTube <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* === 1. VÍDEOS YOUTUBE (NO-REPEAT + RED REFRESH BUTTON) === */}
      <section className="space-y-4" data-testid="yt-videos-section">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-white">
              <Play className="h-4 w-4 fill-current pl-0.5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-white">Vídeos YouTube</h2>
              <p className="text-xs text-slate-400">
                {isSearchMode
                  ? 'Modo pesquisa ativo: pode mostrar vídeos já vistos.'
                  : `Sem repetir vídeos que já viste${ytRemaining > 0 ? ` · ${ytRemaining} novos prontos` : ''}.`}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar vídeos reais do YouTube (pode repetir)..."
              className="h-11 w-full rounded-xl border border-white/15 bg-[#0f162b] pl-10 pr-4 text-sm text-white focus:border-red-500 focus:outline-none"
            />
          </div>
          <button type="submit" className="h-11 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500 shrink-0">
            Buscar
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setCategory(c); setQuery(''); }}
              className={`h-9 rounded-xl px-3.5 text-xs font-bold ${category === c ? 'bg-red-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <button
          type="button"
          data-testid="refresh-yt-videos-btn"
          disabled={ytLoading}
          onClick={() => void fetchYouTube(category, query, true)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-extrabold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${ytLoading ? 'animate-spin' : ''}`} />
          {ytLoading ? 'A carregar vídeos novos do YouTube...' : 'ATUALIZAR VÍDEOS YOUTUBE'}
        </button>

        {ytLoading && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0f162b] py-14 text-sm text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-red-400" /> A carregar vídeos reais do YouTube...
          </div>
        )}

        {!ytLoading && ytError && (
          <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
            {ytError}
          </div>
        )}

        {!ytLoading && !ytError && ytAllSeen && (
          <div data-testid="yt-all-seen" className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-[#0f162b] px-5 py-8 text-center">
            <p className="font-display text-base font-bold text-white">Já viste todos os vídeos novos do YouTube desta secção!</p>
            <p className="max-w-md text-xs text-slate-300">Muda de categoria, pesquisa um tema ou clica abaixo para rever os vídeos.</p>
            <button
              type="button"
              data-testid="yt-reset-seen-btn"
              onClick={handleResetSeenYT}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-bold text-white hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Ver já vistos
            </button>
          </div>
        )}

        {!ytLoading && !ytError && !ytAllSeen && ytVideos.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="yt-videos-grid">
            {ytVideos.map((v) => renderVideoCard(v, 'YouTube'))}
          </div>
        )}

        {!ytLoading && !ytError && !ytAllSeen && ytVideos.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#0f162b] p-8 text-center space-y-3">
            <p className="text-sm text-slate-300">Nenhum vídeo encontrado para "{query}".</p>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-5 text-xs font-bold text-white"
            >
              Pesquisar diretamente no YouTube <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </section>

      {/* === 2. VÍDEOS TIKTOK & VIRAIS (NO-REPEAT + CYAN REFRESH BUTTON) === */}
      <section className="space-y-4 border-t border-white/10 pt-8" data-testid="tt-videos-section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00f2ea] text-slate-950">
              <Music2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold text-white">Vídeos TikTok & Virais</h2>
              <p className="text-xs text-slate-400">
                Dança, comédia, futebol e música viral sem repetir{ttRemaining > 0 ? ` · ${ttRemaining} novos prontos` : ''}.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          data-testid="refresh-tt-videos-btn"
          disabled={ttLoading}
          onClick={() => void fetchTikTokVirals(ttTopicIdx, true)}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00f2ea] text-sm font-extrabold text-slate-950 transition-colors hover:bg-[#33f5ee] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${ttLoading ? 'animate-spin' : ''}`} />
          {ttLoading ? 'A carregar virais do TikTok...' : 'ATUALIZAR VÍDEOS TIKTOK'}
        </button>

        {/* Quick official TikTok search chips */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-cyan-500/25 bg-[#0c162c] px-3.5 py-2.5">
          <span className="text-xs font-bold text-cyan-300">Abrir no TikTok:</span>
          {TIKTOK_TRENDS.map((tk) => (
            <a
              key={tk.label}
              href={sanitizeExternalUrl(tk.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/25 bg-[#070b17] px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:border-cyan-400"
            >
              {tk.label} <ExternalLink className="h-2.5 w-2.5" />
            </a>
          ))}
        </div>

        {ttLoading && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0f162b] py-12 text-sm text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-cyan-400" /> A carregar vídeos virais...
          </div>
        )}

        {!ttLoading && ttError && (
          <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
            {ttError}
          </div>
        )}

        {!ttLoading && !ttError && ttAllSeen && (
          <div data-testid="tt-all-seen" className="flex flex-col items-center gap-3 rounded-2xl border border-cyan-400/25 bg-[#0f162b] px-5 py-8 text-center">
            <p className="font-display text-base font-bold text-white">Já viste todos os vídeos virais desta ronda!</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                data-testid="tt-next-topic-btn"
                onClick={handleNextTikTokTopic}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#00f2ea] px-4 text-xs font-extrabold text-slate-950 hover:bg-[#33f5ee]"
              >
                Ver próximos virais
              </button>
              <button
                type="button"
                data-testid="tt-reset-seen-btn"
                onClick={handleResetSeenTT}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-bold text-white hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Ver já vistos
              </button>
            </div>
          </div>
        )}

        {!ttLoading && !ttError && !ttAllSeen && ttVideos.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="tt-videos-grid">
            {ttVideos.map((v) => renderVideoCard(v, 'TikTok'))}
          </div>
        )}
      </section>

      {/* User-added links */}
      {combinedCustom.length > 0 && (
        <section className="space-y-3 border-t border-white/10 pt-6">
          <h2 className="font-display text-lg font-bold text-white">Links adicionados por ti</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {combinedCustom.map((cv) => (
              <div key={cv.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0f162b] p-3.5">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-amber-300">{cv.platform}</div>
                  <div className="truncate text-sm font-semibold text-white">{cv.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo({
                    id: cv.id,
                    title: cv.title,
                    creator: cv.creator,
                    platform: cv.platform,
                    views: cv.views,
                    publishedLabel: cv.publishedLabel,
                    url: cv.url,
                    embedUrl: cv.embedUrl,
                  })}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-amber-400 px-3 text-xs font-extrabold text-slate-950"
                >
                  <Play className="h-3 w-3 fill-current" /> Ver
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
