import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Download, ExternalLink, Heart, Image as ImageIcon,
  Loader2, RotateCcw, Search, Sliders, Sparkles, Trash2, Upload, Wand2, X,
} from 'lucide-react';
import type { FavoriteItem, GeneratedImage, ImageStyle, MotionEffect, RealPhotoResult } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { IMAGE_IDEAS, IMAGE_STYLES } from '../data/seedData';
import { createArtworkDataUrl, renderProceduralArtwork } from '../utils/artGenerator';
import {
  buildPhotoFilterCss,
  DEFAULT_PHOTO_ADJUSTMENTS,
  sanitizeExternalUrl,
  type PhotoAdjustments,
  type PhotoSticker,
} from '../utils/mediaStudio';

interface Props {
  images: GeneratedImage[];
  favorites: FavoriteItem[];
  t: TranslationDict;
  onBack: () => void;
  onCreateImage: (prompt: string, style: ImageStyle) => void;
  onSaveRealAIImage: (prompt: string, style: ImageStyle, imageUrl: string, motionEffect?: MotionEffect) => void;
  onToggleFavorite: (id: string) => void;
  onToggleFavoriteItem: (item: FavoriteItem) => void;
  onDeleteImage: (id: string) => void;
}

const EXTRA_IDEAS = [
  'Um leão majestoso em Luanda ao pôr do sol',
  'Um cão a jogar bola',
  'Jogador de futebol a marcar golo com luzes roxas',
  ...IMAGE_IDEAS,
];

const EDIT_PRESETS: Array<{ id: string; label: string; adj: PhotoAdjustments }> = [
  { id: 'natural', label: 'Natural', adj: DEFAULT_PHOTO_ADJUSTMENTS },
  { id: 'beauty', label: 'Mais Bonito', adj: { brightness: 108, contrast: 112, saturate: 122, sepia: 4, grayscale: 0, zoom: 1 } },
  { id: 'cinema', label: 'Cinema', adj: { brightness: 96, contrast: 126, saturate: 108, sepia: 12, grayscale: 0, zoom: 1.05 } },
  { id: 'luanda', label: 'Pôr do Sol', adj: { brightness: 106, contrast: 110, saturate: 132, sepia: 28, grayscale: 0, zoom: 1 } },
  { id: 'bw', label: 'Preto & Branco', adj: { brightness: 105, contrast: 122, saturate: 0, sepia: 0, grayscale: 100, zoom: 1 } },
];

const STICKERS: Array<{ id: PhotoSticker; label: string }> = [
  { id: 'none', label: 'Sem adereço' },
  { id: 'frame', label: 'Moldura Dourada' },
  { id: 'glasses', label: 'Óculos Escuros' },
  { id: 'crown', label: 'Coroa' },
];

