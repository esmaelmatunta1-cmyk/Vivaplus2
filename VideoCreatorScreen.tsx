import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ChevronLeft, ChevronRight, Download, Film, Loader2, Music,
  Pause, Play, Search, Trash2, Upload, X,
} from 'lucide-react';
import type { ImageStyle, RealMusicTrack, SavedVideo } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { IMAGE_STYLES } from '../data/seedData';
import { renderProceduralArtwork } from '../utils/artGenerator';
import {
  clampSlideshowPhotos,
  computeSlideKenBurns,
  MAX_SLIDESHOW_PHOTOS,
  moveArrayItem,
  pickSupportedVideoMimeType,
  type SlideTransition,
} from '../utils/mediaStudio';

interface Props {
  videos: SavedVideo[];
  t: TranslationDict;
  onBack: () => void;
  onCreateVideo: (title: string, style: ImageStyle, durationSeconds: number) => void;
  onDeleteVideo: (id: string) => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

interface SlidePhoto {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
}

const TRANSITIONS: Array<{ id: SlideTransition; label: string }> = [
  { id: 'zoom', label: 'Zoom Cinemático' },
  { id: 'pan', label: 'Panorâmica' },
  { id: 'fade', label: 'Fade Suave' },
  { id: 'pulse', label: 'Pulso' },
];

function drawSlideFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  slide: SlidePhoto,
  progress: number,
  effect: SlideTransition,
  titleOverlay: string,
  musicLabel: string,
  index: number,
  total: number,
) {
  ctx.fillStyle = '#070b17';
  ctx.fillRect(0, 0, w, h);

  const img = slide.img;
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const canvasRatio = w / h;

  // Ambient blurred background fill so portrait photos look cinematic with no ugly black bars
  ctx.save();
  ctx.filter = 'blur(26px) brightness(0.45)';
  const bgW = imgRatio > canvasRatio ? h * imgRatio : w;
  const bgH = imgRatio > canvasRatio ? h : w / imgRatio;
  ctx.drawImage(img, (w - bgW) / 2, (h - bgH) / 2, bgW, bgH);
  ctx.restore();

  const kb = computeSlideKenBurns(progress, effect);
  ctx.save();
  ctx.globalAlpha = Math.max(0.05, Math.min(1, kb.alpha));
  const fitW = imgRatio > canvasRatio ? w : h * imgRatio;
  const fitH = imgRatio > canvasRatio ? w / imgRatio : h;
  const dw = fitW * kb.scale;
  const dh = fitH * kb.scale;
  ctx.drawImage(
    img,
    (w - dw) / 2 + kb.tx * w,
    (h - dh) / 2 + kb.ty * h,
    dw,
    dh,
  );
  ctx.restore();

  // Subtle bottom bar for title & music label
  if (titleOverlay.trim() || musicLabel.trim()) {
    const grad = ctx.createLinearGradient(0, h - 110, 0, h);
    grad.addColorStop(0, 'rgba(7,11,23,0)');
    grad.addColorStop(1, 'rgba(7,11,23,0.88)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h - 110, w, 110);

    ctx.textAlign = 'left';
    if (titleOverlay.trim()) {
      ctx.font = '800 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(titleOverlay.trim(), 28, h - (musicLabel.trim() ? 46 : 28), w - 120);
    }
    if (musicLabel.trim()) {
      ctx.font = '600 15px "DM Sans", sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`♪ ${musicLabel.trim()}`, 28, h - 22, w - 120);
    }
  }

  // Slide counter badge
  ctx.textAlign = 'right';
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(`${index + 1}/${total}`, w - 24, 34);
}

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('img_load_fail'));
    img.src = url;
  });
}

