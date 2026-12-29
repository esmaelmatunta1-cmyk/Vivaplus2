import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ExternalLink, Gamepad2, Globe, Heart, Loader2, Play, RefreshCw, Search, Trophy, Volume2, VolumeX, WifiOff,
} from 'lucide-react';
import type { DifficultyLevel, FavoriteItem, FreeToGameItem, GameCategory, GameCode, GameItem, ScoreEntry } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { PLAY_STORE_TOP_GAMES } from '../data/seedData';
import { ArtworkCard } from '../components/ArtworkCard';
import { formatTimer, getBestScoreForGame } from '../utils/gameLogic';
import { sanitizeExternalUrl } from '../utils/mediaStudio';

interface GamesScreenProps {
  games: GameItem[];
  scores: ScoreEntry[];
  favorites: FavoriteItem[];
  difficulty: DifficultyLevel;
  soundEnabled: boolean;
  t: TranslationDict;
  onBack: () => void;
  onChangeDifficulty: (d: DifficultyLevel) => void;
  onToggleSound: () => void;
  onToggleFavorite: (item: FavoriteItem) => void;
  onStartGame: (code: GameCode) => void;
}

const CATEGORIES: ('Todos' | GameCategory)[] = ['Todos', 'Ação', 'Corrida', 'Tiro', 'Desporto', 'Luta', 'Guerra'];

