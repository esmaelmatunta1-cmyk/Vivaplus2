import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, Globe, Heart, Loader2, RefreshCw, RotateCcw, Search } from 'lucide-react';
import type { Article, FavoriteItem, LiveNewsItem, NewsRegion } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { ArtworkCard } from '../components/ArtworkCard';
import {
  loadSeenNewsTitles,
  mergeSeenNewsTitles,
  pickUnseenNews,
  SEEN_NEWS_STORAGE_KEY,
} from '../utils/newsFeed';

interface Props {
  articles: Article[];
  selectedArticleId: string | null;
  favorites: FavoriteItem[];
  t: TranslationDict;
  onSelectArticle: (id: string | null) => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onBack: () => void;
}

const REGIONS: { id: NewsRegion; label: string }[] = [
  { id: 'mundo', label: 'Mundo' },
  { id: 'angola', label: 'Angola' },
  { id: 'brasil', label: 'Brasil' },
  { id: 'portugal', label: 'Portugal' },
  { id: 'eua', label: 'EUA' },
  { id: 'europa', label: 'Europa' },
  { id: 'asia', label: 'Ásia' },
  { id: 'desporto', label: 'Desporto' },
];

function safeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '#';
  } catch {
    return '#';
  }
}

export function NewsScreen({ articles, selectedArticleId, favorites, t, onSelectArticle, onToggleFavorite, onBack }: Props) {
  const [tab, setTab] = useState<'live' | 'archive'>(selectedArticleId ? 'archive' : 'live');
  const [region, setRegion] = useState<NewsRegion>('mundo');
  const [query, setQuery] = useState('');
  const [liveItems, setLiveItems] = useState<LiveNewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [allSeen, setAllSeen] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [unseenRemaining, setUnseenRemaining] = useState(0);
  const lastPoolRef = useRef<LiveNewsItem[]>([]);
  const queryRef = useRef(query);
  queryRef.current = query;

  useEffect(() => {
    if (selectedArticleId) setTab('archive');
  }, [selectedArticleId]);

  const readSeen = () => {
    try {
      return loadSeenNewsTitles(window.localStorage.getItem(SEEN_NEWS_STORAGE_KEY));
    } catch {
      return [];
    }
  };

  const writeSeen = (titles: string[]) => {
    try {
      window.localStorage.setItem(SEEN_NEWS_STORAGE_KEY, JSON.stringify(titles));
    } catch {
      // Ignore storage errors
    }
  };

  const fetchLive = useCallback(async (reg: NewsRegion, q: string, manualRefresh = false) => {
    const trimmed = q.trim();
    const allowRepeats = trimmed.length > 0;
    setIsSearchMode(allowRepeats);
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ region: reg });
      if (trimmed) params.set('q', trimmed);

      const livePromise = fetch(`/api/news/live?${params.toString()}`).then(async (r) => ({
        ok: r.ok,
        data: await r.json().catch(() => ({})),
      }));

      // Blend real HD cover-photo news when browsing Mundo without a search query
      const coversPromise = reg === 'mundo' && !trimmed
        ? fetch(manualRefresh ? '/api/news/covers?refresh=1' : '/api/news/covers')
            .then(async (r) => (r.ok ? ((await r.json().catch(() => ({}))) as { items?: LiveNewsItem[] }).items ?? [] : []))
            .catch(() => [] as LiveNewsItem[])
        : Promise.resolve([] as LiveNewsItem[]);

      const [liveRes, coverItems] = await Promise.all([livePromise, coversPromise]);
      if (!liveRes.ok && coverItems.length === 0) {
        setError(liveRes.data?.message || 'Não foi possível carregar notícias internacionais agora.');
        setLiveItems([]);
        setAllSeen(false);
        return;
      }

      const rawLive: LiveNewsItem[] = Array.isArray(liveRes.data?.items) ? liveRes.data.items : [];
      const mergedPool: LiveNewsItem[] = [...coverItems, ...rawLive];
      lastPoolRef.current = mergedPool;

      const seen = readSeen();
      const picked = pickUnseenNews(mergedPool, seen, allowRepeats ? 24 : 9, allowRepeats);
      setLiveItems(picked.visible);
      setAllSeen(picked.allSeen);
      setUnseenRemaining(picked.unseenRemaining);

      if (!allowRepeats && picked.newlySeen.length > 0) {
        writeSeen(mergeSeenNewsTitles(seen, picked.newlySeen));
      }
    } catch {
      setError('Sem ligação às notícias em tempo real.');
      setLiveItems([]);
      setAllSeen(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== 'live') return;
    void fetchLive(region, '');
    const onVisibility = () => {
      if (!document.hidden && !queryRef.current.trim()) {
        void fetchLive(region, '', false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [region, tab, fetchLive]);

  const handleShowSeenAgain = () => {
    writeSeen([]);
    setAllSeen(false);
    if (lastPoolRef.current.length > 0) {
      const picked = pickUnseenNews(lastPoolRef.current, [], 9, false);
      setLiveItems(picked.visible);
      setUnseenRemaining(picked.unseenRemaining);
      if (picked.newlySeen.length > 0) {
        writeSeen(picked.newlySeen);
      }
    } else {
      void fetchLive(region, query, true);
    }
  };

  const selected = useMemo(() => articles.find((a) => a.id === selectedArticleId) ?? null, [articles, selectedArticleId]);

  const isFav = (id: string) => favorites.some((f) => f.id === `news-${id}`);

  if (selected) {
    return (
      <div className="screen-enter mx-auto max-w-3xl space-y-6">
        <button type="button" onClick={() => onSelectArticle(null)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" /> {t.backToNews}
        </button>
        <article className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
          <div className="aspect-[16/8] w-full bg-[#070b17]"><ArtworkCard variant={selected.artworkKey} label={selected.title} /></div>
          <div className="space-y-4 p-6 sm:p-8">
            <div className="text-xs text-slate-400"><span className="text-violet-300">{selected.category}</span> · {selected.publishedLabel} · {selected.readMinutes} min · Leitura offline</div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{selected.title}</h1>
            <p className="text-base font-medium text-slate-200">{selected.summary}</p>
            <div className="space-y-3 border-t border-white/10 pt-4 text-base text-slate-300 leading-relaxed">
              {selected.body.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="screen-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">Pesquisa Internacional & Notícias</h1>
            <p className="text-sm text-slate-300">Manchetes reais de Angola, Brasil, Portugal, EUA, Europa e Ásia.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/15 bg-[#0f162b] p-1">
            <button type="button" onClick={() => setTab('live')} className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'live' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
              Em Direto
            </button>
            <button type="button" onClick={() => setTab('archive')} className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'archive' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
              Arquivo Offline
            </button>
          </div>
        </div>
      </div>

      {tab === 'live' && (
        <div className="space-y-5">
          <form onSubmit={(e) => { e.preventDefault(); void fetchLive(region, query, false); }} className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[220px] max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Pesquisar notícia internacional (pode repetir notícias já vistas)..."
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0f162b] pl-10 pr-4 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button type="submit" className="h-11 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500">
              Pesquisar
            </button>
          </form>

          <button
            type="button"
            data-testid="news-refresh-btn"
            disabled={loading}
            onClick={() => void fetchLive(region, query, true)}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 text-sm font-extrabold text-slate-950 transition-colors hover:bg-amber-300 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'A carregar notícias novas...' : 'ATUALIZAR — Ver Notícias Novas'}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              {isSearchMode
                ? 'Modo pesquisa ativo: resultados podem repetir notícias já vistas.'
                : `Sem repetir notícias que já viste · atualiza sozinho ao voltar ao app${unseenRemaining > 0 ? ` · ${unseenRemaining} novas por ver` : ''}.`}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => { setRegion(r.id); setQuery(''); }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold ${region === r.id ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'}`}
              >
                <Globe className="h-3.5 w-3.5" /> {r.label}
              </button>
            ))}
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0f162b] py-14 text-sm text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-amber-400" /> A carregar manchetes reais de {REGIONS.find((r) => r.id === region)?.label}...
            </div>
          )}

          {!loading && error && (
            <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-sm text-rose-200">{error}</div>
          )}

          {!loading && !error && allSeen && (
            <div data-testid="news-all-seen" className="flex flex-col items-center gap-3 rounded-2xl border border-amber-400/25 bg-[#0f162b] px-5 py-10 text-center">
              <p className="font-display text-lg font-bold text-white">Já viste todas as notícias novas desta secção!</p>
              <p className="max-w-md text-xs text-slate-300">
                Pesquisa um tema acima para ver notícias repetidas ou espera 5 minutos por novas manchetes.
              </p>
              <button
                type="button"
                data-testid="news-reset-seen-btn"
                onClick={handleShowSeenAgain}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-bold text-white hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Mostrar notícias já vistas
              </button>
            </div>
          )}

          {!loading && !error && !allSeen && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="live-news-grid">
              {liveItems.map((item) => {
                const fav = isFav(item.id);
                return (
                  <article key={item.id} className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] transition-colors hover:border-amber-400/45">
                    {item.imageUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-[#070b17]">
                        <img src={safeUrl(item.imageUrl)} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div className="p-5 pb-0">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                        <span className="font-semibold text-amber-300 truncate">{item.source}</span>
                        <span className="shrink-0">{item.publishedLabel}</span>
                      </div>
                      <h2 className="mt-2 font-display text-base font-bold leading-snug text-white">{item.title}</h2>
                      {item.description && <p className="mt-1.5 text-xs text-slate-300 line-clamp-2">{item.description}</p>}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite({
                          id: `news-${item.id}`,
                          kind: 'news',
                          title: item.title,
                          subtitle: `${item.source} · ${item.region}`,
                          url: safeUrl(item.url),
                          savedAt: new Date().toISOString().slice(0, 10),
                        })}
                        className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${fav ? 'bg-rose-500/20 text-rose-300' : 'bg-[#16203d] text-slate-200 hover:bg-white/10'}`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Salvo' : 'Salvar'}
                      </button>
                      <a
                        href={safeUrl(item.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white hover:bg-violet-500"
                      >
                        Ler <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'archive' && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <button key={a.id} type="button" onClick={() => onSelectArticle(a.id)} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] text-left hover:border-violet-400/50">
              <div className="aspect-[16/10] w-full bg-[#070b17]"><ArtworkCard variant={a.artworkKey} label={a.title} className="h-full w-full transition-transform group-hover:scale-[1.03]" /></div>
              <div className="flex flex-1 flex-col p-5">
                <div className="text-xs text-slate-400"><span className="text-violet-300">{a.category}</span> · {a.publishedLabel}</div>
                <h2 className="mt-1.5 font-display text-base font-bold text-white">{a.title}</h2>
                <p className="mt-2 flex-1 text-sm text-slate-300">{a.summary}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
