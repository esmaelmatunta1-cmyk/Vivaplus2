import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight, BookOpen, Bot, Calculator, Calendar, CloudSun, ExternalLink, Film,
  Gamepad2, Globe, GraduationCap, Heart, Languages, MessageCircle, Mic, Music, Newspaper,
  Palette, Radio, RefreshCw, RotateCcw, Search, Settings, Trophy, Video,
} from 'lucide-react';
import type { Article, FeedPost, LiveNewsItem, ScreenId, UserAccount } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { ArtworkCard } from '../components/ArtworkCard';
import { SocialFeedSection } from '../components/SocialFeedSection';
import { sanitizeExternalUrl } from '../utils/mediaStudio';
import {
  loadSeenNewsTitles,
  mergeSeenNewsTitles,
  pickUnseenNews,
  SEEN_NEWS_STORAGE_KEY,
} from '../utils/newsFeed';

interface HomeScreenProps {
  user: UserAccount;
  articles: Article[];
  feedPosts: FeedPost[];
  t: TranslationDict;
  onNavigate: (screen: ScreenId) => void;
  onOpenArticle: (articleId: string) => void;
  onGlobalSearch: (query: string) => void;
  onAddPost: (text: string, imageUrl?: string) => void;
  onTogglePostLike: (postId: string) => void;
  onAddPostComment: (postId: string, text: string) => void;
  onDeletePost: (postId: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

export function HomeScreen({
  user,
  articles,
  feedPosts,
  t,
  onNavigate,
  onOpenArticle,
  onGlobalSearch,
  onAddPost,
  onTogglePostLike,
  onAddPostComment,
  onDeletePost,
  onNotify,
}: HomeScreenProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [coverNews, setCoverNews] = useState<LiveNewsItem[]>([]);
  const [coversLoading, setCoversLoading] = useState(false);
  const [allCoversSeen, setAllCoversSeen] = useState(false);
  const [unseenCoversCount, setUnseenCoversCount] = useState(0);
  const coverPoolRef = useRef<LiveNewsItem[]>([]);
  const didInitialLoadRef = useRef(false);
  const firstName = user.isGuest ? '' : user.name.trim().split(/\s+/)[0];
  const isGold = (user.themeAccent ?? 'gold') === 'gold';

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
      // Ignore storage quota errors
    }
  };

  const applyUnseenBatch = useCallback((pool: LiveNewsItem[], showToast: boolean) => {
    const seen = readSeen();
    const { visible, newlySeen, unseenRemaining, allSeen } = pickUnseenNews(pool, seen, 6, false);
    setCoverNews(visible);
    setUnseenCoversCount(unseenRemaining);
    setAllCoversSeen(allSeen);

    if (newlySeen.length > 0) {
      writeSeen(mergeSeenNewsTitles(seen, newlySeen));
    }

    if (showToast) {
      if (allSeen) {
        onNotify('Já viste todas as notícias novas agora. Pesquisa para rever ou espera 5 min.', 'info');
      } else if (visible.length > 0) {
        onNotify(`${visible.length} notícias novas carregadas.`, 'success');
      }
    }
  }, [onNotify]);

  const loadCoverNews = useCallback(async (manual = false) => {
    setCoversLoading(true);
    try {
      const url = manual ? '/api/news/covers?refresh=1' : '/api/news/covers';
      const res = await fetch(url);
      if (!res.ok) {
        if (manual) onNotify('Sem internet para atualizar notícias agora.', 'error');
        return;
      }
      const data = await res.json().catch(() => ({}));
      const items: LiveNewsItem[] = Array.isArray(data.items) ? data.items : [];
      if (items.length > 0) {
        coverPoolRef.current = items;
        applyUnseenBatch(items, manual);
      }
    } catch {
      if (manual) onNotify('Sem ligação para buscar notícias novas.', 'error');
    } finally {
      setCoversLoading(false);
    }
  }, [applyUnseenBatch, onNotify]);

  const handleResetSeenCovers = () => {
    writeSeen([]);
    setAllCoversSeen(false);
    if (coverPoolRef.current.length > 0) {
      applyUnseenBatch(coverPoolRef.current, false);
    } else {
      void loadCoverNews(true);
    }
  };

