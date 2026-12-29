import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Radio, Square } from 'lucide-react';
import type { MusicGenre } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { TrackPlayer } from '../utils/audioEngine';

interface Props {
  t: TranslationDict;
  onBack: () => void;
}

const STATIONS: { id: string; name: string; genre: MusicGenre; freq: string; seed: number; desc: string }[] = [
  { id: 'st-afro', name: 'VIVA+ Afrobeat', genre: 'Afrobeat', freq: '98.5 FM', seed: 1024, desc: 'Batidas africanas vibrantes sem parar.' },
  { id: 'st-kiz', name: 'Kizomba Noite', genre: 'Kizomba', freq: '101.2 FM', seed: 2048, desc: 'Melodias suaves para relaxar.' },
  { id: 'st-lofi', name: 'Estudo Lo-Fi', genre: 'Lo-Fi', freq: '92.0 FM', seed: 4096, desc: 'Ritmo calmo para estudar e focar.' },
  { id: 'st-ele', name: 'Pulso Eletrónico', genre: 'Eletrónica', freq: '104.7 FM', seed: 8192, desc: 'Energia eletrónica para animar o dia.' },
  { id: 'st-aco', name: 'Acústica Global', genre: 'Acústica', freq: '95.3 FM', seed: 5120, desc: 'Tons quentes e tranquilos.' },
  { id: 'st-syn', name: 'Sintetizador 24h', genre: 'Sintetizador', freq: '107.1 FM', seed: 9102, desc: 'Ondas futuristas contínuas.' },
];

export function RadioScreen({ t, onBack }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const playerRef = useRef<TrackPlayer | null>(null);

  useEffect(() => {
    playerRef.current = new TrackPlayer();
    return () => { playerRef.current?.stop(); };
  }, []);

  const toggleStation = (st: (typeof STATIONS)[number]) => {
    if (!playerRef.current) return;
    if (activeId === st.id) {
      playerRef.current.stop();
      setActiveId(null);
      return;
    }
    setActiveId(st.id);
    playerRef.current.play(st.genre, 60, st.seed, () => {}, () => {}, true);
  };

  const active = STATIONS.find((s) => s.id === activeId);

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => { playerRef.current?.stop(); onBack(); }} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnRadio}</h1>
          <p className="text-sm text-slate-300">Estações contínuas sintetizadas diretamente no dispositivo ({t.offlineLabel}).</p>
        </div>
      </div>

      {active && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-violet-400/40 bg-[#16203d] p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 items-end gap-1" aria-hidden="true">
              <span className="w-1.5 rounded-full bg-violet-400 animate-eq-1 h-8" />
              <span className="w-1.5 rounded-full bg-blue-400 animate-eq-2 h-10" />
              <span className="w-1.5 rounded-full bg-violet-300 animate-eq-3 h-7" />
            </div>
            <div>
              <div className="text-xs font-mono text-violet-300">{active.freq} · NO AR</div>
              <div className="font-display text-lg font-bold text-white">{active.name}</div>
            </div>
          </div>
          <button type="button" onClick={() => toggleStation(active)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white hover:bg-rose-500">
            <Square className="h-3.5 w-3.5 fill-current" /> Parar
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {STATIONS.map((st) => {
          const isPlaying = activeId === st.id;
          return (
            <article key={st.id} className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${isPlaying ? 'border-violet-400 bg-[#16203d]' : 'border-white/10 bg-[#0f162b]'}`}>
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-violet-300"><Radio className="h-3.5 w-3.5" /> {st.genre}</span>
                  <span className="font-mono tabular-nums">{st.freq}</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-white">{st.name}</h2>
                <p className="mt-1 text-sm text-slate-300">{st.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleStation(st)}
                className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white ${isPlaying ? 'bg-blue-600' : 'bg-violet-600 hover:bg-violet-500'}`}
              >
                {isPlaying ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                {isPlaying ? 'Parar estação' : 'Ouvir agora'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