export function VideoCreatorScreen({ videos, t, onBack, onCreateVideo, onDeleteVideo, onNotify }: Props) {
  const [tab, setTab] = useState<'slideshow' | 'scenes'>('slideshow');

  // === Tab 1: Slideshow Video Creator (até 50 fotos + música) ===
  const multiFileRef = useRef<HTMLInputElement | null>(null);
  const audioFileRef = useRef<HTMLInputElement | null>(null);
  const slideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const [slides, setSlides] = useState<SlidePhoto[]>([]);
  const [musicLabel, setMusicLabel] = useState('');
  const [musicSearchResults, setMusicSearchResults] = useState<RealMusicTrack[]>([]);
  const [musicSearching, setMusicSearching] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [audioName, setAudioName] = useState('');
  const [slideTitle, setSlideTitle] = useState('');
  const [transition, setTransition] = useState<SlideTransition>('zoom');
  const [secondsPerSlide, setSecondsPerSlide] = useState(3);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slidePlaying, setSlidePlaying] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [slideMsg, setSlideMsg] = useState('');

  // Keep object URLs cleaned up on unmount
  const slidesRef = useRef<SlidePhoto[]>([]);
  slidesRef.current = slides;
  useEffect(() => {
    return () => {
      for (const s of slidesRef.current) {
        URL.revokeObjectURL(s.url);
      }
    };
  }, []);

  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    e.target.value = '';
    if (fileList.length === 0) return;

    const { added: toLoad, droppedCount } = clampSlideshowPhotos(slides, fileList, MAX_SLIDESHOW_PHOTOS);
    const loaded: SlidePhoto[] = [];

    for (const f of toLoad) {
      const objUrl = URL.createObjectURL(f);
      try {
        const img = await loadImageElement(objUrl);
        loaded.push({
          id: `sl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: f.name,
          url: objUrl,
          img,
        });
      } catch {
        URL.revokeObjectURL(objUrl);
      }
    }

    if (loaded.length > 0) {
      setSlides((prev) => [...prev, ...loaded]);
      setSlidePlaying(true);
      const extraNote = droppedCount > 0 ? ` (${droppedCount} ignoradas — máximo ${MAX_SLIDESHOW_PHOTOS} fotos)` : '';
      setSlideMsg(`${slides.length + loaded.length} fotos prontas no teu vídeo!${extraNote}`);
      onNotify(`${loaded.length} fotos adicionadas ao vídeo.`, 'success');
    }
  };

  const handleRemoveSlide = (id: string) => {
    setSlides((prev) => {
      const target = prev.find((s) => s.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const next = prev.filter((s) => s.id !== id);
      setSlideIndex((i) => Math.min(i, Math.max(0, next.length - 1)));
      return next;
    });
  };

  const handleClearSlides = () => {
    for (const s of slides) URL.revokeObjectURL(s.url);
    setSlides([]);
    setSlideIndex(0);
    setSlidePlaying(false);
    setSlideMsg('');
  };

  const handleSearchMusic = async () => {
    const q = musicLabel.trim();
    if (!q) {
      onNotify('Escreve o nome da música primeiro.', 'info');
      return;
    }
    setMusicSearching(true);
    try {
      const res = await fetch(`/api/music/search?q=${encodeURIComponent(q)}`);
      const data = await res.json().catch(() => ({}));
      setMusicSearchResults(Array.isArray(data.tracks) ? data.tracks.slice(0, 6) : []);
      if (!data.tracks || data.tracks.length === 0) {
        onNotify('Sem resultados encontrados para essa música.', 'info');
      }
    } catch {
      onNotify('Sem internet para procurar música agora.', 'error');
    } finally {
      setMusicSearching(false);
    }
  };

  const handlePickLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (audioUrl && audioUrl.startsWith('blob:')) URL.revokeObjectURL(audioUrl);
    const objUrl = URL.createObjectURL(file);
    setAudioUrl(objUrl);
    setAudioName(file.name.replace(/\.[a-z0-9]+$/i, ''));
    if (!musicLabel.trim()) setMusicLabel(file.name.replace(/\.[a-z0-9]+$/i, ''));
    onNotify('Áudio carregado do teu dispositivo!', 'success');
  };

  // Sync audio playback with slideshow playback
  useEffect(() => {
    const a = audioElRef.current;
    if (!a || !audioUrl) return;
    if (slidePlaying && !exporting && slides.length > 0) {
      void a.play().catch(() => {});
    } else if (!exporting) {
      a.pause();
    }
  }, [slidePlaying, audioUrl, exporting, slides.length]);

  // Live animated slideshow canvas loop
  useEffect(() => {
    if (tab !== 'slideshow' || slides.length === 0 || exporting) return;
    const canvas = slideCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let startTime = performance.now();
    let currentIdx = Math.min(slideIndex, slides.length - 1);

    const renderFrame = (now: number) => {
      const durMs = Math.max(1500, secondsPerSlide * 1000);
      const elapsed = now - startTime;
      const progress = slidePlaying ? Math.min(1, elapsed / durMs) : 0.45;
      const activeSlide = slides[currentIdx] ?? slides[0];
      drawSlideFrame(
        ctx,
        canvas.width,
        canvas.height,
        activeSlide,
        progress,
        transition,
        slideTitle,
        musicLabel,
        currentIdx,
        slides.length,
      );

      if (slidePlaying) {
        if (elapsed >= durMs) {
          startTime = now;
          currentIdx = (currentIdx + 1) % slides.length;
          setSlideIndex(currentIdx);
        }
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => { if (rafId) window.cancelAnimationFrame(rafId); };
  }, [tab, slides, slideIndex, slidePlaying, secondsPerSlide, transition, slideTitle, musicLabel, exporting]);

  const handleExportSlideshowVideo = async () => {
    const canvas = slideCanvasRef.current;
    if (!canvas || slides.length === 0) {
      onNotify('Escolhe pelo menos 1 foto primeiro.', 'info');
      return;
    }
    if (typeof MediaRecorder === 'undefined' || !('captureStream' in canvas)) {
      onNotify('A gravação WebM não é suportada neste navegador.', 'error');
      return;
    }

    const mimeType = pickSupportedVideoMimeType((m) => MediaRecorder.isTypeSupported(m));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setExporting(true);
    setSlidePlaying(false);
    setExportProgress(0);

    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      });

      recorder.start();
      const durMs = Math.max(1500, secondsPerSlide * 1000);
      const totalMs = slides.length * durMs;
      const exportStart = performance.now();

      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          const totalElapsed = now - exportStart;
          if (totalElapsed >= totalMs) {
            setExportProgress(100);
            resolve();
            return;
          }
          const idx = Math.min(slides.length - 1, Math.floor(totalElapsed / durMs));
          const p = (totalElapsed % durMs) / durMs;
          drawSlideFrame(ctx, canvas.width, canvas.height, slides[idx], p, transition, slideTitle, musicLabel, idx, slides.length);
          setExportProgress(Math.round((totalElapsed / totalMs) * 100));
          window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });

      recorder.stop();
      const blob = await donePromise;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `viva-video-fotos-${Date.now()}.webm`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setSlideMsg(`Vídeo exportado com ${slides.length} fotos! (${Math.round(blob.size / 1024)} KB)`);
      onNotify('Vídeo WebM gravado e descarregado!', 'success');
    } catch {
      onNotify('Não foi possível exportar o vídeo neste navegador.', 'error');
    } finally {
      setExporting(false);
    }
  };

  // === Tab 2: Cenas Animadas (existing procedural video generator) ===
  const [title, setTitle] = useState('');
  const [style, setStyle] = useState<ImageStyle>('Futurista');
  const [duration, setDuration] = useState(6);
  const [activeId, setActiveId] = useState<string>(videos[0]?.id ?? '');
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const activeVideo = videos.find((v) => v.id === activeId) ?? videos[0];

  useEffect(() => {
    if (!activeVideo && videos.length > 0) setActiveId(videos[0].id);
  }, [videos, activeVideo]);

  useEffect(() => {
    if (tab !== 'scenes') return;
    const canvas = sceneCanvasRef.current;
    if (!canvas || !activeVideo) return;
    let rafId = 0;
    const render = () => {
      renderProceduralArtwork(canvas, activeVideo.title, activeVideo.style, activeVideo.seed, phaseRef.current);
      if (playing) {
        phaseRef.current += 0.035;
        rafId = window.requestAnimationFrame(render);
      }
    };
    render();
    return () => { if (rafId) window.cancelAnimationFrame(rafId); };
  }, [tab, activeVideo, playing]);

  const handleSubmitScene = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim() || `Cena ${style} #${videos.length + 1}`;
    onCreateVideo(cleanTitle, style, duration);
    setTitle('');
    setPlaying(true);
  };

  const handleExportSceneWebm = () => {
    const canvas = sceneCanvasRef.current;
    if (!canvas || !activeVideo || typeof MediaRecorder === 'undefined' || !('captureStream' in canvas)) {
      onNotify('Exportação de vídeo não suportada neste navegador.', 'info');
      return;
    }
    try {
      const mimeType = pickSupportedVideoMimeType((m) => MediaRecorder.isTypeSupported(m));
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `viva-video-${activeVideo.seed}.webm`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setRecording(false);
        onNotify('Vídeo exportado.', 'success');
      };
      setPlaying(true);
      setRecording(true);
      recorder.start();
      window.setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, Math.min(8, activeVideo.durationSeconds) * 1000);
    } catch {
      setRecording(false);
      onNotify('Não foi possível gravar o vídeo neste dispositivo.', 'error');
    }
  };

  return (
    <div className="screen-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnVideo}</h1>
            <p className="text-sm text-slate-300">Cria vídeo com até 50 fotos + música real ou cenas animadas offline.</p>
          </div>
        </div>

        <div className="flex rounded-xl border border-white/15 bg-[#0f162b] p-1">
          <button type="button" onClick={() => setTab('slideshow')} data-testid="tab-video-photos" className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'slideshow' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Vídeo com Fotos ({slides.length}/{MAX_SLIDESHOW_PHOTOS})
          </button>
          <button type="button" onClick={() => setTab('scenes')} className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'scenes' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Cenas Animadas
          </button>
        </div>
      </div>

      {tab === 'slideshow' && (
        <div className="space-y-5" data-testid="slideshow-studio">
          <div className="space-y-4 rounded-2xl border border-amber-400/30 bg-[#0f162b] p-5 sm:p-6">
            {/* Step 1: Multiple photos picker */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-white">1. Escolhe até 50 fotos</h2>
                <p className="text-xs text-slate-400">Fotos da família, festas, viagens ou momentos — ficam só no teu dispositivo.</p>
              </div>
              <div className="flex items-center gap-2">
                <input ref={multiFileRef} type="file" multiple accept="image/*" onChange={(e) => void handleAddPhotos(e)} className="hidden" />
                <button
                  type="button"
                  onClick={() => multiFileRef.current?.click()}
                  disabled={slides.length >= MAX_SLIDESHOW_PHOTOS}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" /> Adicionar Fotos ({slides.length}/{MAX_SLIDESHOW_PHOTOS})
                </button>
                {slides.length > 0 && (
                  <button type="button" onClick={handleClearSlides} className="inline-flex h-10 items-center gap-1 rounded-xl bg-rose-500/20 px-3 text-xs font-semibold text-rose-300 hover:bg-rose-500/30">
                    <Trash2 className="h-3.5 w-3.5" /> Limpar
                  </button>
                )}
              </div>
            </div>

            {/* Step 2: Music & title */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="video-music-name" className="block text-xs font-semibold text-slate-200">2. Escreve a música (ou carrega áudio local)</label>
                <div className="flex gap-2">
                  <input
                    id="video-music-name"
                    type="text"
                    value={musicLabel}
                    onChange={(e) => setMusicLabel(e.target.value)}
                    placeholder="Ex: Te Perdi Mas Nunca Esqueci - Obito"
                    className="h-11 flex-1 rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                  <button type="button" disabled={musicSearching} onClick={() => void handleSearchMusic()} className="inline-flex h-11 items-center gap-1 rounded-xl bg-violet-600 px-3.5 text-xs font-bold text-white hover:bg-violet-500 shrink-0">
                    {musicSearching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />} Procurar
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input ref={audioFileRef} type="file" accept="audio/*" onChange={handlePickLocalAudio} className="hidden" />
                  <button type="button" onClick={() => audioFileRef.current?.click()} className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-[#16203d] px-2.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10">
                    <Music className="h-3 w-3" /> {audioName ? `Áudio: ${audioName}` : 'Usar MP3 do meu telefone'}
                  </button>
                  {audioUrl && (
                    <button type="button" onClick={() => { setAudioUrl(''); setAudioName(''); }} className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-500/15 px-2 text-[11px] font-semibold text-rose-300">
                      <X className="h-3 w-3" /> Tirar áudio
                    </button>
                  )}
                </div>
                {musicSearchResults.length > 0 && (
                  <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#070b17]">
                    {musicSearchResults.map((track) => (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          setMusicLabel(`${track.title} — ${track.artist}`);
                          setAudioUrl(track.previewUrl);
                          setAudioName(track.title);
                          setMusicSearchResults([]);
                          onNotify(`Música selecionada: ${track.title}`, 'success');
                        }}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs hover:bg-white/5"
                      >
                        <img src={track.coverUrl} alt="" className="h-8 w-8 rounded object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-semibold text-white">{track.title}</div>
                          <div className="truncate text-[11px] text-slate-400">{track.artist}</div>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-300">Usar</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="video-slide-title" className="block text-xs font-semibold text-slate-200">3. Título & Estilo de transição</label>
                <input
                  id="video-slide-title"
                  type="text"
                  value={slideTitle}
                  onChange={(e) => setSlideTitle(e.target.value)}
                  placeholder="Ex: Momentos em Família · Luanda"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {TRANSITIONS.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setTransition(tr.id)}
                      className={`h-8 rounded-lg border px-2.5 text-[11px] font-bold ${transition === tr.id ? 'border-amber-400/60 bg-amber-500/20 text-amber-200' : 'border-white/10 bg-[#16203d] text-slate-300'}`}
                    >
                      {tr.label}
                    </button>
                  ))}
                  <select
                    value={secondsPerSlide}
                    onChange={(e) => setSecondsPerSlide(Number(e.target.value))}
                    aria-label="Segundos por foto"
                    className="h-8 rounded-lg border border-white/15 bg-[#070b17] px-2 text-[11px] font-bold text-white"
                  >
                    {[2, 3, 4, 5].map((s) => <option key={s} value={s}>{s}s/foto</option>)}
                  </select>
                </div>
              </div>
            </div>

            {slideMsg && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">{slideMsg}</div>
            )}

            {audioUrl && <audio ref={audioElRef} src={audioUrl} loop className="hidden" />}

            {/* Gallery preview */}
            {slides.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300">Galeria do teu vídeo ({slides.length} fotos)</div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
                  {slides.map((s, idx) => (
                    <div
                      key={s.id}
                      className={`group relative aspect-square overflow-hidden rounded-lg border bg-[#070b17] ${idx === slideIndex ? 'border-amber-400' : 'border-white/10'}`}
                    >
                      <button type="button" onClick={() => setSlideIndex(idx)} className="block h-full w-full">
                        <img src={s.url} alt={s.name} className="h-full w-full object-cover" />
                      </button>
                      <span className="absolute left-1 top-1 rounded bg-black/75 px-1 text-[9px] font-bold text-white">{idx + 1}</span>
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 px-1 py-0.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button type="button" onClick={() => setSlides((prev) => moveArrayItem(prev, idx, idx - 1))} disabled={idx === 0} aria-label="Mover esquerda" className="text-white disabled:opacity-30"><ChevronLeft className="h-3 w-3" /></button>
                        <button type="button" onClick={() => handleRemoveSlide(s.id)} aria-label="Remover foto" className="text-rose-300"><X className="h-3 w-3" /></button>
                        <button type="button" onClick={() => setSlides((prev) => moveArrayItem(prev, idx, idx + 1))} disabled={idx === slides.length - 1} aria-label="Mover direita" className="text-white disabled:opacity-30"><ChevronRight className="h-3 w-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Live Slideshow Player & Real WebM Export */}
          {slides.length > 0 ? (
            <section className="overflow-hidden rounded-2xl border border-violet-400/35 bg-[#0f162b]">
              <div className="aspect-[16/9] w-full bg-[#070b17]">
                <canvas ref={slideCanvasRef} width={854} height={480} className="block h-full w-full object-contain" />
              </div>
              {exporting && (
                <div className="h-2 w-full bg-[#070b17]">
                  <div className="h-full bg-amber-400 transition-all" style={{ width: `${exportProgress}%` }} />
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => setSlidePlaying((p) => !p)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-xs font-bold text-white hover:bg-violet-500 disabled:opacity-50"
                  >
                    {slidePlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {slidePlaying ? 'Pausar' : 'Reproduzir'}
                  </button>
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => setSlideIndex((i) => (i - 1 + slides.length) % slides.length)}
                    aria-label="Slide anterior"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16203d] text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={exporting}
                    onClick={() => setSlideIndex((i) => (i + 1) % slides.length)}
                    aria-label="Próximo slide"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16203d] text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => void handleExportSlideshowVideo()}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
                >
                  {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  {exporting ? `A gravar vídeo... ${exportProgress}%` : 'Gravar & Baixar Vídeo (.webm)'}
                </button>
              </div>
              <p className="border-t border-white/10 px-4 py-2 text-[11px] text-slate-400">
                Nota: a música toca em direto na pré-visualização. O ficheiro descarregado (<strong>.webm</strong>) guarda a sequência animada de todas as tuas fotos pronta para ver ou editar.
              </p>
            </section>
          ) : (
            <button
              type="button"
              onClick={() => multiFileRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/15 bg-[#0f162b]/60 px-6 py-12 text-center hover:border-amber-400/50"
            >
              <Film className="h-9 w-9 text-amber-300" />
              <span className="text-sm font-bold text-white">Escolhe até 50 fotos para criar o teu vídeo</span>
              <span className="text-xs text-slate-400">Funciona com fotos da tua galeria, transições suaves e música real</span>
            </button>
          )}
        </div>
      )}

      {tab === 'scenes' && (
        <div className="space-y-6">
          <form onSubmit={handleSubmitScene} className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título da cena (ex: Aurora Galáctica)"
                className="h-12 md:col-span-2 rounded-xl border border-white/15 bg-[#070b17] px-4 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
              <select value={style} onChange={(e) => setStyle(e.target.value as ImageStyle)} className="h-12 rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none">
                {IMAGE_STYLES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="h-12 rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none">
                {[4, 6, 8].map((sec) => <option key={sec} value={sec}>{sec} s</option>)}
              </select>
            </div>
            <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500">
              <Film className="h-4 w-4" /> Criar Cena Animada
            </button>
          </form>

          {activeVideo && (
            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
              <div className="aspect-[16/9] w-full bg-[#070b17]">
                <canvas ref={sceneCanvasRef} width={720} height={405} className="block h-full w-full object-cover" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="text-xs text-violet-300">{activeVideo.style} · {activeVideo.durationSeconds}s</div>
                  <h2 className="font-display text-lg font-bold text-white">{activeVideo.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setPlaying((p) => !p)} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-500">
                    {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {playing ? t.pause : t.play}
                  </button>
                  <button type="button" disabled={recording} onClick={handleExportSceneWebm} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50">
                    <Download className="h-3.5 w-3.5" /> {recording ? 'A gravar...' : 'WebM'}
                  </button>
                </div>
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-white">{t.recentCreations}</h2>
            <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
              {videos.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <button type="button" onClick={() => { setActiveId(v.id); setPlaying(true); }} className="min-w-0 flex-1 text-left">
                    <div className={`truncate font-semibold ${v.id === activeVideo?.id ? 'text-violet-300' : 'text-white'}`}>{v.title}</div>
                    <div className="text-xs text-slate-400 tabular-nums">{v.style} · {v.durationSeconds}s</div>
                  </button>
                  <button type="button" onClick={() => onDeleteVideo(v.id)} aria-label={t.delete} className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16203d] text-slate-300 hover:bg-rose-500/20 hover:text-rose-300">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
