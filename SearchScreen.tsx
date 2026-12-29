import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Globe, Loader2, Newspaper, Play, Search, Trophy, Video } from 'lucide-react';
import type { Article, Fixture, GameItem, LanguageCode, MusicTrack, SchoolTask, ScreenId, SearchSource, SocialVideo } from '../types';
import { getLanguageOption } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { ArtworkCard } from '../components/ArtworkCard';

interface Props {
  initialQuery: string;
  language: LanguageCode;
  games: GameItem[];
  fixtures: Fixture[];
  articles: Article[];
  videos: SocialVideo[];
  tracks: MusicTrack[];
  tasks: SchoolTask[];
  t: TranslationDict;
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onStartGame: (code: GameItem['code']) => void;
  onOpenArticle: (id: string) => void;
}

const SUGGESTIONS = [
  'Real Madrid ontem',
  'Petro de Luanda hoje',
  'Basquetebol NBA resultados',
  'Apocalipse Zumbi',
  'Notícias de tecnologia hoje',
  'Vídeos futebol',
];

export function SearchScreen({
  initialQuery,
  language,
  games,
  fixtures,
  articles,
  videos,
  tracks,
  tasks,
  t,
  onBack,
  onNavigate,
  onStartGame,
  onOpenArticle,
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [webLoading, setWebLoading] = useState(false);
  const [webAnswer, setWebAnswer] = useState('');
  const [webSources, setWebSources] = useState<SearchSource[]>([]);
  const [webProvider, setWebProvider] = useState<string>('');
  const [webTime, setWebTime] = useState('');
  const [webError, setWebError] = useState('');

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const langOpt = getLanguageOption(language);
  const tr = (key: string) => (t as unknown as Record<string, string>)[key] ?? key;

  const q = query.trim().toLowerCase();

  const localResults = useMemo(() => {
    if (!q) return { fixtures: fixtures.slice(0, 4), articles: articles.slice(0, 3), games: games.slice(0, 4), videos: videos.slice(0, 3), tracks: tracks.slice(0, 2), tasks: tasks.slice(0, 2) };
    const tokens = q.split(/\s+/).filter(Boolean);
    const matches = (hay: string) => tokens.every((tk) => hay.toLowerCase().includes(tk));

    return {
      fixtures: fixtures.filter((f) => matches(`${f.home} ${f.away} ${f.league} ${f.sport} ${f.day} ${f.status} ${(f.scorers ?? []).join(' ')} ${f.venue ?? ''}`)),
      articles: articles.filter((a) => matches(`${a.title} ${a.category} ${a.summary} ${a.publishedLabel}`)),
      games: games.filter((g) => matches(`${tr(g.nameKey)} ${tr(g.descKey)} ${g.category}`)),
      videos: videos.filter((v) => matches(`${v.title} ${v.creator} ${v.platform} ${v.category}`)),
      tracks: tracks.filter((m) => matches(`${m.title} ${m.genre}`)),
      tasks: tasks.filter((tk) => matches(`${tk.subject} ${tk.title}`)),
    };
  }, [q, fixtures, articles, games, videos, tracks, tasks, t]);

  const runLiveWebSearch = async (term?: string) => {
    const clean = (term ?? query).trim();
    if (!clean || webLoading) return;
    if (term) setQuery(term);
    setWebLoading(true);
    setWebError('');
    setWebAnswer('');
    setWebSources([]);
    try {
      const isSports = /futebol|basquet|jogo|golo|real|barcelona|porto|benfica|petro|nba|liverpool|city|liga|ontem|hoje/.test(clean.toLowerCase());
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, languageName: langOpt.nativeName, category: isSports ? 'desporto' : 'geral' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setWebError(data?.message || 'Não foi possível pesquisar na web agora.');
        return;
      }
      setWebAnswer(String(data.answer || ''));
      setWebSources(Array.isArray(data.sources) ? data.sources : []);
      setWebProvider(String(data.provider || ''));
      setWebTime(new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setWebError('Sem ligação à pesquisa web. Os resultados internos do VIVA+ continuam disponíveis abaixo.');
    } finally {
      setWebLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLiveWebSearch();
  };

  const totalLocal =
    localResults.fixtures.length +
    localResults.articles.length +
    localResults.games.length +
    localResults.videos.length +
    localResults.tracks.length +
    localResults.tasks.length;

  return (
    <div className="screen-enter mx-auto max-w-4xl space-y-7">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">Pesquisa VIVA+</h1>
          <p className="text-sm text-slate-300">Pesquisa instantânea no app e na web em tempo real (tipo Google).</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-white/10 bg-[#0f162b] p-4 sm:p-5">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchGlobalPlaceholder}
              aria-label="Pesquisar no VIVA+"
              autoFocus
              className="h-12 w-full rounded-xl border border-white/15 bg-[#070b17] pl-11 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={webLoading || !query.trim()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            {webLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
            Pesquisar Web
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void runLiveWebSearch(s)}
              className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1.5 text-xs text-slate-200 hover:border-violet-400/50"
            >
              {s}
            </button>
          ))}
        </div>
      </form>

      {/* Real Google Search Grounding Result */}
      {(webLoading || webAnswer || webError) && (
        <section className="space-y-3 rounded-2xl border border-violet-400/35 bg-[#121a36] p-5 sm:p-6" data-testid="web-search-result">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-300">
              <Globe className="h-4 w-4" />
              {webProvider === 'wiki_news' ? 'Wikipedia & Google Notícias em Tempo Real' : 'Resultado da Web em Tempo Real'}
            </div>
            {webTime && <span className="font-mono text-[11px] text-slate-400">{webTime}</span>}
          </div>

          {webLoading && (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-200">
              <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
              A pesquisar informação atualizada...
            </div>
          )}

          {webError && <p role="alert" className="text-sm text-rose-300">{webError}</p>}

          {webAnswer && (
            <div className="space-y-4">
              <div className="whitespace-pre-line text-sm leading-relaxed text-slate-100">{webAnswer}</div>
              {webSources.length > 0 && (
                <div className="border-t border-white/10 pt-3">
                  <div className="mb-2 text-xs font-semibold text-slate-400">Fontes verificadas:</div>
                  <div className="flex flex-wrap gap-2">
                    {webSources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#070b17] px-3 py-1.5 text-xs font-medium text-blue-300 hover:border-blue-400 hover:text-blue-200"
                      >
                        <span className="max-w-[180px] truncate">{src.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Local Instant Results */}
      <div className="space-y-6">
        <div className="text-xs font-semibold text-slate-400 tabular-nums">
          {q ? `${totalLocal} resultado(s) instantâneos no VIVA+ para "${query}"` : 'Destaques rápidos no VIVA+'}
        </div>

        {localResults.fixtures.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-white"><Trophy className="h-4 w-4 text-emerald-400" /> Desporto</h2>
              <button type="button" onClick={() => onNavigate('desporto')} className="text-xs font-semibold text-violet-300 hover:underline">Ver tudo</button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {localResults.fixtures.map((f) => (
                <article key={f.id} className="rounded-xl border border-white/10 bg-[#0f162b] p-4">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{f.day} · {f.league} ({f.sport})</span>
                    <span className={f.status === 'Em direto' ? 'font-bold text-emerald-400' : 'text-violet-300'}>{f.timeLabel}</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-sm font-bold text-white">
                    <span>{f.home}</span>
                    <span className="rounded-lg bg-[#070b17] px-2.5 py-1 font-mono text-violet-300 tabular-nums">{f.score}</span>
                    <span className="text-right">{f.away}</span>
                  </div>
                  {f.scorers && f.scorers.length > 0 && (
                    <p className="mt-2 text-[11px] text-slate-400">Marcadores: {f.scorers.join(', ')}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {localResults.games.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-white">Jogos de Ação</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {localResults.games.map((g) => (
                <div key={g.code} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0f162b] p-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg"><ArtworkCard variant={g.artworkKey} label={tr(g.nameKey)} /></div>
                    <div className="min-w-0">
                      <div className="truncate font-bold text-white text-sm">{tr(g.nameKey)}</div>
                      <div className="text-xs text-violet-300">{g.category}</div>
                    </div>
                  </div>
                  <button type="button" onClick={() => onStartGame(g.code)} className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white">
                    <Play className="h-3 w-3 fill-current" /> {t.play}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {localResults.videos.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-white"><Video className="h-4 w-4 text-rose-400" /> Vídeos</h2>
              <button type="button" onClick={() => onNavigate('videos')} className="text-xs font-semibold text-violet-300 hover:underline">Abrir Vídeos</button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {localResults.videos.map((v) => (
                <button key={v.id} type="button" onClick={() => onNavigate('videos')} className="overflow-hidden rounded-xl border border-white/10 bg-[#0f162b] text-left hover:border-violet-400/50">
                  <div className="aspect-[16/9]"><ArtworkCard variant={v.artworkKey} label={v.title} /></div>
                  <div className="p-3">
                    <div className="text-[11px] font-semibold text-violet-300">{v.platform} · {v.duration}</div>
                    <div className="mt-0.5 line-clamp-2 text-xs font-bold text-white">{v.title}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {localResults.articles.length > 0 && (
          <section className="space-y-3">
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-white"><Newspaper className="h-4 w-4 text-sky-400" /> Notícias</h2>
            <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#0f162b]">
              {localResults.articles.map((a) => (
                <button key={a.id} type="button" onClick={() => onOpenArticle(a.id)} className="flex w-full items-start justify-between gap-4 p-4 text-left hover:bg-white/5">
                  <div>
                    <div className="text-[11px] text-violet-300">{a.category} · {a.publishedLabel}</div>
                    <div className="mt-0.5 font-bold text-white text-sm">{a.title}</div>
                    <p className="mt-1 text-xs text-slate-300">{a.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {totalLocal === 0 && !webAnswer && !webLoading && (
          <div className="rounded-2xl border border-white/10 bg-[#0f162b] p-8 text-center">
            <p className="text-sm text-slate-300">Sem resultados locais para "{query}".</p>
            <button type="button" onClick={() => void runLiveWebSearch()} className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white">
              <Globe className="h-4 w-4" /> Pesquisar na Web agora
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
