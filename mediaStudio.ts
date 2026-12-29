export const MAX_SLIDESHOW_PHOTOS = 50;

export interface PhotoAdjustments {
  brightness: number; // 50 to 160
  contrast: number;   // 50 to 160
  saturate: number;   // 0 to 200
  sepia: number;      // 0 to 100
  grayscale: number;  // 0 to 100
  zoom: number;       // 1 to 1.8
}

export const DEFAULT_PHOTO_ADJUSTMENTS: PhotoAdjustments = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  sepia: 0,
  grayscale: 0,
  zoom: 1,
};

export type SlideTransition = 'zoom' | 'pan' | 'fade' | 'pulse';

export type PhotoSticker = 'none' | 'glasses' | 'crown' | 'frame';

export function clampSlideshowPhotos<T, U = T>(existing: T[], incoming: U[], max = MAX_SLIDESHOW_PHOTOS): {
  keptCount: number;
  added: U[];
  addedCount: number;
  droppedCount: number;
} {
  const remaining = Math.max(0, max - existing.length);
  const added = incoming.slice(0, remaining);
  return {
    keptCount: existing.length + added.length,
    added,
    addedCount: added.length,
    droppedCount: Math.max(0, incoming.length - added.length),
  };
}

export function buildPhotoFilterCss(adj: PhotoAdjustments): string {
  const b = Math.max(40, Math.min(200, Math.round(adj.brightness)));
  const c = Math.max(40, Math.min(200, Math.round(adj.contrast)));
  const s = Math.max(0, Math.min(240, Math.round(adj.saturate)));
  const sep = Math.max(0, Math.min(100, Math.round(adj.sepia)));
  const g = Math.max(0, Math.min(100, Math.round(adj.grayscale)));
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%) sepia(${sep}%) grayscale(${g}%)`;
}

export function computeSlideKenBurns(progress: number, effect: SlideTransition): {
  scale: number;
  tx: number;
  ty: number;
  alpha: number;
} {
  const p = Math.max(0, Math.min(1, progress));
  const fadeEdge = 0.12;
  const alpha = p < fadeEdge ? p / fadeEdge : p > 1 - fadeEdge ? (1 - p) / fadeEdge : 1;

  if (effect === 'pan') {
    return { scale: 1.16, tx: (p - 0.5) * 0.1, ty: 0, alpha };
  }
  if (effect === 'pulse') {
    const wave = Math.sin(p * Math.PI);
    return { scale: 1.02 + wave * 0.09, tx: 0, ty: 0, alpha };
  }
  if (effect === 'fade') {
    return { scale: 1.03, tx: 0, ty: 0, alpha };
  }
  // zoom (default cinematic Ken Burns)
  return { scale: 1.0 + p * 0.14, tx: 0, ty: (0.5 - p) * 0.02, alpha };
}

export function pickSupportedVideoMimeType(isSupported: (mime: string) => boolean): string {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  for (const mime of candidates) {
    if (isSupported(mime)) return mime;
  }
  return '';
}

export function sanitizeExternalUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '#';
  } catch {
    return '#';
  }
}

export function formatTickerHeadline(title: string, source: string): string {
  const cleanTitle = title.replace(/\s+/g, ' ').trim();
  const cleanSource = source.replace(/\s+/g, ' ').trim();
  return cleanSource ? `${cleanTitle} — ${cleanSource}` : cleanTitle;
}

export function moveArrayItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= items.length || toIndex >= items.length || fromIndex === toIndex) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}