  useEffect(() => {
    if (!didInitialLoadRef.current) {
      didInitialLoadRef.current = true;
      void loadCoverNews(false);
    }
    // Auto-refresh world news every 5 minutes
    const timer = window.setInterval(() => { void loadCoverNews(false); }, 5 * 60 * 1000);
    // Auto-refresh unseen news when returning to the app / tab
    const onVisibility = () => {
      if (!document.hidden) {
        void loadCoverNews(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [loadCoverNews]);

  const mainButtons: Array<{ id: ScreenId; label: string; sub: string; icon: typeof Gamepad2; accent: string; wide?: boolean }> = [
    { id: 'jogos', label: t.btnGames, sub: '8 offline + 400 grátis online', icon: Gamepad2, accent: isGold ? 'bg-amber-400/20 text-amber-300' : 'bg-violet-600/25 text-violet-300' },
    { id: 'videos', label: t.btnVideos, sub: 'YouTube real & TikTok virais', icon: Video, accent: 'bg-rose-600/25 text-rose-300' },
    { id: 'musica', label: t.btnMusic, sub: 'Música real & capas oficiais', icon: Music, accent: 'bg-indigo-600/25 text-indigo-300' },
    { id: 'noticias', label: t.btnNews, sub: 'Angola & notícias do mundo', icon: Newspaper, accent: 'bg-sky-600/25 text-sky-300' },
    { id: 'desporto', label: t.btnSports, sub: t.btnSportsSub, icon: Trophy, accent: 'bg-amber-500/20 text-amber-300' },
    { id: 'chat', label: t.btnChat, sub: 'IA rápida que entende Angola', icon: Bot, accent: 'bg-purple-600/25 text-purple-300' },
    { id: 'imagem', label: t.btnImage, sub: 'IA grátis & editar tua foto', icon: Palette, accent: 'bg-blue-600/25 text-blue-300' },
    { id: 'google', label: 'Google Todo', sub: 'Pesquisa, Maps, Drive e Play', icon: Globe, accent: 'bg-emerald-600/25 text-emerald-300' },
    { id: 'conversas', label: t.btnCommunity, sub: t.btnCommunitySub, icon: MessageCircle, accent: 'bg-teal-600/25 text-teal-300', wide: true },
  ];

  const extraTools: Array<{ id: ScreenId; label: string; icon: typeof Languages }> = [
    { id: 'favoritos', label: 'Favoritos', icon: Heart },
    { id: 'escola', label: t.btnSchool, icon: GraduationCap },
    { id: 'tradutor', label: t.btnTranslator, icon: Languages },
    { id: 'voz', label: t.btnVoice, icon: Mic },
    { id: 'video', label: 'Vídeo com Fotos', icon: Film },
    { id: 'historia', label: t.btnStory, icon: BookOpen },
    { id: 'aprender', label: t.btnLearn, icon: GraduationCap },
    { id: 'calculadora', label: t.btnCalculator, icon: Calculator },
    { id: 'clima', label: t.btnWeather, icon: CloudSun },
    { id: 'calendario', label: t.btnCalendar, icon: Calendar },
    { id: 'radio', label: t.btnRadio, icon: Radio },
    { id: 'configuracoes', label: t.btnSettings, icon: Settings },
  ];

  return (
    <div className="screen-enter space-y-9">
      <section className="space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-1.5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {firstName ? `${firstName} — ${t.homeTitle}` : t.homeTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Tudo num só lugar — notícias com capa, feed social, vídeos reais, jogos, música e IA rápida.
            </p>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); onGlobalSearch(heroQuery.trim()); }}
            className="flex w-full max-w-md gap-2"
          >
            <div className="relative flex-1">
              <Search className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${isGold ? 'text-amber-300' : 'text-violet-300'}`} />
              <input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Pesquisa no VIVA+ tipo Google..."
                className="h-11 w-full rounded-full border border-white/15 bg-[#0f162b] pl-10 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className={`h-11 rounded-full px-5 text-xs font-bold shrink-0 ${
                isGold ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-violet-600 text-white hover:bg-violet-500'
              }`}
            >
              Pesquisar
            </button>
          </form>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {mainButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => onNavigate(btn.id)}
                className={`group flex rounded-2xl border bg-[#0f162b] text-left transition duration-150 hover:bg-[#16203d] active:scale-[0.98] ${
                  isGold ? 'border-white/10 hover:border-amber-400/50' : 'border-white/10 hover:border-violet-400/50'
                } ${
                  btn.wide
                    ? 'col-span-2 min-h-[72px] flex-row items-center gap-4 px-5 py-3.5 lg:col-span-4'
                    : 'min-h-[104px] flex-col justify-between gap-2.5 p-4'
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${btn.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-base font-bold text-white leading-snug">{btn.label}</div>
                  <div className="mt-0.5 text-xs text-slate-300 line-clamp-1">{btn.sub}</div>
                </div>
                {btn.wide && <ArrowRight className={`h-5 w-5 shrink-0 text-slate-400 group-hover:translate-x-1 transition-transform ${isGold ? 'group-hover:text-amber-300' : 'group-hover:text-violet-300'}`} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* REAL Live World News WITH Cover Photos & No-Repeat Memory */}
      <section aria-labelledby="cover-news-heading" className="space-y-4" data-testid="cover-news-section">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="cover-news-heading" className="font-display text-xl font-bold text-white sm:text-2xl">
              Notícias do Mundo Agora — Com Capa
            </h2>
            <p className="text-xs text-slate-400">
              BBC News & G1 sem repetir o que já viste · atualiza ao voltar ao app e a cada 5 min
              {unseenCoversCount > 0 ? ` · ${unseenCoversCount} novas prontas` : ''}.
            </p>
          </div>
          <button type="button" onClick={() => onNavigate('noticias')} className={`inline-flex h-9 items-center gap-1 text-xs font-bold whitespace-nowrap ${isGold ? 'text-amber-300 hover:text-amber-200' : 'text-violet-300 hover:text-violet-200'}`}>
            Ver tudo <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          data-testid="home-refresh-news"
          onClick={() => void loadCoverNews(true)}
          disabled={coversLoading}
          className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition-colors disabled:opacity-60 ${
            isGold ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-violet-600 text-white hover:bg-violet-500'
          }`}
        >
          <RefreshCw className={`h-4 w-4 ${coversLoading ? 'animate-spin' : ''}`} />
          {coversLoading ? 'A carregar notícias novas...' : 'ATUALIZAR — Ver Notícias Novas'}
        </button>

        {allCoversSeen ? (
          <div
            data-testid="home-news-all-seen"
            className="flex flex-col items-center gap-3 rounded-2xl border border-amber-400/25 bg-[#0f162b] px-5 py-8 text-center"
          >
            <p className="font-display text-base font-bold text-white">Já viste todas as notícias novas por agora!</p>
            <p className="max-w-md text-xs text-slate-300">
              Pesquisa um tema para rever notícias anteriores ou espera 5 minutos por novas manchetes.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                data-testid="home-reset-seen-news"
                onClick={handleResetSeenCovers}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-bold text-white hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Ver já vistas
              </button>
              <button
                type="button"
                onClick={() => onNavigate('noticias')}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold ${
                  isGold ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-violet-600 text-white hover:bg-violet-500'
                }`}
              >
                <Search className="h-3.5 w-3.5" /> Pesquisar notícias
              </button>
            </div>
          </div>
        ) : coverNews.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="cover-news-grid">
            {coverNews.map((n) => (
              <a
                key={n.id}
                href={sanitizeExternalUrl(n.url)}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#0f162b] transition-colors ${
                  isGold ? 'border-white/10 hover:border-amber-400/50' : 'border-white/10 hover:border-violet-400/50'
                }`}
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0a0f20]">
                  <img
                    src={sanitizeExternalUrl(n.imageUrl || '')}
                    alt={n.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className={`font-bold ${isGold ? 'text-amber-300' : 'text-violet-300'}`}>{n.source}</span>
                    <span>{n.publishedLabel}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-bold leading-snug text-white line-clamp-2">{n.title}</h3>
                  {n.description && <p className="mt-1 flex-1 text-xs text-slate-300 line-clamp-2">{n.description}</p>}
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-slate-300 group-hover:text-white">
                    Ler notícia <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {articles.slice(0, 3).map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => onOpenArticle(article.id)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] text-left transition-colors hover:border-amber-400/45"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0a0f20]">
                  <ArtworkCard variant={article.artworkKey} label={article.title} className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className={isGold ? 'text-amber-300' : 'text-violet-300'}>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedLabel}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-white">{article.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 line-clamp-2">{article.summary}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Facebook-style Community Feed */}
      <SocialFeedSection
        posts={feedPosts}
        user={user}
        onAddPost={onAddPost}
        onToggleLike={onTogglePostLike}
        onAddComment={onAddPostComment}
        onDeletePost={onDeletePost}
        onNotify={onNotify}
      />

      <section aria-labelledby="extra-tools-heading" className="space-y-3">
        <h2 id="extra-tools-heading" className="font-display text-xl font-bold text-white">{t.moreTools}</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
          {extraTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigate(tool.id)}
                className={`flex min-h-[52px] items-center gap-2.5 rounded-xl border border-white/10 bg-[#0f162b] px-3.5 py-2.5 text-left text-sm font-medium text-slate-100 transition-colors hover:bg-[#16203d] ${
                  isGold ? 'hover:border-amber-400/50' : 'hover:border-violet-400/50'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isGold ? 'text-amber-300' : 'text-violet-300'}`} aria-hidden="true" />
                <span className="truncate">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
