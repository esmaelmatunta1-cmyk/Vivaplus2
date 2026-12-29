import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, ExternalLink, Heart, Loader2, Music, Pause, Play, Search, Square, Trash2 } from 'lucide-react';
import type { FavoriteItem, MusicGenre, MusicTrack, RealMusicTrack } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { MUSIC_GENRES, REAL_MUSIC_GENRES } from '../data/seedData';
import { filterTracks } from '../utils/formatters';
import { TrackPlayer } from '../utils/audioEngine';

interface Props {
  tracks: MusicTrack[];
  favorites: FavoriteItem[];
  t: TranslationDict;
  onBack: () => void;
  onCreateTrack: (title: string, genre: MusicGenre, seconds: number) => void;
  onDeleteTrack: (id: string) => void;
  onToggleFavorite: (item: FavoriteItem) => void;
}

function safeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '#';
  } catch {
    return '#';
  }
}

export function MusicCreatorScreen({ tracks, favorites, t, onBack, onCreateTrack, onDeleteTrack, onToggleFavorite }: Props) {
  const [tab, setTab] = useState<'real' | 'studio'>('real');

  // Real Music state (iTunes + Deezer live)
  const [realGenre, setRealGenre] = useState('Kizomba');
  const [realQuery, setRealQuery] = useState('');
  const [realTracks, setRealTracks] = useState<RealMusicTrack[]>([]);
  const [loadingReal, setLoadingReal] = useState(true);
  const [realError, setRealError] = useState('');
  const [playingRealId, setPlayingRealId] = useState<string | null>(null);
  const [currentTrack, setCurrentTrack] = useState<RealMusicTrack | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Offline Studio Synth state
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState<MusicGenre>('Afrobeat');
  const [seconds, setSeconds] = useState(24);
  const [search, setSearch] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const playerRef = useRef<TrackPlayer | null>(null);

  useEffect(() => {
    playerRef.current = new TrackPlayer();
    return () => {
      playerRef.current?.stop();
      audioRef.current?.pause();
    };
  }, []);

  const fetchRealMusic = useCallback(async (g: string, q: string) => {
    setLoadingReal(true);
    setRealError('');
    try {
      const params = new URLSearchParams({ genre: g });
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/music/search?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRealError(data?.message || 'Não foi possível carregar músicas reais agora.');
        setRealTracks([]);
        return;
      }
      setRealTracks(Array.isArray(data.tracks) ? data.tracks : []);
    } catch {
      setRealError('Sem ligação ao catálogo de música neste momento.');
      setRealTracks([]);
    } finally {
      setLoadingReal(false);
    }
  }, []);

  useEffect(() => {
    void fetchRealMusic(realGenre, '');
  }, [realGenre, fetchRealMusic]);

  const toggleRealPlay = (track: RealMusicTrack) => {
    const el = audioRef.current;
    if (!el) return;
    playerRef.current?.stop();
    setPlayingId(null);

    if (playingRealId === track.id) {
      el.pause();
      setPlayingRealId(null);
      return;
    }
    el.src = safeUrl(track.previewUrl);
    el.play()
      .then(() => {
        setPlayingRealId(track.id);
        setCurrentTrack(track);
      })
      .catch(() => {
        setPlayingRealId(null);
      });
  };

  const isFav = (id: string) => favorites.some((f) => f.id === `mus-${id}`);

  const toggleFavTrack = (track: RealMusicTrack) => {
    onToggleFavorite({
      id: `mus-${track.id}`,
      kind: 'music',
      title: track.title,
      subtitle: `${track.artist}${track.album ? ` · ${track.album}` : ''}`,
      url: safeUrl(track.externalUrl || track.previewUrl),
      thumbnailUrl: track.coverUrl,
      previewUrl: track.previewUrl,
      savedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const visible = filterTracks(tracks, search, 'Todos');

  const submitStudio = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateTrack(title.trim() || `${genre} #${tracks.length + 1}`, genre, seconds);
    setTitle('');
  };

  const toggleSynthPlay = (track: MusicTrack) => {
    audioRef.current?.pause();
    setPlayingRealId(null);
    if (!playerRef.current) return;
    if (playingId === track.id) {
      playerRef.current.stop();
      setPlayingId(null);
      setElapsed(0);
      return;
    }
    setPlayingId(track.id);
    setElapsed(0);
    playerRef.current.play(track.genre, track.seconds, track.seed, setElapsed, () => {
      setPlayingId(null);
      setElapsed(0);
    });
  };

  return (
    <div className="screen-enter space-y-6">
      <audio ref={audioRef} onEnded={() => setPlayingRealId(null)} className="hidden" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => { playerRef.current?.stop(); audioRef.current?.pause(); onBack(); }} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.musicTitle}</h1>
            <p className="text-sm text-slate-300">Músicas reais com artistas e capas oficiais + estúdio de batidas offline.</p>
          </div>
        </div>
        <div className="flex rounded-xl border border-white/15 bg-[#0f162b] p-1">
          <button type="button" onClick={() => setTab('real')} className={`h-9 rounded-lg px-3.5 text-xs font-bold ${tab === 'real' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Músicas Reais
          </button>
          <button type="button" onClick={() => setTab('studio')} className={`h-9 rounded-lg px-3.5 text-xs font-bold ${tab === 'studio' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Estúdio Offline
          </button>
        </div>
      </div>

      {tab === 'real' && (
        <div className="space-y-5">
          <form onSubmit={(e) => { e.preventDefault(); void fetchRealMusic(realGenre, realQuery); }} className="flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
              <input
                type="search"
                value={realQuery}
                onChange={(e) => setRealQuery(e.target.value)}
                placeholder="Pesquisar artista ou música (ex: Anselmo Ralph, C4 Pedro, Burna Boy...)"
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0f162b] pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <button type="submit" className="h-11 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500 shrink-0">
              Buscar
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {REAL_MUSIC_GENRES.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => { setRealGenre(g); setRealQuery(''); }}
                className={`h-9 rounded-xl px-3.5 text-xs font-bold ${realGenre === g ? 'bg-violet-600 text-white' : 'border border-white/10 bg-[#0f162b] text-slate-300 hover:bg-[#16203d]'}`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Sticky Mini Now-Playing Bar */}
          {currentTrack && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/40 bg-[#141c3c] p-3.5" data-testid="now-playing-bar">
              <div className="flex items-center gap-3 min-w-0">
                {currentTrack.coverUrl && (
                  <img src={safeUrl(currentTrack.coverUrl)} alt={currentTrack.title} className="h-12 w-12 rounded-lg object-cover shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="truncate font-display text-sm font-bold text-white">{currentTrack.title}</div>
                  <div className="truncate text-xs text-violet-300">{currentTrack.artist} · Prévia oficial ({currentTrack.source})</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => toggleRealPlay(currentTrack)} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-xs font-bold text-white">
                  {playingRealId === currentTrack.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
                  {playingRealId === currentTrack.id ? 'Pausa' : 'Tocar'}
                </button>
                <a href={safeUrl(currentTrack.previewUrl)} download={`${currentTrack.artist} - ${currentTrack.title}.m4a`} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0b1124] px-3 text-xs font-semibold text-white hover:bg-white/10">
                  <Download className="h-4 w-4" /> Baixar
                </a>
              </div>
            </div>
          )}

          {loadingReal && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0f162b] py-14 text-sm text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-violet-400" /> A carregar músicas reais...
            </div>
          )}

          {!loadingReal && realError && (
            <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-sm text-rose-200">{realError}</div>
          )}

          {!loadingReal && !realError && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="real-music-grid">
              {realTracks.map((tr) => {
                const isPlaying = playingRealId === tr.id;
                const fav = isFav(tr.id);
                return (
                  <article key={tr.id} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b] p-3.5 transition-colors hover:border-violet-400/45">
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => toggleRealPlay(tr)} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#070b17]">
                        {tr.coverUrl ? (
                          <img src={safeUrl(tr.coverUrl)} alt={tr.title} className="h-full w-full object-cover" loading="lazy" />
                        ) : (
                          <Music className="m-auto h-6 w-6 text-violet-300" />
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
                          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current pl-0.5" />}
                        </span>
                      </button>
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate font-display text-sm font-bold text-white">{tr.title}</h2>
                        <p className="truncate text-xs text-violet-300">{tr.artist}</p>
                        <p className="truncate text-[11px] text-slate-400">{tr.genre} · {tr.source}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => toggleRealPlay(tr)}
                        className={`inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs font-bold text-white ${isPlaying ? 'bg-blue-600' : 'bg-violet-600 hover:bg-violet-500'}`}
                      >
                        {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
                        {isPlaying ? 'Pausa' : 'Ouvir'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleFavTrack(tr)}
                          aria-label="Favorito"
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${fav ? 'bg-rose-500/20 text-rose-300' : 'bg-[#16203d] text-slate-200 hover:bg-white/10'}`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} />
                        </button>
                        <a href={safeUrl(tr.previewUrl)} download={`${tr.artist} - ${tr.title}.m4a`} aria-label="Baixar prévia" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10">
                          <Download className="h-3.5 w-3.5" />
                        </a>
                        {tr.externalUrl && (
                          <a href={safeUrl(tr.externalUrl)} target="_blank" rel="noopener noreferrer" aria-label="Abrir música" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'studio' && (
        <div className="space-y-6">
          <form onSubmit={submitStudio} className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
            <p className="text-xs text-slate-300">Cria batidas sintetizadas que funcionam 100% offline dentro do dispositivo.</p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da faixa" className="h-12 md:col-span-2 rounded-xl border border-white/15 bg-[#070b17] px-4 text-sm text-white focus:border-violet-500 focus:outline-none" />
              <select value={genre} onChange={(e) => setGenre(e.target.value as MusicGenre)} className="h-12 rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none">
                {MUSIC_GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
              <select value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} className="h-12 rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none">
                {[16, 24, 32].map((d) => <option key={d} value={d}>{d} s</option>)}
              </select>
            </div>
            <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500">
              <Music className="h-4 w-4" aria-hidden="true" /> {t.createMusicBtn}
            </button>
          </form>

          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t.searchMusicPlaceholder} className="h-10 w-full rounded-xl border border-white/15 bg-[#0f162b] pl-10 pr-3 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>

          <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]" data-testid="tracks-list">
            {visible.map((track) => {
              const isPlaying = playingId === track.id;
              return (
                <li key={track.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">{track.title}</div>
                    <div className="text-xs text-slate-400 tabular-nums">{track.genre} · {isPlaying ? `${Math.floor(elapsed)}s / ${track.seconds}s` : `${track.seconds}s`}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => toggleSynthPlay(track)} className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white ${isPlaying ? 'bg-blue-600' : 'bg-violet-600 hover:bg-violet-500'}`}>
                      {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                      {isPlaying ? 'Parar' : 'Tocar'}
                    </button>
                    <button type="button" onClick={() => { if (isPlaying) playerRef.current?.stop(); onDeleteTrack(track.id); }} aria-label={t.delete} className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16203d] text-slate-300 hover:bg-rose-500/20 hover:text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