function buildPollinationsUrl(prompt: string, style: ImageStyle): string {
  const styleHint =
    style === 'Anime' ? 'anime cartoon illustration style'
      : style === 'Realista' ? 'photorealistic, ultra detailed'
        : style === 'Cinematográfico' ? 'cinematic dramatic lighting, movie still'
          : style === 'Pintura Digital' ? 'digital painting art'
            : style === 'Geométrico' ? 'modern geometric vector art'
              : 'futuristic neon cyberpunk';
  const fullPrompt = `${prompt.trim()}, ${styleHint}`;
  const seed = Math.floor(Math.random() * 999999);
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=768&height=512&model=flux&nologo=true&seed=${seed}`;
}

function motionClass(effect?: MotionEffect): string {
  if (!effect || effect === 'none') return '';
  if (effect === 'zoom') return 'viva-motion-zoom';
  if (effect === 'pan') return 'viva-motion-pan';
  if (effect === 'float') return 'viva-motion-float';
  if (effect === 'pulse') return 'viva-motion-pulse';
  return '';
}

function compressFileToDataUrl(file: File, maxDim = 1280): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_error'));
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('img_error'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: raw, mimeType: file.type || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.88), mimeType: 'image/jpeg' });
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  });
}

function renderEditedPhotoToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  adj: PhotoAdjustments,
  caption: string,
  sticker: PhotoSticker,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const maxW = 960;
  const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = Math.min(maxW, Math.max(480, img.naturalWidth));
  const h = Math.round(w * ratio);
  canvas.width = w;
  canvas.height = h;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.filter = buildPhotoFilterCss(adj);
  const z = Math.max(1, Math.min(1.8, adj.zoom));
  const dw = w * z;
  const dh = h * z;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  ctx.restore();

  if (sticker === 'frame') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(10, Math.round(w * 0.022));
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    const inset = Math.round(w * 0.036);
    ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  } else if (sticker === 'glasses') {
    const gw = w * 0.36;
    const gh = h * 0.095;
    const gx = (w - gw) / 2;
    const gy = h * 0.34;
    ctx.save();
    ctx.fillStyle = '#090b10';
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = Math.max(3, Math.round(w * 0.006));
    const lensW = gw * 0.42;
    ctx.fillRect(gx, gy, lensW, gh);
    ctx.strokeRect(gx, gy, lensW, gh);
    ctx.fillRect(gx + gw - lensW, gy, lensW, gh);
    ctx.strokeRect(gx + gw - lensW, gy, lensW, gh);
    ctx.fillRect(gx + lensW, gy + gh * 0.25, gw - lensW * 2, gh * 0.18);
    ctx.restore();
  } else if (sticker === 'crown') {
    const cw = w * 0.26;
    const ch = h * 0.12;
    const cx = w / 2;
    const cy = h * 0.12;
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = Math.max(2, Math.round(w * 0.004));
    ctx.beginPath();
    ctx.moveTo(cx - cw / 2, cy + ch);
    ctx.lineTo(cx - cw * 0.44, cy + ch * 0.15);
    ctx.lineTo(cx - cw * 0.18, cy + ch * 0.55);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + cw * 0.18, cy + ch * 0.55);
    ctx.lineTo(cx + cw * 0.44, cy + ch * 0.15);
    ctx.lineTo(cx + cw / 2, cy + ch);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  const cleanCap = caption.trim();
  if (cleanCap) {
    const fontSize = Math.max(20, Math.round(w * 0.048));
    ctx.save();
    const grad = ctx.createLinearGradient(0, h - fontSize * 2.8, 0, h);
    grad.addColorStop(0, 'rgba(7,11,23,0)');
    grad.addColorStop(1, 'rgba(7,11,23,0.82)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h - fontSize * 2.8, w, fontSize * 2.8);
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 8;
    ctx.fillText(cleanCap, w / 2, h - fontSize * 0.75, w - 40);
    ctx.restore();
  }
}

function ArtCanvas({ image }: { image: GeneratedImage }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (!image.imageUrl && ref.current) {
      renderProceduralArtwork(ref.current, image.prompt, image.style, image.seed);
    }
  }, [image.imageUrl, image.prompt, image.style, image.seed]);
  if (image.imageUrl) {
    return (
      <img
        src={image.imageUrl}
        alt={image.prompt}
        className={`block h-full w-full object-cover ${motionClass(image.motionEffect)}`}
      />
    );
  }
  return <canvas ref={ref} width={480} height={300} className="block h-full w-full object-cover" />;
}

export function ImageCreatorScreen({
  images,
  favorites,
  t,
  onBack,
  onCreateImage,
  onSaveRealAIImage,
  onToggleFavorite,
  onToggleFavoriteItem,
  onDeleteImage,
}: Props) {
  const [tab, setTab] = useState<'ai' | 'edit' | 'photos' | 'offline'>('ai');

  // === Tab 1: Criar Imagem (Só Imagem) ===
  const [engine, setEngine] = useState<'free' | 'gemini'>('free');
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<ImageStyle>('Realista');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewPrompt, setPreviewPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // === Tab 2: Editar Minha Foto (usa a foto REAL!) ===
  const editFileRef = useRef<HTMLInputElement | null>(null);
  const editCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editImgObjRef = useRef<HTMLImageElement | null>(null);
  const [sourcePhoto, setSourcePhoto] = useState('');
  const [sourceMime, setSourceMime] = useState('image/jpeg');
  const [editInstruction, setEditInstruction] = useState('');
  const [aiEditedPhoto, setAiEditedPhoto] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editMsg, setEditMsg] = useState('');
  const [adj, setAdj] = useState<PhotoAdjustments>(DEFAULT_PHOTO_ADJUSTMENTS);
  const [caption, setCaption] = useState('');
  const [sticker, setSticker] = useState<PhotoSticker>('none');

  // === Tab 3: Fotos Reais (Openverse) ===
  const [photoQuery, setPhotoQuery] = useState('Luanda Angola');
  const [photos, setPhotos] = useState<RealPhotoResult[]>([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [photosError, setPhotosError] = useState('');

  const handleGenerate = async () => {
    const clean = prompt.trim();
    if (!clean) {
      setAiError('Escreve primeiro o que queres criar (ex: "um leão em Luanda").');
      return;
    }

    setAiError('');
    if (engine === 'gemini') {
      setAiLoading(true);
      try {
        const res = await fetch('/api/ai/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: clean, style }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.imageUrl) {
          setAiError(
            data?.message ||
              'A geração via Gemini requer faturação ativa em Settings > Secrets. Muda para "Grátis (Pollinations)" acima!'
          );
          return;
        }
        const url = String(data.imageUrl);
        setPreviewUrl(url);
        setPreviewPrompt(clean);
        onSaveRealAIImage(clean, style, url, 'none');
      } catch {
        setAiError('Sem ligação ao servidor de IA agora. Usa o modo "Grátis (Pollinations)".');
      } finally {
        setAiLoading(false);
      }
      return;
    }

    const url = buildPollinationsUrl(clean, style);
    setAiLoading(true);
    setPreviewUrl(url);
    setPreviewPrompt(clean);
  };

  const handlePreviewLoad = () => {
    setAiLoading(false);
    setAiError('');
    if (previewUrl && previewPrompt && !previewUrl.startsWith('data:')) {
      if (!images.some((i) => i.imageUrl === previewUrl)) {
        onSaveRealAIImage(previewPrompt, style, previewUrl, 'none');
      }
    }
  };

  const handlePreviewError = () => {
    setAiLoading(false);
    setPreviewUrl('');
    setAiError(
      'O gerador gratuito Pollinations está temporariamente ocupado (limite de 1 imagem a cada 45s por rede). Aguarda uns segundos ou abre "Fotos Reais".'
    );
  };

  // === Photo Editor handlers ===
  const handleSelectPhotoToEdit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setEditError('Escolhe um ficheiro de imagem válido (JPG, PNG ou WebP).');
      return;
    }
    try {
      const { dataUrl, mimeType } = await compressFileToDataUrl(file, 1280);
      setSourcePhoto(dataUrl);
      setSourceMime(mimeType);
      setAiEditedPhoto('');
      setEditError('');
      setEditMsg('Tua foto carregada! Escreve o que queres mudar com IA ou ajusta os controlos offline abaixo.');
      setAdj(DEFAULT_PHOTO_ADJUSTMENTS);
      setCaption('');
      setSticker('none');
    } catch {
      setEditError('Não foi possível ler esta foto. Tenta outra imagem.');
    }
  };

  // Load source image once when photo changes (or when switching back to edit tab)
  useEffect(() => {
    if (!sourcePhoto || tab !== 'edit') return;
    const img = new Image();
    img.onload = () => {
      editImgObjRef.current = img;
      if (editCanvasRef.current) {
        renderEditedPhotoToCanvas(editCanvasRef.current, img, adj, caption, sticker);
      }
    };
    img.src = sourcePhoto;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourcePhoto, tab]);

  useEffect(() => {
    if (tab === 'edit' && editImgObjRef.current && editCanvasRef.current) {
      renderEditedPhotoToCanvas(editCanvasRef.current, editImgObjRef.current, adj, caption, sticker);
    }
  }, [tab, adj, caption, sticker]);

  const handleEditWithAI = async () => {
    if (!sourcePhoto) {
      setEditError('Envia primeiro a tua foto real!');
      return;
    }
    const clean = editInstruction.trim();
    if (!clean) {
      setEditError('Escreve o que queres mudar na tua foto (ex: "põe óculos escuros e deixa mais bonito").');
      return;
    }
    setEditLoading(true);
    setEditError('');
    setEditMsg('');
    try {
      const res = await fetch('/api/ai/edit-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: sourcePhoto,
          imageMimeType: sourceMime,
          instruction: clean,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.imageUrl) {
        setEditError(
          data?.message ||
            'A edição IA na nuvem não respondeu agora. Usa já o Editor Rápido Offline na tua foto real abaixo!'
        );
        return;
      }
      const editedUrl = String(data.imageUrl);
      setAiEditedPhoto(editedUrl);
      setEditMsg('Tua foto real foi editada pela IA mantendo a tua identidade!');
      onSaveRealAIImage(`Editada: ${clean}`, 'Realista', editedUrl, 'none');
    } catch {
      setEditError('Sem ligação ao servidor de edição IA agora. Usa o Editor Rápido Offline abaixo!');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDownloadLocalEdited = () => {
    const canvas = editCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `viva-foto-editada-${Date.now()}.png`;
    a.click();
    onSaveRealAIImage(caption.trim() || 'Minha foto editada', 'Realista', dataUrl, 'none');
    setEditMsg('Foto editada guardada e descarregada!');
  };

  const handleDownloadUrl = async (url: string, filename: string) => {
    if (url.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      return;
    }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('download failed');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(objUrl), 2000);
    } catch {
      const a = document.createElement('a');
      a.href = sanitizeExternalUrl(url);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
    }
  };

  const fetchPhotos = useCallback(async (q: string) => {
    const clean = q.trim() || 'Luanda Angola';
    setPhotosLoading(true);
    setPhotosError('');
    try {
      const res = await fetch(`/api/images/search?q=${encodeURIComponent(clean)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPhotosError(data?.message || 'Não foi possível carregar fotos reais.');
        setPhotos([]);
        return;
      }
      setPhotos(Array.isArray(data.photos) ? data.photos : []);
    } catch {
      setPhotosError('Sem ligação à pesquisa de fotos agora.');
      setPhotos([]);
    } finally {
      setPhotosLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'photos' && photos.length === 0) {
      void fetchPhotos(photoQuery);
    }
  }, [tab, photos.length, photoQuery, fetchPhotos]);

  const submitOffline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setAiError('Escreve primeiro o título da capa.');
      return;
    }
    setAiError('');
    onCreateImage(prompt.trim(), style);
    setPrompt('');
  };

  const isFavPhoto = (id: string) => favorites.some((f) => f.id === `pho-${id}`);

  return (
    <div className="screen-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.imageTitle}</h1>
            <p className="text-sm text-slate-300">Cria imagens reais por IA, edita a tua própria foto e pesquisa fotos HD.</p>
          </div>
        </div>

        <div className="flex flex-wrap rounded-xl border border-white/15 bg-[#0f162b] p-1 gap-1">
          <button type="button" onClick={() => setTab('ai')} className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'ai' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Criar Imagem
          </button>
          <button type="button" onClick={() => setTab('edit')} data-testid="tab-edit-photo" className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'edit' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Editar Minha Foto
          </button>
          <button type="button" onClick={() => setTab('photos')} className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'photos' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Fotos Reais
          </button>
          <button type="button" onClick={() => setTab('offline')} className={`h-9 rounded-lg px-3 text-xs font-bold ${tab === 'offline' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}>
            Capas Offline
          </button>
        </div>
      </div>

      {/* TAB 1: CRIAR IMAGEM (SÓ IMAGEM — SEM PEDIR CHAVE API!) */}
      {tab === 'ai' && (
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-violet-400/35 bg-[#0f162b] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-300">
                <Sparkles className="h-4 w-4" /> Motor de Criação (Sem precisar de chave)
              </div>
              <div className="flex rounded-xl border border-white/10 bg-[#070b17] p-1">
                <button
                  type="button"
                  onClick={() => { setEngine('free'); setAiError(''); }}
                  className={`h-8 rounded-lg px-3 text-xs font-bold ${engine === 'free' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  Grátis (Pollinations)
                </button>
                <button
                  type="button"
                  onClick={() => { setEngine('gemini'); setAiError(''); }}
                  className={`h-8 rounded-lg px-3 text-xs font-bold ${engine === 'gemini' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  Gemini IA
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label htmlFor="img-ai-p" className="mb-1.5 block text-sm font-medium text-slate-200">Escreve o que queres criar</label>
                <textarea
                  id="img-ai-p"
                  rows={2}
                  value={prompt}
                  onChange={(e) => { setPrompt(e.target.value); setAiError(''); }}
                  placeholder="Ex: um leão em Luanda ao pôr do sol..."
                  className="w-full rounded-xl border border-white/15 bg-[#070b17] p-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="img-ai-s" className="mb-1.5 block text-sm font-medium text-slate-200">{t.imageStyleLabel}</label>
                <select id="img-ai-s" value={style} onChange={(e) => setStyle(e.target.value as ImageStyle)} className="h-12 w-full rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none">
                  {IMAGE_STYLES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {EXTRA_IDEAS.map((idea) => (
                <button key={idea} type="button" onClick={() => setPrompt(idea)} className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1.5 text-xs text-slate-200 hover:border-violet-400/50">{idea}</button>
              ))}
            </div>

            {aiError && (
              <div role="alert" className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200 space-y-2">
                <p>{aiError}</p>
                <button type="button" onClick={() => setTab('photos')} className="inline-flex items-center gap-1 font-bold underline">
                  Abrir pesquisa de Fotos Reais agora
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void handleGenerate()}
                className="inline-flex h-12 flex-1 min-w-[200px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-bold text-white hover:bg-violet-500 disabled:opacity-60"
              >
                {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                {aiLoading ? 'A criar imagem...' : 'Criar Imagem'}
              </button>
              <button
                type="button"
                onClick={() => setTab('edit')}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#16203d] px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                <Sliders className="h-4 w-4" /> Editar Minha Foto
              </button>
            </div>
          </div>

          {(previewUrl || aiLoading) && (
            <section className="overflow-hidden rounded-2xl border border-violet-400/40 bg-[#0f162b]" data-testid="ai-result-stage">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-violet-300">Imagem Gerada</span>
                  <h2 className="truncate font-display text-sm font-bold text-white">{previewPrompt || 'A processar...'}</h2>
                </div>
                {previewUrl && !aiLoading && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleDownloadUrl(previewUrl, `viva-ia-${Date.now()}.jpg`)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white hover:bg-violet-500"
                    >
                      <Download className="h-3.5 w-3.5" /> Baixar
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPreviewUrl(''); setPreviewPrompt(''); }}
                      aria-label="Fechar pré-visualização"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-300 hover:bg-white/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <div className="relative mx-auto aspect-[16/10] w-full max-w-2xl overflow-hidden bg-[#070b17]">
                {aiLoading && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#070b17]/85 text-sm text-slate-200">
                    <Loader2 className="h-7 w-7 animate-spin text-violet-400" />
                    <span>A criar a tua imagem... espera uns segundos!</span>
                  </div>
                )}
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={previewPrompt}
                    onLoad={handlePreviewLoad}
                    onError={handlePreviewError}
                    className="block h-full w-full object-cover"
                  />
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: EDITAR MINHA FOTO (edita a foto REAL da pessoa — NÃO cria boneco!) */}
      {tab === 'edit' && (
        <div className="space-y-5" data-testid="photo-editor-section">
          <div className="space-y-4 rounded-2xl border border-violet-400/35 bg-[#0f162b] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">Editar Minha Foto (Real)</h2>
                <p className="text-xs text-slate-300">Envia a <strong>TUA foto</strong>. O VIVA+ edita a tua foto real — nunca te troca por boneco!</p>
              </div>
              <div className="flex items-center gap-2">
                <input ref={editFileRef} type="file" accept="image/*" onChange={(e) => void handleSelectPhotoToEdit(e)} className="hidden" />
                <button
                  type="button"
                  onClick={() => editFileRef.current?.click()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-violet-600 px-4 text-xs font-bold text-white hover:bg-violet-500"
                >
                  <Upload className="h-4 w-4" /> {sourcePhoto ? 'Trocar foto' : 'Enviar Minha Foto'}
                </button>
                {sourcePhoto && (
                  <button
                    type="button"
                    onClick={() => { setSourcePhoto(''); setAiEditedPhoto(''); setEditError(''); setEditMsg(''); }}
                    aria-label="Limpar foto"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {!sourcePhoto ? (
              <button
                type="button"
                onClick={() => editFileRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/20 bg-[#070b17]/60 px-6 py-12 text-center hover:border-violet-400/50"
              >
                <Upload className="h-8 w-8 text-violet-300" />
                <span className="text-sm font-bold text-white">Toca aqui para escolher a tua foto</span>
                <span className="text-xs text-slate-400">JPG, PNG ou WebP — edição privada e segura</span>
              </button>
            ) : (
              <div className="space-y-5">
                {/* 1. AI Real Edit instruction */}
                <div className="space-y-3 rounded-xl border border-violet-400/25 bg-[#070b17]/75 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-violet-300">
                    <Sparkles className="h-4 w-4" /> Edição com IA Real (mantém o teu rosto)
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={editInstruction}
                      onChange={(e) => { setEditInstruction(e.target.value); setEditError(''); }}
                      placeholder="O que mudar? Ex: põe óculos escuros, deixa mais bonito, muda o fundo para Luanda à noite..."
                      className="h-11 flex-1 rounded-xl border border-white/15 bg-[#0f162b] px-4 text-sm text-white focus:border-violet-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={editLoading}
                      onClick={() => void handleEditWithAI()}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500 disabled:opacity-60 shrink-0"
                    >
                      {editLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                      {editLoading ? 'A editar...' : 'Editar com IA'}
                    </button>
                  </div>
                </div>

                {editError && (
                  <div role="alert" className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">{editError}</div>
                )}
                {editMsg && !editError && (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">{editMsg}</div>
                )}

                {/* Before / After AI Edit Result */}
                {aiEditedPhoto && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#070b17]">
                      <div className="border-b border-white/10 px-3 py-1.5 text-[11px] font-bold uppercase text-slate-400">Original</div>
                      <img src={sourcePhoto} alt="Foto original" className="block max-h-80 w-full object-contain" />
                    </div>
                    <div className="overflow-hidden rounded-xl border border-emerald-400/40 bg-[#070b17]">
                      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                        <span className="text-[11px] font-bold uppercase text-emerald-300">Editada pela IA</span>
                        <button
                          type="button"
                          onClick={() => void handleDownloadUrl(aiEditedPhoto, `viva-ia-editada-${Date.now()}.png`)}
                          className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white"
                        >
                          <Download className="h-3 w-3" /> Baixar
                        </button>
                      </div>
                      <img src={aiEditedPhoto} alt="Foto editada pela IA" className="block max-h-80 w-full object-contain" />
                    </div>
                  </div>
                )}

                {/* 2. Offline Instant Real Photo Editor */}
                <div className="grid grid-cols-1 gap-5 rounded-xl border border-white/10 bg-[#070b17]/75 p-4 lg:grid-cols-[1.2fr_1fr]">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-300">Editor Rápido Offline (100% Grátis)</span>
                      <button
                        type="button"
                        onClick={() => { setAdj(DEFAULT_PHOTO_ADJUSTMENTS); setCaption(''); setSticker('none'); }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" /> Repor
                      </button>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-white/15 bg-black/50">
                      <canvas ref={editCanvasRef} className="block max-h-[380px] w-full object-contain" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="mb-1.5 text-xs font-semibold text-slate-300">Filtros rápidos</div>
                      <div className="flex flex-wrap gap-1.5">
                        {EDIT_PRESETS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setAdj(p.adj)}
                            className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1.5 text-xs font-semibold text-slate-100 hover:border-violet-400/50"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <label className="block">
                        <span className="flex justify-between text-slate-300"><span>Brilho</span><span className="tabular-nums">{adj.brightness}%</span></span>
                        <input type="range" min={50} max={160} value={adj.brightness} onChange={(e) => setAdj((a) => ({ ...a, brightness: Number(e.target.value) }))} className="w-full accent-violet-500" />
                      </label>
                      <label className="block">
                        <span className="flex justify-between text-slate-300"><span>Contraste</span><span className="tabular-nums">{adj.contrast}%</span></span>
                        <input type="range" min={50} max={160} value={adj.contrast} onChange={(e) => setAdj((a) => ({ ...a, contrast: Number(e.target.value) }))} className="w-full accent-violet-500" />
                      </label>
                      <label className="block">
                        <span className="flex justify-between text-slate-300"><span>Cor / Saturação</span><span className="tabular-nums">{adj.saturate}%</span></span>
                        <input type="range" min={0} max={200} value={adj.saturate} onChange={(e) => setAdj((a) => ({ ...a, saturate: Number(e.target.value) }))} className="w-full accent-violet-500" />
                      </label>
                      <label className="block">
                        <span className="flex justify-between text-slate-300"><span>Zoom / Foco</span><span className="tabular-nums">{adj.zoom.toFixed(2)}×</span></span>
                        <input type="range" min={1} max={1.8} step={0.02} value={adj.zoom} onChange={(e) => setAdj((a) => ({ ...a, zoom: Number(e.target.value) }))} className="w-full accent-violet-500" />
                      </label>
                    </div>

                    <div>
                      <div className="mb-1.5 text-xs font-semibold text-slate-300">Adereço</div>
                      <div className="flex flex-wrap gap-1.5">
                        {STICKERS.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSticker(s.id)}
                            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${sticker === s.id ? 'border-amber-400/60 bg-amber-500/20 text-amber-200' : 'border-white/10 bg-[#16203d] text-slate-300'}`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="photo-caption" className="mb-1 block text-xs font-semibold text-slate-300">Legenda na foto (opcional)</label>
                      <input
                        id="photo-caption"
                        type="text"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        placeholder="Ex: Luanda Vibes 2026"
                        className="h-10 w-full rounded-xl border border-white/15 bg-[#0f162b] px-3 text-xs text-white focus:border-violet-500 focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadLocalEdited}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <Download className="h-4 w-4" /> Guardar & Baixar Foto Editada (PNG)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FOTOS REAIS */}
      {tab === 'photos' && (
        <div className="space-y-5">
          <form onSubmit={(e) => { e.preventDefault(); void fetchPhotos(photoQuery); }} className="flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
              <input type="search" value={photoQuery} onChange={(e) => setPhotoQuery(e.target.value)} placeholder="Pesquisar fotos reais (ex: Luanda, Real Madrid, carros, espaço...)" className="h-11 w-full rounded-xl border border-white/15 bg-[#0f162b] pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none" />
            </div>
            <button type="submit" className="h-11 rounded-xl bg-violet-600 px-5 text-xs font-bold text-white hover:bg-violet-500">Buscar</button>
          </form>

          {photosLoading && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0f162b] py-14 text-sm text-slate-300">
              <Loader2 className="h-5 w-5 animate-spin text-violet-400" /> A pesquisar fotos reais em alta resolução...
            </div>
          )}

          {!photosLoading && photosError && (
            <div role="alert" className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center text-sm text-rose-200">{photosError}</div>
          )}

          {!photosLoading && !photosError && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="real-photos-grid">
              {photos.map((p) => {
                const fav = isFavPhoto(p.id);
                return (
                  <article key={p.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#070b17]">
                      <img src={sanitizeExternalUrl(p.thumbnailUrl)} alt={p.title} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                    <div className="p-3.5">
                      <p className="truncate text-xs font-semibold text-white">{p.title}</p>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleFavoriteItem({
                            id: `pho-${p.id}`,
                            kind: 'photo',
                            title: p.title,
                            subtitle: 'Foto real HD',
                            url: sanitizeExternalUrl(p.pageUrl || p.fullUrl),
                            thumbnailUrl: p.thumbnailUrl,
                            savedAt: new Date().toISOString().slice(0, 10),
                          })}
                          className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${fav ? 'bg-rose-500/20 text-rose-300' : 'bg-[#16203d] text-slate-200'}`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-current' : ''}`} /> {fav ? 'Salvo' : 'Salvar'}
                        </button>
                        <div className="flex gap-1.5">
                          <a href={sanitizeExternalUrl(p.fullUrl)} download target="_blank" rel="noopener noreferrer" aria-label="Baixar foto" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10">
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          <a href={sanitizeExternalUrl(p.pageUrl)} target="_blank" rel="noopener noreferrer" aria-label="Ver origem" className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CAPAS OFFLINE */}
      {tab === 'offline' && (
        <form onSubmit={submitOffline} className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6" noValidate>
          <p className="text-xs text-slate-300">Estúdio gráfico procedural offline para gerar capas rápidas sem internet (não usa IA na nuvem).</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Título da capa abstrata" className="h-12 md:col-span-2 rounded-xl border border-white/15 bg-[#070b17] px-4 text-sm text-white focus:border-violet-500 focus:outline-none" />
            <select value={style} onChange={(e) => setStyle(e.target.value as ImageStyle)} className="h-12 rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none">
              {IMAGE_STYLES.map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
          <button type="submit" className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500">
            <ImageIcon className="h-4 w-4" /> Gerar Capa Offline
          </button>
        </form>
      )}

      {tab !== 'photos' && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-white">{t.recentCreations}</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="images-grid">
            {images.map((img) => (
              <article key={img.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#070b17]"><ArtCanvas image={img} /></div>
                <div className="p-4">
                  <div className="text-xs font-medium text-violet-300">
                    {img.style} · {img.motionEffect && img.motionEffect !== 'none' ? 'Animada' : img.isRealAI ? 'IA Real / Editada' : 'Arte Offline'}
                  </div>
                  <p className="mt-1 text-sm font-medium text-white line-clamp-2">{img.prompt}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                    <button type="button" onClick={() => onToggleFavorite(img.id)} className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold ${img.favorite ? 'bg-rose-500/20 text-rose-300' : 'bg-[#16203d] text-slate-200'}`}>
                      <Heart className={`h-3.5 w-3.5 ${img.favorite ? 'fill-current' : ''}`} /> {img.favorite ? 'Favorito' : 'Guardar'}
                    </button>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (img.imageUrl) {
                            void handleDownloadUrl(img.imageUrl, `viva-${img.seed}.jpg`);
                          } else {
                            const a = document.createElement('a');
                            a.href = createArtworkDataUrl(img.prompt, img.style, img.seed);
                            a.download = `viva-${img.seed}.png`;
                            a.click();
                          }
                        }}
                        aria-label="Download"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16203d] text-slate-200 hover:bg-white/10"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => onDeleteImage(img.id)} aria-label={t.delete} className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16203d] text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
