import { useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Globe, Loader2, MapPin, Search } from 'lucide-react';
import type { Fixture, FixtureDay, LanguageCode, SearchSource, SportsHighlight } from '../types';
import { getLanguageOption } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { ArtworkCard } from '../components/ArtworkCard';

interface Props {
  fixtures: Fixture[];
  highlights: SportsHighlight[];
  language: LanguageCode;
  t: TranslationDict;
  onBack: () => void;
}

const DAY_TABS: ('Todos' | FixtureDay)[] = ['Todos', 'Anteontem', 'Ontem', 'Hoje', 'Amanhã'];

export function SportsScreen({ fixtures, highlights, language, t, onBack }: Props) {
  const [day, setDay] = useState<'Todos' | FixtureDay>('Todos');
  const [sport, setSport] = useState<'Todos' | string>('Todos');
  const [query, setQuery] = useState('');
  const [liveAnswer, setLiveAnswer] = useState('');
  const [liveSources, setLiveSources] = useState<SearchSource[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');

  const langOpt = getLanguageOption(language);
  const sportsList = useMemo(() => ['Todos', ...Array.from(new Set(fixtures.map((f) => f.sport)))], [fixtures]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    return fixtures.filter((f) => {
      if (day !== 'Todos' && f.day !== day) return false;
      if (sport !== 'Todos' && f.sport !== sport) return false;
      if (tokens.length === 0) return true;
      const hay = `${f.home} ${f.away} ${f.league} ${f.sport} ${f.day} ${f.status} ${(f.scorers ?? []).join(' ')} ${f.venue ?? ''}`.toLowerCase();
      return tokens.every((tk) => hay.includes(tk));
    });
  }, [fixtures, day, sport, query]);

  const searchLiveSports = async (customQuery?: string) => {
    const clean = (customQuery ?? query).trim();
    if (!clean || liveLoading) return;
    if (customQuery) setQuery(customQuery);
    setLiveLoading(true);
    setLiveError('');
    setLiveAnswer('');
    setLiveSources([]);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean, languageName: langOpt.nativeName, category: 'desporto' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLiveError(data?.message || 'Não foi possível pesquisar resultados ao vivo.');
        return;
      }
      setLiveAnswer(String(data.answer || ''));
      setLiveSources(Array.isArray(data.sources) ? data.sources : []);
    } catch {
      setLiveError('Sem ligação à pesquisa desportiva ao vivo.');
    } finally {
      setLiveLoading(false);
    }
  };

  return (
    <div className="screen-enter space-y-7">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.sportsTitle}</h1>
          <p className="text-sm text-slate-300">Jogos de anteontem, ontem, hoje e amanhã — futebol, basquetebol e pesquisa ao vivo.</p>
        </div>
      </div>

      {/* Sports Google-like search bar */}
      <form
        onSubmit={(e) => { e.preventDefault(); void searchLiveSports(); }}
        className="space-y-3 rounded-2xl border border-white/10 bg-[#0f162b] p-4 sm:p-5"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar jogo, equipa, jogador... (ex: Real Madrid ontem, Petro de Luanda hoje)"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={liveLoading || !query.trim()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            {liveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
            Pesquisar ao vivo
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Real Madrid ontem', 'Petro de Luanda hoje', 'FC Porto', 'NBA'].map((chip) => (
            <button key={chip} type="button" onClick={() => setQuery(chip)} className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1 text-xs text-slate-200 hover:border-violet-400">
              {chip}
            </button>
          ))}
        </div>
      </form>

      {(liveLoading || liveAnswer || liveError) && (
        <section className="space-y-3 rounded-2xl border border-emerald-400/30 bg-[#0d1e24] p-5">
          <div className="text-xs font-bold uppercase text-emerald-300">Pesquisa Desportiva em Tempo Real</div>
          {liveLoading && <div className="flex items-center gap-2 text-sm text-slate-200"><Loader2 className="h-4 w-4 animate-spin" /> A procurar jogos e marcadores...</div>}
          {liveError && <p className="text-sm text-rose-300">{liveError}</p>}
          {liveAnswer && <div className="whitespace-pre-line text-sm leading-relaxed text-slate-100">{liveAnswer}</div>}
          {liveSources.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {liveSources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#070b17] px-2.5 py-1 text-xs text-blue-300">
                  {s.title} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Day & Sport Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por dia">
          {DAY_TABS.map((d) => (
            <button key={d} type="button" onClick={() => setDay(d)} className={`h-9 rounded-xl px-3.5 text-xs font-bold ${day === d ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'}`}>
              {d === 'Todos' ? t.all : d}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {sportsList.map((sp) => (
            <button key={sp} type="button" onClick={() => setSport(sp)} className={`h-9 rounded-xl px-3 text-xs font-semibold ${sport === sp ? 'bg-blue-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300'}`}>
              {sp === 'Todos' ? t.all : sp}
            </button>
          ))}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white">{t.resultsAndFixtures}</h2>
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0f162b] p-6 text-center text-sm text-slate-300">
            Nenhum jogo local corresponde a "{query}". Clica em <strong>Pesquisar ao vivo</strong> acima para consultar na web.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2" data-testid="fixtures-list">
            {visible.map((f) => (
              <article key={f.id} className="rounded-2xl border border-white/10 bg-[#0f162b] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span><strong className="text-violet-300">{f.day}</strong> · {f.league} · {f.sport}</span>
                  <span className={f.status === 'Em direto' ? 'font-bold text-emerald-400' : 'text-blue-300'}>
                    {f.status === 'Em direto' ? `● AO VIVO · ${f.timeLabel}` : `${f.status} · ${f.timeLabel}`}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <span className="font-display text-base font-bold text-white">{f.home}</span>
                  <span className="min-w-[74px] rounded-xl border border-white/10 bg-[#070b17] px-3 py-1.5 text-center font-mono font-bold text-violet-300 tabular-nums">{f.score}</span>
                  <span className="text-right font-display text-base font-bold text-white">{f.away}</span>
                </div>
                {(f.scorers?.length || f.venue) && (
                  <div className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-xs text-slate-400">
                    {f.scorers && f.scorers.length > 0 && <div>Marcadores: <span className="text-slate-200">{f.scorers.join(' · ')}</span></div>}
                    {f.venue && <div className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {f.venue}</div>}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white">{t.sportsHighlights}</h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {highlights.map((h) => (
            <article key={h.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
              <div className="aspect-[16/9] w-full bg-[#070b17]"><ArtworkCard variant={h.artworkKey} label={h.title} /></div>
              <div className="p-5">
                <div className="text-xs text-violet-300">{h.league} · {h.publishedLabel}</div>
                <h3 className="mt-1.5 font-display text-base font-bold text-white">{h.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{h.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