export function GamesScreen({
  games,
  scores,
  favorites,
  difficulty,
  soundEnabled,
  t,
  onBack,
  onChangeDifficulty,
  onToggleSound,
  onToggleFavorite,
  onStartGame,
}: GamesScreenProps) {
  const [tab, setTab] = useState<'offline' | 'catalog'>('offline');
  const [cat, setCat] = useState<'Todos' | GameCategory>('Todos');
  const [query, setQuery] = useState('');

  // FreeToGame (+400 real free online games)
  const [ftgGames, setFtgGames] = useState<FreeToGameItem[]>([]);
  const [ftgGenres, setFtgGenres] = useState<string[]>([]);
  const [ftgTotal, setFtgTotal] = useState(0);
  const [ftgGenre, setFtgGenre] = useState('Todos');
  const [ftgPlatform, setFtgPlatform] = useState<'Todos' | 'PC' | 'Browser'>('Todos');
  const [ftgSearch, setFtgSearch] = useState('');
  const [ftgVisibleCount, setFtgVisibleCount] = useState(36);
  const [ftgOnlySaved, setFtgOnlySaved] = useState(false);
  const [ftgLoading, setFtgLoading] = useState(false);
  const [ftgError, setFtgError] = useState('');

  const tr = (key: string) => (t as unknown as Record<string, string>)[key] ?? key;

  const loadCatalog = useCallback(async () => {
    setFtgLoading(true);
    setFtgError('');
    try {
      const res = await fetch('/api/freetogame');
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFtgError(data?.message || 'Sem internet, tenta de novo!');
        setFtgGames([]);
        return;
      }
      setFtgGames(Array.isArray(data.games) ? data.games : []);
      setFtgGenres(Array.isArray(data.genres) ? data.genres : []);
      setFtgTotal(Number(data.totalCatalog || data.total || 0));
    } catch {
      setFtgError('Sem internet, tenta de novo!');
      setFtgGames([]);
    } finally {
      setFtgLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'catalog' && ftgGames.length === 0 && !ftgLoading && !ftgError) {
      void loadCatalog();
    }
  }, [tab, ftgGames.length, ftgLoading, ftgError, loadCatalog]);

  const savedGameIds = useMemo(
    () => new Set(favorites.filter((f) => f.id.startsWith('ftg-')).map((f) => f.id)),
    [favorites]
  );

  const filteredCatalog = useMemo(() => {
    const q = ftgSearch.trim().toLowerCase();
    return ftgGames.filter((g) => {
      if (ftgOnlySaved && !savedGameIds.has(`ftg-${g.id}`)) return false;
      if (ftgGenre !== 'Todos' && g.genre !== ftgGenre) return false;
      if (ftgPlatform !== 'Todos' && !g.platform.toLowerCase().includes(ftgPlatform.toLowerCase())) return false;
      if (!q) return true;
      return `${g.title} ${g.genre} ${g.platform} ${g.shortDescription}`.toLowerCase().includes(q);
    });
  }, [ftgGames, ftgGenre, ftgPlatform, ftgSearch, ftgOnlySaved, savedGameIds]);

  const diffs: { id: DifficultyLevel; label: string; color: string }[] = [
    { id: 'easy', label: t.diffEasy, color: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40' },
    { id: 'medium', label: t.diffMedium, color: 'bg-blue-600/20 text-blue-300 border-blue-500/40' },
    { id: 'hard', label: t.diffHard, color: 'bg-amber-600/20 text-amber-300 border-amber-500/40' },
    { id: 'extreme', label: t.diffExtreme, color: 'bg-rose-600/20 text-rose-300 border-rose-500/40' },
  ];

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      const catOk = cat === 'Todos' || g.category === cat;
      if (!catOk) return false;
      if (!q) return true;
      return tr(g.nameKey).toLowerCase().includes(q) || tr(g.descKey).toLowerCase().includes(q) || g.category.toLowerCase().includes(q);
    });
  }, [games, cat, query, t]);

  const diffLabel = (d?: DifficultyLevel) =>
    d === 'extreme' ? t.diffExtreme : d === 'hard' ? t.diffHard : d === 'easy' ? t.diffEasy : t.diffMedium;

  const quickPlayInline: Array<{ code: GameCode; title: string; tag: string; desc: string; accent: string }> = [
    { code: 'runner', title: 'Metro Dash', tag: 'Tipo Subway Surfers · Offline', desc: 'Corre nos comboios, salta barreiras, rola e apanha moedas sem internet.', accent: 'from-violet-700/45 to-indigo-900/50 border-violet-400/40' },
    { code: 'futebol', title: 'Futebol Pro', tag: 'Remates & Defesas · Offline', desc: 'Marca golos rápidos com nível fácil até extremo dentro do VIVA+.', accent: 'from-emerald-700/35 to-slate-900/60 border-emerald-400/35' },
    { code: 'corrida', title: 'Corrida Turbo', tag: 'Alta Velocidade · Offline', desc: 'Desvia do trânsito, acelera com turbo e bate recordes offline.', accent: 'from-amber-700/35 to-slate-900/60 border-amber-400/35' },
  ];

  const isFavGame = (id: number) => favorites.some((f) => f.id === `ftg-${id}`);

  return (
    <div className="screen-enter space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.gamesTitle}</h1>
            <p className="text-sm text-slate-300">
              {tab === 'offline'
                ? 'Joga já dentro do VIVA+ sem Play Store e sem gastar dados.'
                : `${ftgTotal || '400+'} jogos grátis online com pesquisa rápida e filtros.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-white/15 bg-[#0f162b] p-1">
            <button
              type="button"
              onClick={() => setTab('offline')}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${tab === 'offline' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              <WifiOff className="h-3.5 w-3.5" /> Offline (8)
            </button>
            <button
              type="button"
              onClick={() => setTab('catalog')}
              data-testid="tab-catalog-400"
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${tab === 'catalog' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              <Globe className="h-3.5 w-3.5" /> +400 Jogos Grátis
            </button>
          </div>

          {tab === 'offline' && (
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                soundEnabled ? 'border-emerald-500/40 bg-emerald-600/20 text-emerald-200' : 'border-white/15 bg-[#0f162b] text-slate-300'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              {soundEnabled ? t.soundOn : t.soundOff}
            </button>
          )}
        </div>
      </div>

      {tab === 'catalog' && (
        <section className="space-y-5" data-testid="freetogame-section">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#0f162b] p-4 md:grid-cols-[1fr_auto_auto] md:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
              <input
                type="search"
                value={ftgSearch}
                onChange={(e) => { setFtgSearch(e.target.value); setFtgVisibleCount(36); }}
                placeholder="Pesquisa um jogo... Ex: PUBG, Overwatch, Genshin, Valorant"
                className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Plataforma">
              {(['Todos', 'PC', 'Browser'] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => { setFtgPlatform(plat); setFtgVisibleCount(36); }}
                  className={`h-10 rounded-xl border px-3 text-xs font-bold ${
                    ftgPlatform === plat ? 'border-violet-400 bg-violet-600 text-white' : 'border-white/10 bg-[#070b17] text-slate-300 hover:bg-[#16203d]'
                  }`}
                >
                  {plat === 'Browser' ? 'Navegador' : plat}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setFtgOnlySaved((s) => !s); setFtgVisibleCount(36); }}
                data-testid="filter-saved-games"
                className={`h-10 rounded-xl border px-3 text-xs font-bold inline-flex items-center gap-1.5 ${
                  ftgOnlySaved ? 'border-amber-400 bg-amber-400/20 text-amber-200' : 'border-white/10 bg-[#070b17] text-slate-300 hover:bg-[#16203d]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${ftgOnlySaved ? 'fill-current' : ''}`} /> Guardados ({savedGameIds.size})
              </button>
            </div>
            <button
              type="button"
              onClick={() => void loadCatalog()}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-3.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${ftgLoading ? 'animate-spin' : ''}`} /> Atualizar
            </button>
          </div>

          {ftgGenres.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {['Todos', ...ftgGenres.slice(0, 10)].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { setFtgGenre(g); setFtgVisibleCount(36); }}
                  className={`h-8 rounded-lg px-3 text-xs font-semibold ${
                    ftgGenre === g ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          )}

          {ftgLoading && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0f162b] py-16 text-sm text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-violet-400" /> A carregar mais de 400 jogos grátis...
            </div>
          )}

          {!ftgLoading && ftgError && (
            <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center space-y-3">
              <p className="text-sm text-rose-200">{ftgError}</p>
              <button type="button" onClick={() => void loadCatalog()} className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-xs font-bold text-white">
                <RefreshCw className="h-3.5 w-3.5" /> Tentar novamente
              </button>
            </div>
          )}

          {!ftgLoading && !ftgError && (
            <>
              <div className="text-xs font-semibold text-slate-400 tabular-nums">
                {filteredCatalog.length} jogos encontrados (de {ftgTotal} no catálogo FreeToGame)
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4" data-testid="freetogame-grid">
                {filteredCatalog.slice(0, ftgVisibleCount).map((g) => {
                  const fav = isFavGame(g.id);
                  return (
                    <article
                      key={g.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] transition-colors hover:border-violet-400/50 hover:bg-[#141d38]"
                    >
                      <a href={sanitizeExternalUrl(g.gameUrl)} target="_blank" rel="noopener noreferrer" className="block aspect-[16/9] w-full overflow-hidden bg-[#070b17]">
                        <img
                          src={sanitizeExternalUrl(g.thumbnail)}
                          alt={g.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </a>
                      <div className="flex flex-1 flex-col p-3.5">
                        <div className="text-[11px] font-semibold text-violet-300 truncate">{g.genre} · {g.platform}</div>
                        <h2 className="mt-1 font-display text-sm font-bold text-white line-clamp-1">{g.title}</h2>
                        <p className="mt-1 flex-1 text-xs text-slate-400 line-clamp-2">{g.shortDescription}</p>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                          <button
                            type="button"
                            onClick={() => onToggleFavorite({
                              id: `ftg-${g.id}`,
                              kind: 'video',
                              title: g.title,
                              subtitle: `${g.genre} · ${g.platform}`,
                              url: sanitizeExternalUrl(g.gameUrl),
                              thumbnailUrl: sanitizeExternalUrl(g.thumbnail),
                              savedAt: new Date().toISOString().slice(0, 10),
                            })}
                            aria-label={fav ? 'Guardado no VIVA+' : 'Guardar no VIVA+'}
                            className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold ${fav ? 'bg-amber-400/20 text-amber-300' : 'bg-[#16203d] text-slate-300 hover:text-white'}`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
                            {fav ? 'Guardado' : 'Guardar'}
                          </button>
                          <a
                            href={sanitizeExternalUrl(g.gameUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-600/30"
                          >
                            Jogar grátis <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filteredCatalog.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-[#0f162b] p-8 text-center text-sm text-slate-300">
                  Nenhum jogo encontrado para "{ftgSearch}".
                </div>
              )}

              {filteredCatalog.length > ftgVisibleCount && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setFtgVisibleCount((c) => c + 48)}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-bold text-white hover:bg-violet-500"
                  >
                    Mostrar mais jogos ({filteredCatalog.length - ftgVisibleCount} restantes)
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {tab === 'offline' && (
        <>
          {/* Jogar Dentro do VIVA+ Spotlight (guaranteed working inline, zero blocked iframes) */}
          <section className="space-y-3" data-testid="inline-games-spotlight">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-violet-300" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Jogar Agora Dentro do VIVA+ (100% Offline)</h2>
              </div>
              <span className="text-xs font-semibold text-emerald-300">Sem Play Store · Sem gastar dados</span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {quickPlayInline.map((qp) => (
                <div key={qp.code} className={`flex flex-col justify-between gap-3 rounded-2xl border bg-gradient-to-br p-4 ${qp.accent}`}>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-200">{qp.tag}</div>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-white">{qp.title}</h3>
                    <p className="mt-1 text-xs text-slate-200 leading-relaxed">{qp.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartGame(qp.code)}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-xs font-extrabold text-slate-950 hover:bg-violet-100"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" /> JOGAR AGORA
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Nota honesta: links externos incorporados do CrazyGames bloqueiam iframe (erro 401/404) e não permitem descarregar offline no navegador. Estes 8 jogos do VIVA+ funcionam realmente aqui dentro mesmo sem internet!
            </p>
          </section>

          {/* Search + Difficulty controls */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#0f162b] p-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Pesquisar jogo (ex: Metro Dash, Zumbi, Guerra, Corrida...)"
                className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Nível de dificuldade">
              {diffs.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeDifficulty(d.id)}
                  aria-pressed={difficulty === d.id}
                  className={`h-10 rounded-xl border px-3 text-xs font-bold transition-colors ${
                    difficulty === d.id ? d.color : 'border-white/10 bg-[#070b17] text-slate-300 hover:bg-[#16203d]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`h-9 rounded-xl px-3.5 text-sm font-medium transition-colors ${cat === c ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'}`}
              >
                {c === 'Todos' ? t.all : c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="games-grid">
            {visible.map((g) => {
              const name = tr(g.nameKey);
              const desc = tr(g.descKey);
              const best = getBestScoreForGame(scores, g.code);
              return (
                <article key={g.code} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] transition-colors hover:border-violet-400/50">
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#080d1d]">
                    <ArtworkCard variant={g.artworkKey} label={name} className="h-full w-full transition-transform duration-300 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="text-xs text-slate-400">
                      <span className="font-semibold text-violet-300">{g.category}</span> · {t.offlineLabel}
                    </div>
                    <h2 className="mt-1 font-display text-base font-bold text-white">{name}</h2>
                    <p className="mt-1 flex-1 text-xs text-slate-300 leading-relaxed">{desc}</p>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <span className="text-xs text-slate-400 tabular-nums">{t.best}: <strong className="text-white">{best}</strong></span>
                      <button
                        type="button"
                        onClick={() => onStartGame(g.code)}
                        aria-label={`${t.play} ${name}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 text-xs font-bold text-white hover:bg-violet-500"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> {t.play}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* CTA Banner to +400 FreeToGame catalog */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-400/35 bg-gradient-to-r from-violet-900/40 to-blue-900/35 p-5">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Queres mais de 400 jogos grátis?</h2>
              <p className="text-xs text-slate-300">Explora o catálogo online FreeToGame com PUBG, Overwatch, Genshin, jogos de navegador e muito mais.</p>
            </div>
            <button
              type="button"
              onClick={() => setTab('catalog')}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500"
            >
              <Globe className="h-4 w-4" /> Abrir +400 Jogos
            </button>
          </div>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-400" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-white">{t.bestScores}</h2>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
              {scores.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-400">{t.noScoresYet}</p>
              ) : (
                <ul className="divide-y divide-white/10" data-testid="scores-list">
                  {scores.slice(0, 10).map((s, i) => (
                    <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 font-mono text-xs text-slate-400 tabular-nums">{i + 1}.</span>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-white">{s.gameName}</div>
                          <div className="text-xs text-slate-400">
                            {s.player} · {diffLabel(s.difficulty)} · {formatTimer(s.durationSeconds)}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-violet-300 tabular-nums">{s.points} pts</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="space-y-4 border-t border-white/10 pt-6" data-testid="play-store-games">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-white">Mais Jogos da Google Play Store</h2>
                <p className="text-xs text-slate-400">Sucessos gratuitos oficiais prontos para abrir na Play Store.</p>
              </div>
              <a
                href="https://play.google.com/store/games"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600/20 px-3.5 text-xs font-bold text-emerald-300 hover:bg-emerald-600/30"
              >
                Explorar Play Store <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {PLAY_STORE_TOP_GAMES.map((pg) => (
                <a
                  key={pg.id}
                  href={sanitizeExternalUrl(pg.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-gradient-to-br ${pg.accent} p-4 transition-colors hover:border-violet-400/50`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-violet-200">{pg.genre}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-300 group-hover:text-white" />
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-white">{pg.name}</h3>
                    <p className="mt-1 text-xs text-slate-200 leading-relaxed">{pg.description}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                    Abrir na Play Store <ExternalLink className="h-3 w-3" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
