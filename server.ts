import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getYouTubeApiKey(): string | null {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key || key === 'MY_YOUTUBE_API_KEY') return null;
  return key;
}

function getErrorInfo(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string; code?: number };
  const status = typeof anyErr?.status === 'number' ? anyErr.status : 500;
  const rawMessage = typeof anyErr?.message === 'string' ? anyErr.message : 'AI request failed';
  if (status === 429 || /429|quota|rate[- ]?limit/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'O limite temporário da IA na nuvem foi atingido. Tenta novamente em instantes ou usa uma chave com faturação nas Configurações > Secrets.',
    };
  }
  if (status === 403 || status === 401 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: status === 401 ? 401 : 403,
      message: 'A chave de IA configurada não tem permissão para este modelo. Verifica Settings > Secrets.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/<[^>]+>/g, '')
    .trim();
}

function safeHttpsUrl(raw: string): string {
  try {
    const u = new URL(raw);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    return '';
  } catch {
    return '';
  }
}

function formatCompactViews(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'Novo';
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace('.0', '')}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(count >= 100_000 ? 0 : 1).replace('.0', '')}K`;
  return String(count);
}

function formatRelativeDate(isoDate: string): string {
  const t = Date.parse(isoDate);
  if (!Number.isFinite(t)) return isoDate || 'Recente';
  const diffMs = Date.now() - t;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return mins <= 1 ? 'Agora' : `Há ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Há ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `Há ${days}d`;
  return new Date(t).toLocaleDateString('pt-PT');
}

function parseIsoDuration(iso: string): string {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 'Vídeo';
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  const s = Number(m[3] || 0);
  if (h > 0) return `${h}:${String(min).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(min).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function extractCitations(steps: unknown): Array<{ url: string; title: string }> {
  const sources: Array<{ url: string; title: string }> = [];
  const seen = new Set<string>();
  if (!Array.isArray(steps)) return sources;
  for (const step of steps) {
    if (step && typeof step === 'object' && (step as { type?: string }).type === 'model_output') {
      const content = (step as { content?: unknown[] }).content;
      if (!Array.isArray(content)) continue;
      for (const block of content) {
        if (block && typeof block === 'object' && (block as { type?: string }).type === 'text') {
          const anns = (block as { annotations?: unknown[] }).annotations;
          if (!Array.isArray(anns)) continue;
          for (const ann of anns) {
            if (ann && typeof ann === 'object' && (ann as { type?: string }).type === 'url_citation') {
              const url = safeHttpsUrl((ann as { url?: string }).url || '');
              if (url && !seen.has(url)) {
                seen.add(url);
                const title = (ann as { title?: string }).title || url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
                sources.push({ url, title });
              }
            }
          }
        }
      }
    }
  }
  return sources.slice(0, 8);
}

// Verified public official YouTube channel RSS feeds (live real videos, zero fakes)
const VERIFIED_YT_CHANNELS: Array<{ id: string; name: string; category: string }> = [
  { id: 'UCpcTrCXblq78GZrTUTLWeBw', name: 'FIFA', category: 'Desporto' },
  { id: 'UCTv-XvfzLX3i4IGWAm4sbmA', name: 'LALIGA EA SPORTS', category: 'Desporto' },
  { id: 'UCWJ2lWNubArHWmf3FIHbfcQ', name: 'NBA', category: 'Desporto' },
  { id: 'UCyGa1YEx9ST66rYrJTGIKOw', name: 'UEFA', category: 'Desporto' },
  { id: 'UCthbIFAxbXTTQEC7EcQvP1Q', name: 'BBC News Brasil', category: 'Notícias' },
  { id: 'UCvdwhh_fDyWccR42-rReZLw', name: 'CNN Brasil', category: 'Notícias' },
  { id: 'UC2Qw1dzXDBAZPwS7zm37g8g', name: 'COLORS', category: 'Música' },
  { id: 'UC_x5XG1OV2P6uZZ5FSM9Ttw', name: 'Google for Developers', category: 'Tech & Ciência' },
  { id: 'UCpVm7bg6pXKo1Pr6k5kxG9A', name: 'National Geographic', category: 'Tech & Ciência' },
  { id: 'UCAuUUnT6oDeKwE6v1NGQxug', name: 'TED', category: 'Tech & Ciência' },
];

interface RealVideoDTO {
  id: string;
  title: string;
  channel: string;
  category: string;
  thumbnailUrl: string;
  views: string;
  viewCount: number;
  duration: string;
  publishedAt: string;
  publishedLabel: string;
  url: string;
  embedUrl: string;
  source: 'youtube_api' | 'youtube_rss';
}

async function fetchYouTubeRssFeed(ch: { id: string; name: string; category: string }, limit = 6): Promise<RealVideoDTO[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(ch.id)}`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'VIVAPlus/2.0' },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    return entries.slice(0, limit).map((entry): RealVideoDTO | null => {
      const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
      if (!videoId || !/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return null;
      const title = decodeXmlEntities(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '');
      const channel = decodeXmlEntities(entry.match(/<name>([\s\S]*?)<\/name>/)?.[1] || ch.name);
      const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim() || '';
      const rawViews = Number(entry.match(/<media:statistics\s+views="(\d+)"/)?.[1] || '0');
      const thumbRaw = entry.match(/<media:thumbnail\s+url="([^"]+)"/)?.[1] || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      const thumbnailUrl = safeHttpsUrl(thumbRaw) || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      return {
        id: videoId,
        title: title || channel,
        channel,
        category: ch.category,
        thumbnailUrl,
        views: formatCompactViews(rawViews),
        viewCount: rawViews,
        duration: 'YouTube',
        publishedAt,
        publishedLabel: formatRelativeDate(publishedAt),
        url: `https://www.youtube.com/watch?v=${videoId}`,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        source: 'youtube_rss',
      };
    }).filter((v): v is RealVideoDTO => v !== null);
  } catch {
    return [];
  }
}

async function fetchYouTubeDataApi(q: string, category: string, region: string, apiKey: string): Promise<RealVideoDTO[]> {
  const safeRegion = /^[A-Z]{2}$/.test(region.toUpperCase()) ? region.toUpperCase() : 'PT';
  const searchQuery = q.trim() || (category === 'Desporto' ? 'futebol golos highlights' : category === 'Música' ? 'kizomba afro house amapiano official' : category === 'Notícias' ? 'notícias angola brasil portugal mundo hoje' : category === 'Tech & Ciência' ? 'tecnologia ciencia inovacao' : '');

  let videoIds: string[] = [];
  if (searchQuery) {
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=18&regionCode=${safeRegion}&q=${encodeURIComponent(searchQuery)}&key=${encodeURIComponent(apiKey)}`;
    const sRes = await fetch(searchUrl);
    if (!sRes.ok) {
      throw new Error(`YouTube API HTTP ${sRes.status}`);
    }
    const sJson = await sRes.json() as { items?: Array<{ id?: { videoId?: string } }> };
    videoIds = (sJson.items || []).map((it) => it.id?.videoId || '').filter((id) => /^[A-Za-z0-9_-]{6,20}$/.test(id));
  } else {
    const popUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&chart=mostPopular&maxResults=18&regionCode=${safeRegion}&key=${encodeURIComponent(apiKey)}`;
    const pRes = await fetch(popUrl);
    if (!pRes.ok) {
      throw new Error(`YouTube API HTTP ${pRes.status}`);
    }
    const pJson = await pRes.json() as { items?: Array<{ id: string; snippet?: { title?: string; channelTitle?: string; publishedAt?: string; thumbnails?: Record<string, { url?: string }> }; statistics?: { viewCount?: string }; contentDetails?: { duration?: string } }> };
    return (pJson.items || []).map((item) => {
      const viewsNum = Number(item.statistics?.viewCount || '0');
      const thumb = item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
      return {
        id: item.id,
        title: item.snippet?.title || 'Vídeo YouTube',
        channel: item.snippet?.channelTitle || 'YouTube',
        category: category && category !== 'Tendências' ? category : 'Tendências',
        thumbnailUrl: safeHttpsUrl(thumb) || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
        views: formatCompactViews(viewsNum),
        viewCount: viewsNum,
        duration: parseIsoDuration(item.contentDetails?.duration || ''),
        publishedAt: item.snippet?.publishedAt || '',
        publishedLabel: formatRelativeDate(item.snippet?.publishedAt || ''),
        url: `https://www.youtube.com/watch?v=${item.id}`,
        embedUrl: `https://www.youtube.com/embed/${item.id}`,
        source: 'youtube_api',
      };
    });
  }

  if (videoIds.length === 0) return [];
  const detailUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoIds.join(',')}&key=${encodeURIComponent(apiKey)}`;
  const dRes = await fetch(detailUrl);
  if (!dRes.ok) return [];
  const dJson = await dRes.json() as { items?: Array<{ id: string; snippet?: { title?: string; channelTitle?: string; publishedAt?: string; thumbnails?: Record<string, { url?: string }> }; statistics?: { viewCount?: string }; contentDetails?: { duration?: string } }> };
  return (dJson.items || []).map((item) => {
    const viewsNum = Number(item.statistics?.viewCount || '0');
    const thumb = item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`;
    return {
      id: item.id,
      title: item.snippet?.title || 'Vídeo YouTube',
      channel: item.snippet?.channelTitle || 'YouTube',
      category: category && category !== 'Tendências' ? category : 'YouTube',
      thumbnailUrl: safeHttpsUrl(thumb) || `https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`,
      views: formatCompactViews(viewsNum),
      viewCount: viewsNum,
      duration: parseIsoDuration(item.contentDetails?.duration || ''),
      publishedAt: item.snippet?.publishedAt || '',
      publishedLabel: formatRelativeDate(item.snippet?.publishedAt || ''),
      url: `https://www.youtube.com/watch?v=${item.id}`,
      embedUrl: `https://www.youtube.com/embed/${item.id}`,
      source: 'youtube_api',
    };
  });
}

// Region mapping for real Google News RSS
const NEWS_REGIONS: Record<string, { label: string; rssUrl: string }> = {
  mundo: { label: 'Mundo', rssUrl: 'https://news.google.com/rss?hl=pt-PT&gl=PT&ceid=PT:pt-150' },
  angola: { label: 'Angola', rssUrl: 'https://news.google.com/rss/search?q=Angola&hl=pt-PT&gl=PT&ceid=PT:pt-150' },
  brasil: { label: 'Brasil', rssUrl: 'https://news.google.com/rss?hl=pt-BR&gl=BR&ceid=BR:pt-419' },
  portugal: { label: 'Portugal', rssUrl: 'https://news.google.com/rss?hl=pt-PT&gl=PT&ceid=PT:pt-150' },
  eua: { label: 'EUA', rssUrl: 'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en' },
  europa: { label: 'Europa', rssUrl: 'https://news.google.com/rss/search?q=Europa+OR+Europe&hl=pt-PT&gl=PT&ceid=PT:pt-150' },
  asia: { label: 'Ásia', rssUrl: 'https://news.google.com/rss/search?q=%C3%81sia+OR+Japan+OR+China&hl=pt-PT&gl=PT&ceid=PT:pt-150' },
  desporto: { label: 'Desporto', rssUrl: 'https://news.google.com/rss/search?q=futebol+Real+Madrid+OR+Girabola+OR+Petro+Luanda+OR+NBA&hl=pt-PT&gl=PT&ceid=PT:pt-150' },
};

interface LiveNewsDTO {
  id: string;
  title: string;
  source: string;
  description?: string;
  imageUrl?: string;
  url: string;
  publishedAt: string;
  publishedLabel: string;
  region: string;
}

async function fetchLiveGoogleNews(region: string, q: string, limit = 18): Promise<LiveNewsDTO[]> {
  const cleanQ = q.trim();
  const key = region.toLowerCase();
  const target = NEWS_REGIONS[key] || NEWS_REGIONS.mundo;
  const url = cleanQ
    ? `https://news.google.com/rss/search?q=${encodeURIComponent(cleanQ)}&hl=pt-PT&gl=PT&ceid=PT:pt-150`
    : target.rssUrl;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  const res = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'VIVAPlus/2.0' } });
  clearTimeout(timer);
  if (!res.ok) return [];
  const xml = await res.text();
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  return items.slice(0, limit).map((item, idx): LiveNewsDTO | null => {
    const rawTitle = decodeXmlEntities(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '');
    const link = safeHttpsUrl(decodeXmlEntities(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] || ''));
    const pubDate = decodeXmlEntities(item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || '');
    const sourceTag = decodeXmlEntities(item.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] || '');
    if (!rawTitle || !link) return null;
    // Google News appends " - Publisher" to titles
    const parts = rawTitle.split(' - ');
    const title = parts.length > 1 ? parts.slice(0, -1).join(' - ').trim() : rawTitle;
    const source = sourceTag || (parts.length > 1 ? parts[parts.length - 1].trim() : 'Google Notícias');
    const mediaThumb = item.match(/<media:(?:content|thumbnail)[^>]+url="([^"]+)"/i)?.[1]
      || item.match(/<enclosure[^>]+url="([^"]+)"/i)?.[1]
      || '';
    const imageUrl = mediaThumb ? safeHttpsUrl(mediaThumb) : '';
    return {
      id: `gn-${key}-${idx}-${rawTitle.slice(0, 12).replace(/\W/g, '')}`,
      title,
      source,
      ...(imageUrl ? { imageUrl } : {}),
      url: link,
      publishedAt: pubDate,
      publishedLabel: formatRelativeDate(pubDate),
      region: cleanQ ? 'Pesquisa' : target.label,
    };
  }).filter((n): n is LiveNewsDTO => n !== null);
}

async function fetchRichNewsRss(feedUrl: string, sourceName: string, regionLabel: string, limit = 8): Promise<LiveNewsDTO[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(feedUrl, { signal: controller.signal, headers: { 'User-Agent': 'VIVAPlus/2.0' } });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    return items.slice(0, limit).map((item, idx): LiveNewsDTO | null => {
      const title = decodeXmlEntities(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '');
      const url = safeHttpsUrl(decodeXmlEntities(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] || ''));
      const pubDate = decodeXmlEntities(item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || '');
      const description = decodeXmlEntities(item.match(/<description>([\s\S]*?)<\/description>/)?.[1] || '').slice(0, 180);
      let rawImg = item.match(/<media:content[^>]+url="([^"]+)"/i)?.[1]
        || item.match(/<media:thumbnail[^>]+url="([^"]+)"/i)?.[1]
        || item.match(/<enclosure[^>]+url="([^"]+)"/i)?.[1]
        || '';
      if (rawImg.includes('ichef.bbci.co.uk/ace/ws/240/')) {
        rawImg = rawImg.replace('/ace/ws/240/', '/ace/ws/800/');
      }
      const imageUrl = safeHttpsUrl(rawImg);
      if (!title || !url || !imageUrl) return null;
      return {
        id: `cov-${sourceName.toLowerCase().replace(/\W/g, '')}-${idx}-${title.slice(0, 10).replace(/\W/g, '')}`,
        title,
        source: sourceName,
        description,
        imageUrl,
        url,
        publishedAt: pubDate,
        publishedLabel: formatRelativeDate(pubDate),
        region: regionLabel,
      };
    }).filter((n): n is LiveNewsDTO => n !== null);
  } catch {
    return [];
  }
}

async function fetchWikipediaResults(q: string): Promise<{ summary: string; sources: Array<{ url: string; title: string }> }> {
  const clean = q.trim();
  if (!clean) return { summary: '', sources: [] };
  try {
    const url = `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(clean)}&format=json&srlimit=4&utf8=1`;
    const res = await fetch(url, { headers: { 'User-Agent': 'VIVAPlus/2.0 (https://viva.plus)' } });
    if (!res.ok) return { summary: '', sources: [] };
    const data = await res.json() as { query?: { search?: Array<{ title: string; snippet: string }> } };
    const hits = data.query?.search || [];
    if (hits.length === 0) return { summary: '', sources: [] };
    const lines = hits.slice(0, 3).map((h) => `• ${h.title}: ${decodeXmlEntities(h.snippet).slice(0, 220)}...`);
    const sources = hits.slice(0, 4).map((h) => ({
      title: `Wikipedia: ${h.title}`,
      url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}`,
    }));
    return { summary: lines.join('\n'), sources };
  } catch {
    return { summary: '', sources: [] };
  }
}

function needsLiveSearch(text: string): boolean {
  const lower = text.toLowerCase();
  return /\b(hoje|ontem|anteontem|amanhã|amanha|agora|ao vivo|golo|golos|marcou|resultado|resultados|notícia|noticia|notícias|noticias|últim|ultim|today|yesterday|live|score|news|latest|real madrid|barcelona|porto|benfica|sporting|petro|liverpool|man city|nba|quem ganhou|classificação|tabela|angola|luanda)\b/.test(lower);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '14mb' }));

  app.get('/api/health', (_req, res) => {
    const aiReady = Boolean(createGeminiClient());
    res.json({
      ok: true,
      aiReady,
      searchReady: true,
      youtubeKeyReady: Boolean(getYouTubeApiKey()),
    });
  });

  // 1. REAL YouTube Videos (YouTube Data API v3 when YOUTUBE_API_KEY is configured, else verified real YouTube RSS feeds)
  app.get('/api/youtube/videos', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'Tendências';
    const region = typeof req.query.region === 'string' ? req.query.region.trim() : 'PT';
    const apiKey = getYouTubeApiKey();

    if (apiKey) {
      try {
        const videos = await fetchYouTubeDataApi(q, category, region, apiKey);
        res.json({ videos, source: 'youtube_api', apiKeyConfigured: true });
        return;
      } catch {
        // Fall through cleanly to verified public YouTube RSS feeds if API key fails or hits quota
      }
    }

    try {
      const targetChannels = category && category !== 'Tendências' && category !== 'Todos'
        ? VERIFIED_YT_CHANNELS.filter((c) => c.category === category)
        : VERIFIED_YT_CHANNELS;
      const lists = await Promise.all(targetChannels.map((ch) => fetchYouTubeRssFeed(ch, category === 'Tendências' || !category ? 3 : 8)));
      let videos = lists.flat();
      if (q) {
        const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
        videos = videos.filter((v) => tokens.every((tk) => `${v.title} ${v.channel} ${v.category}`.toLowerCase().includes(tk)));
      }
      videos.sort((a, b) => Date.parse(b.publishedAt || '0') - Date.parse(a.publishedAt || '0'));
      res.json({
        videos: videos.slice(0, 30),
        source: 'youtube_rss',
        apiKeyConfigured: Boolean(apiKey),
      });
    } catch {
      res.status(502).json({ error: 'YOUTUBE_UNAVAILABLE', message: 'Não foi possível carregar vídeos reais do YouTube agora.' });
    }
  });

  // 2. REAL Music Search & Playable Previews (iTunes Search API + Deezer fallback)
  app.get('/api/music/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim() : 'Kizomba';
    const term = q || (genre === 'Todos' ? 'Kizomba Anselmo Ralph' : genre === 'Afro House' ? 'Afro House Angola' : genre === 'Rap' ? 'Rap Angolano Força Suprema' : genre === 'Gospel' ? 'Gospel Angola' : genre);

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const itunesRes = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=20`, {
        signal: controller.signal,
        headers: { 'User-Agent': 'VIVAPlus/2.0' },
      });
      clearTimeout(timer);
      if (itunesRes.ok) {
        const json = await itunesRes.json() as { results?: Array<Record<string, unknown>> };
        const tracks = (json.results || [])
          .filter((r) => typeof r.previewUrl === 'string' && typeof r.trackName === 'string')
          .map((r) => ({
            id: `it-${r.trackId}`,
            title: String(r.trackName),
            artist: String(r.artistName || 'Artista'),
            album: String(r.collectionName || ''),
            genre: String(r.primaryGenreName || genre),
            coverUrl: safeHttpsUrl(String(r.artworkUrl100 || '').replace('100x100bb', '600x600bb')),
            previewUrl: safeHttpsUrl(String(r.previewUrl || '')),
            externalUrl: safeHttpsUrl(String(r.trackViewUrl || '')),
            durationSec: Math.round(Number(r.trackTimeMillis || 30000) / 1000),
            source: 'iTunes',
          }))
          .filter((t) => Boolean(t.previewUrl));
        if (tracks.length > 0) {
          res.json({ tracks, term });
          return;
        }
      }
    } catch {
      // Fallback to Deezer public search
    }

    try {
      const dzRes = await fetch(`https://api.deezer.com/search?q=${encodeURIComponent(term)}&limit=18`, {
        headers: { 'User-Agent': 'VIVAPlus/2.0' },
      });
      if (dzRes.ok) {
        const dzJson = await dzRes.json() as { data?: Array<Record<string, unknown>> };
        const tracks = (dzJson.data || [])
          .filter((r) => typeof r.preview === 'string' && r.preview)
          .map((r) => {
            const artist = r.artist as { name?: string } | undefined;
            const album = r.album as { title?: string; cover_big?: string; cover_medium?: string } | undefined;
            return {
              id: `dz-${r.id}`,
              title: String(r.title || 'Faixa'),
              artist: String(artist?.name || 'Artista'),
              album: String(album?.title || ''),
              genre,
              coverUrl: safeHttpsUrl(String(album?.cover_big || album?.cover_medium || '')),
              previewUrl: safeHttpsUrl(String(r.preview || '')),
              externalUrl: safeHttpsUrl(String(r.link || '')),
              durationSec: Number(r.duration || 30),
              source: 'Deezer',
            };
          });
        res.json({ tracks, term });
        return;
      }
    } catch {
      // Fall through
    }
    res.status(502).json({ error: 'MUSIC_UNAVAILABLE', message: 'Sem resposta do catálogo de música neste momento.' });
  });

  // 3. REAL International News (Google News RSS live feeds, 5-min cache per region)
  const newsCache = new Map<string, { fetchedAt: number; items: LiveNewsDTO[] }>();
  app.get('/api/news/live', async (req, res) => {
    const region = typeof req.query.region === 'string' ? req.query.region.trim() : 'mundo';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const cacheKey = `${region.toLowerCase()}::${q.toLowerCase()}`;
    const now = Date.now();
    const cached = newsCache.get(cacheKey);
    if (cached && now - cached.fetchedAt < 5 * 60 * 1000 && cached.items.length > 0) {
      res.json({ items: cached.items, region, searchedAt: new Date(cached.fetchedAt).toISOString(), cached: true });
      return;
    }
    try {
      const items = await fetchLiveGoogleNews(region, q, 21);
      if (items.length > 0) {
        newsCache.set(cacheKey, { fetchedAt: now, items });
      }
      res.json({ items, region, searchedAt: new Date().toISOString() });
    } catch {
      if (cached && cached.items.length > 0) {
        res.json({ items: cached.items, region, searchedAt: new Date(cached.fetchedAt).toISOString(), cached: true });
        return;
      }
      res.status(502).json({ error: 'NEWS_UNAVAILABLE', message: 'Não foi possível carregar notícias internacionais agora.' });
    }
  });

  // 3b. REAL Live World News WITH HD Cover Photos (BBC News Brasil + G1 Globo + optional GNews server key, 5-min cache)
  let coversCache: { fetchedAt: number; items: LiveNewsDTO[] } | null = null;
  app.get('/api/news/covers', async (req, res) => {
    const now = Date.now();
    const forceRefresh = req.query.refresh === '1';
    const maxAge = forceRefresh ? 30 * 1000 : 5 * 60 * 1000;
    if (coversCache && now - coversCache.fetchedAt < maxAge && coversCache.items.length > 0) {
      res.json({ items: coversCache.items, updatedAt: new Date(coversCache.fetchedAt).toISOString(), cached: true });
      return;
    }

    const fetchGNews = async (): Promise<LiveNewsDTO[]> => {
      const key = process.env.GNEWS_API_KEY?.trim();
      if (!key) return [];
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const gRes = await fetch(`https://gnews.io/api/v4/top-headlines?lang=pt&max=10&apikey=${encodeURIComponent(key)}`, {
          signal: controller.signal,
          headers: { 'User-Agent': 'VIVAPlus/2.0' },
        });
        clearTimeout(timer);
        if (!gRes.ok) return [];
        const data = await gRes.json() as {
          articles?: Array<{ title?: string; description?: string; image?: string; url?: string; publishedAt?: string; source?: { name?: string } }>;
        };
        return (data.articles || [])
          .filter((a) => a.title && a.url)
          .map((a, idx) => ({
            id: `cov-gnews-${idx}-${String(a.title).replace(/\W+/g, '').slice(0, 8)}`,
            title: String(a.title),
            source: String(a.source?.name || 'GNews'),
            description: a.description ? String(a.description).slice(0, 180) : undefined,
            imageUrl: a.image ? safeHttpsUrl(String(a.image)) : undefined,
            url: safeHttpsUrl(String(a.url)),
            publishedAt: String(a.publishedAt || new Date().toISOString()),
            publishedLabel: 'Agora',
            region: 'Mundo',
          }))
          .filter((a) => Boolean(a.imageUrl && a.url));
      } catch {
        return [];
      }
    };

    try {
      const [gnews, bbc, g1] = await Promise.all([
        fetchGNews(),
        fetchRichNewsRss('https://feeds.bbci.co.uk/portuguese/rss.xml', 'BBC News', 'Mundo', 15),
        fetchRichNewsRss('https://g1.globo.com/rss/g1/', 'G1', 'Mundo', 15),
      ]);
      // Interleave available sources for balanced world coverage with HD covers
      const merged: LiveNewsDTO[] = [];
      const seenTitles = new Set<string>();
      const pushUnique = (item?: LiveNewsDTO) => {
        if (!item) return;
        const key = item.title.toLowerCase().trim();
        if (seenTitles.has(key)) return;
        seenTitles.add(key);
        merged.push(item);
      };
      const maxLen = Math.max(gnews.length, bbc.length, g1.length);
      for (let i = 0; i < maxLen; i++) {
        pushUnique(gnews[i]);
        pushUnique(bbc[i]);
        pushUnique(g1[i]);
      }
      if (merged.length > 0) {
        coversCache = { fetchedAt: now, items: merged.slice(0, 24) };
        res.json({
          items: coversCache.items,
          updatedAt: new Date(now).toISOString(),
          gnewsActive: gnews.length > 0,
        });
        return;
      }
      if (coversCache) {
        res.json({ items: coversCache.items, updatedAt: new Date(coversCache.fetchedAt).toISOString(), cached: true });
        return;
      }
      res.status(502).json({ error: 'NEWS_COVERS_UNAVAILABLE', message: 'Sem notícias com capa disponíveis agora.' });
    } catch {
      res.status(502).json({ error: 'NEWS_COVERS_UNAVAILABLE', message: 'Erro ao carregar notícias com capa.' });
    }
  });

  // 4. REAL Photos Search (Openverse API primary + Wikimedia Commons fallback)
  app.get('/api/images/search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : 'Luanda Angola';

    // Primary: Openverse (free CC-licensed high-res real photography)
    try {
      const ovUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=18`;
      const ovRes = await fetch(ovUrl, { headers: { 'User-Agent': 'VIVAPlus/2.0 (https://viva.plus)' } });
      if (ovRes.ok) {
        const ovData = await ovRes.json() as {
          results?: Array<{ id: string; title?: string; thumbnail?: string; url?: string; foreign_landing_url?: string }>;
        };
        const photos = (ovData.results || [])
          .map((item) => {
            const thumb = safeHttpsUrl(item.thumbnail || item.url || '');
            const full = safeHttpsUrl(item.url || item.thumbnail || '');
            if (!thumb || !full) return null;
            return {
              id: `ov-${item.id}`,
              title: (item.title || q).replace(/_/g, ' ').slice(0, 90),
              thumbnailUrl: thumb,
              fullUrl: full,
              pageUrl: safeHttpsUrl(item.foreign_landing_url || full),
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);
        if (photos.length > 0) {
          res.json({ photos, source: 'openverse' });
          return;
        }
      }
    } catch {
      // Fallback to Wikimedia Commons
    }

    try {
      const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(`${q} filetype:bitmap`)}&gsrnamespace=6&gsrlimit=18&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=720&format=json`;
      const r = await fetch(url, { headers: { 'User-Agent': 'VIVAPlus/2.0 (https://viva.plus)' } });
      if (!r.ok) {
        res.status(502).json({ error: 'IMAGES_UNAVAILABLE', message: 'Não foi possível pesquisar fotos agora.' });
        return;
      }
      const data = await r.json() as {
        query?: {
          pages?: Record<string, {
            pageid: number;
            title: string;
            imageinfo?: Array<{ url?: string; thumburl?: string; mime?: string; descriptionurl?: string }>;
          }>;
        };
      };
      const photos = Object.values(data.query?.pages || {})
        .map((p) => {
          const info = p.imageinfo?.[0];
          if (!info?.mime || !['image/jpeg', 'image/png', 'image/webp'].includes(info.mime)) return null;
          const thumb = safeHttpsUrl(info.thumburl || info.url || '');
          const full = safeHttpsUrl(info.url || info.thumburl || '');
          if (!thumb || !full) return null;
          return {
            id: `wm-${p.pageid}`,
            title: p.title.replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ').slice(0, 90),
            thumbnailUrl: thumb,
            fullUrl: full,
            pageUrl: safeHttpsUrl(info.descriptionurl || full),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
      res.json({ photos, source: 'wikimedia' });
    } catch {
      res.status(502).json({ error: 'IMAGES_UNAVAILABLE', message: 'Erro ao buscar fotos reais.' });
    }
  });

  // 4b. FREE-TO-GAME Catalog (400+ real free PC & browser games, cached 10 min)
  interface FreeToGameDTO {
    id: number;
    title: string;
    thumbnail: string;
    shortDescription: string;
    gameUrl: string;
    genre: string;
    platform: string;
    publisher: string;
    releaseDate: string;
  }
  let freeToGameCache: { fetchedAt: number; games: FreeToGameDTO[] } | null = null;

  app.get('/api/freetogame', async (req, res) => {
    const now = Date.now();
    if (!freeToGameCache || now - freeToGameCache.fetchedAt > 10 * 60 * 1000) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 9000);
        const ftgRes = await fetch('https://www.freetogame.com/api/games', {
          signal: controller.signal,
          headers: { 'User-Agent': 'VIVAPlus/2.0' },
        });
        clearTimeout(timer);
        if (!ftgRes.ok) {
          throw new Error(`FreeToGame HTTP ${ftgRes.status}`);
        }
        const raw = await ftgRes.json() as Array<Record<string, unknown>>;
        const games: FreeToGameDTO[] = (Array.isArray(raw) ? raw : [])
          .map((g) => {
            const thumbnail = safeHttpsUrl(String(g.thumbnail || ''));
            const gameUrl = safeHttpsUrl(String(g.game_url || g.freetogame_profile_url || ''));
            if (!thumbnail || !gameUrl) return null;
            return {
              id: Number(g.id || 0),
              title: String(g.title || 'Jogo'),
              thumbnail,
              shortDescription: String(g.short_description || ''),
              gameUrl,
              genre: String(g.genre || 'Ação'),
              platform: String(g.platform || 'PC'),
              publisher: String(g.publisher || ''),
              releaseDate: String(g.release_date || ''),
            };
          })
          .filter((x): x is FreeToGameDTO => x !== null && x.id > 0);
        if (games.length > 0) {
          freeToGameCache = { fetchedAt: now, games };
        }
      } catch {
        if (!freeToGameCache) {
          res.status(502).json({ error: 'FREETOGAME_UNAVAILABLE', message: 'Sem internet ou catálogo temporariamente indisponível. Tenta de novo!' });
          return;
        }
      }
    }

    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim().toLowerCase() : '';
    const platform = typeof req.query.platform === 'string' ? req.query.platform.trim().toLowerCase() : '';

    let list = freeToGameCache ? freeToGameCache.games : [];
    const genres = Array.from(new Set(list.map((g) => g.genre))).sort();

    if (genre && genre !== 'todos') {
      list = list.filter((g) => g.genre.toLowerCase() === genre);
    }
    if (platform && platform !== 'todos') {
      list = list.filter((g) => g.platform.toLowerCase().includes(platform));
    }
    if (q) {
      list = list.filter((g) => `${g.title} ${g.genre} ${g.platform} ${g.shortDescription}`.toLowerCase().includes(q));
    }

    res.json({
      total: list.length,
      totalCatalog: freeToGameCache ? freeToGameCache.games.length : 0,
      genres,
      games: list,
    });
  });

  // 5. REAL AI Image Generation (Gemini Image — requires billing-enabled GEMINI_API_KEY)
  app.post('/api/ai/image', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'API_KEY_MISSING',
        message: 'A geração de imagens por IA requer uma chave Gemini configurada em Settings > Secrets.',
      });
      return;
    }
    const { prompt, style = 'Realista' } = req.body ?? {};
    const cleanPrompt = typeof prompt === 'string' ? prompt.trim() : '';
    if (!cleanPrompt) {
      res.status(400).json({ error: 'EMPTY_INPUT', message: 'Escreve primeiro a imagem que queres criar.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.1-flash-lite-image',
        input: `${cleanPrompt}. Style: ${String(style)}. High detail, sharp professional composition.`,
        response_format: {
          type: 'image',
          aspect_ratio: '16:9',
        },
        store: false,
      });
      const img = interaction.output_image;
      if (!img?.data) {
        res.status(502).json({ error: 'EMPTY_IMAGE', message: 'A IA não devolveu nenhuma imagem neste pedido.' });
        return;
      }
      const mimeType = img.mime_type || 'image/png';
      res.json({
        imageUrl: `data:${mimeType};base64,${img.data}`,
        mimeType,
      });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: 'IMAGE_AI_ERROR', message: info.message });
    }
  });

  // 5b. REAL Photo Editing (Gemini Image-to-Image — edits the user's ACTUAL uploaded photo, preserving face & identity)
  app.post('/api/ai/edit-photo', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'API_KEY_MISSING',
        message: 'A edição por IA na nuvem requer a chave Gemini configurada. Podes usar já o Editor Rápido Offline abaixo!',
      });
      return;
    }

    const { imageBase64, imageMimeType, instruction } = req.body ?? {};
    const cleanInstruction = typeof instruction === 'string' ? instruction.trim() : '';
    if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
      res.status(400).json({ error: 'EMPTY_IMAGE', message: 'Envia primeiro a tua foto real.' });
      return;
    }
    if (!cleanInstruction) {
      res.status(400).json({ error: 'EMPTY_INPUT', message: 'Escreve o que queres mudar na tua foto (ex: põe óculos escuros).' });
      return;
    }

    const rawMime = typeof imageMimeType === 'string' ? imageMimeType.toLowerCase() : 'image/jpeg';
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    const mimeType = allowedMimes.includes(rawMime) ? rawMime : 'image/jpeg';
    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    if (!base64Data || base64Data.length < 32) {
      res.status(400).json({ error: 'INVALID_IMAGE', message: 'A foto enviada parece inválida. Tenta outra imagem JPG ou PNG.' });
      return;
    }

    try {
      const editPrompt = [
        `Edit this exact uploaded photograph according to the user request: "${cleanInstruction}".`,
        `CRITICAL: Keep the EXACT same real person/subject, face, identity, expression, pose, and natural realism from the original photo.`,
        `DO NOT turn the photo into a cartoon, illustration, or different person. Only apply the requested edit seamlessly and photorealistically.`,
      ].join(' ');

      const interaction = await ai.interactions.create({
        model: 'gemini-3.1-flash-lite-image',
        input: [
          {
            type: 'image',
            data: base64Data,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: editPrompt,
          },
        ],
        response_format: {
          type: 'image',
        },
        store: false,
      });

      const edited = interaction.output_image;
      if (!edited?.data) {
        res.status(502).json({
          error: 'EMPTY_EDITED_IMAGE',
          message: 'A IA não devolveu a foto editada neste pedido. Tenta outra instrução ou usa o Editor Rápido Offline.',
        });
        return;
      }

      const outMime = edited.mime_type || 'image/png';
      res.json({
        imageUrl: `data:${outMime};base64,${edited.data}`,
        mimeType: outMime,
      });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: 'PHOTO_EDIT_ERROR', message: info.message });
    }
  });

  // 6. Hybrid International Search (Gemini Google Search grounding + honest Wikipedia & Google News RSS fallback)
  app.post('/api/search', async (req, res) => {
    const { query, languageName = 'Português', category = 'geral' } = req.body ?? {};
    const cleanQuery = typeof query === 'string' ? query.trim() : '';
    if (!cleanQuery) {
      res.status(400).json({ error: 'EMPTY_INPUT', message: 'Escreve o que queres pesquisar.' });
      return;
    }

    const ai = createGeminiClient();
    if (ai) {
      try {
        const prompt = category === 'desporto'
          ? `Search live sports information for: "${cleanQuery}". Give concise, accurate match results, dates, times, goal scorers, standings, and highlights strictly in ${languageName}. Format with clean bullet points.`
          : `Search current, reliable international information for: "${cleanQuery}". Provide a clear, direct, structured summary with key facts, dates, and highlights strictly in ${languageName}.`;

        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: prompt,
          system_instruction: `You are VIVA+ Search, a fast, accurate, Google-like international search engine answering strictly in ${languageName}. Include dates, scores, times, and key facts when available. Never invent facts you did not find.`,
          tools: [{ type: 'google_search' }],
          generation_config: { thinking_level: 'minimal' },
          store: false,
        });

        const answer = interaction.output_text?.trim();
        if (answer) {
          const sources = extractCitations(interaction.steps);
          res.json({ answer, sources, provider: 'gemini_search', searchedAt: new Date().toISOString() });
          return;
        }
      } catch {
        // Fall through cleanly to real Wikipedia + Google News RSS (never inventing fake facts!)
      }
    }

    // Real verified fallback using live Google News RSS + Wikipedia API
    try {
      const [news, wiki] = await Promise.all([
        fetchLiveGoogleNews(category === 'desporto' ? 'desporto' : 'mundo', cleanQuery, 6),
        fetchWikipediaResults(cleanQuery),
      ]);
      const sections: string[] = [];
      if (wiki.summary) sections.push(`Resumo enciclopédico (Wikipedia):\n${wiki.summary}`);
      if (news.length > 0) {
        sections.push(`Notícias recentes (Google Notícias):\n${news.slice(0, 5).map((n) => `• ${n.title} (${n.source} · ${n.publishedLabel})`).join('\n')}`);
      }
      if (sections.length === 0) {
        res.status(404).json({ error: 'NO_RESULTS', message: 'Sem resultados verificados encontrados para esta pesquisa.' });
        return;
      }
      const sources = [
        ...wiki.sources,
        ...news.slice(0, 5).map((n) => ({ url: n.url, title: `${n.source}: ${n.title.slice(0, 40)}` })),
      ].slice(0, 8);
      res.json({
        answer: sections.join('\n\n'),
        sources,
        provider: 'wiki_news',
        searchedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({ error: 'SEARCH_ERROR', message: 'Não foi possível concluir a pesquisa em tempo real.' });
    }
  });

  // 7. Smart Multilingual & Angolan Portuguese AI Chat
  app.post('/api/ai/chat', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'API_KEY_MISSING',
        message: 'A chave de IA do servidor não está configurada neste ambiente.',
      });
      return;
    }

    const { message, languageName = 'Português', history = [], imageBase64, imageMimeType } = req.body ?? {};
    const userMessage = typeof message === 'string' ? message.trim() : '';

    if (!userMessage && !imageBase64) {
      res.status(400).json({ error: 'EMPTY_INPUT', message: 'Escreve uma mensagem ou envia uma foto.' });
      return;
    }

    const useSearch = !imageBase64 && needsLiveSearch(userMessage);

    const systemInstruction = [
      `You are VIVA+, a brilliant, fast, warm, world-class AI companion.`,
      `ALWAYS reply strictly in ${languageName} unless the user asks to translate.`,
      `You deeply understand Angolan Portuguese and everyday slang naturally (e.g., "bwe/bué", "kamba", "mambo", "fixe", "tasse", "cota", "dama", "gasosa", "bizu", "cenas", "txilar", "maka", "we", "ngola"). When the user writes with Angolan expressions, reply naturally like a smart, respectful friend who speaks their language effortlessly — never robotic or stiff.`,
      `You master school subjects (Math, Physics, Chemistry, History, Portuguese, Coding), work, business/entrepreneurship, daily life advice, sports, music (Kizomba, Afro House, Kuduro, Semba, Amapiano, Rap, Gospel), technology, and writing.`,
      `Format answers clearly with short paragraphs or numbered steps.`,
      `If an image of a homework task is attached, transcribe the problem briefly and explain step-by-step.`,
    ].join(' ');

    try {
      const priorSteps = Array.isArray(history)
        ? history
            .slice(-6)
            .filter((item): item is { fromAI: boolean; text: string } =>
              Boolean(item && typeof item.text === 'string' && item.text.trim())
            )
            .map((item) =>
              item.fromAI
                ? { type: 'model_output' as const, content: [{ type: 'text' as const, text: item.text }] }
                : { type: 'user_input' as const, content: [{ type: 'text' as const, text: item.text }] }
            )
        : [];

      const currentContent: Array<
        | { type: 'text'; text: string }
        | { type: 'image'; mime_type: string; data: string }
      > = [];

      if (imageBase64 && typeof imageBase64 === 'string') {
        const cleanData = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        currentContent.push({
          type: 'image',
          mime_type: typeof imageMimeType === 'string' && imageMimeType.startsWith('image/')
            ? imageMimeType
            : 'image/jpeg',
          data: cleanData,
        });
      }
      currentContent.push({
        type: 'text',
        text: userMessage || 'Analisa e explica esta tarefa passo a passo.',
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input:
          priorSteps.length > 0
            ? [...priorSteps, { type: 'user_input', content: currentContent }]
            : currentContent,
        system_instruction: systemInstruction,
        ...(useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'EMPTY_REPLY', message: 'Sem resposta da IA neste momento.' });
        return;
      }

      const sources = useSearch ? extractCitations(interaction.steps) : [];
      res.json({ reply, sources });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: 'AI_ERROR', message: info.message });
    }
  });

  // Multilingual translator
  app.post('/api/ai/translate', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'API_KEY_MISSING',
        message: 'A chave de IA do servidor não está configurada neste ambiente.',
      });
      return;
    }

    const { text, sourceLang = 'auto', targetLang = 'English' } = req.body ?? {};
    const cleanText = typeof text === 'string' ? text.trim() : '';
    if (!cleanText) {
      res.status(400).json({ error: 'EMPTY_INPUT', message: 'Escreve um texto para traduzir.' });
      return;
    }

    try {
      const prompt =
        sourceLang === 'auto'
          ? `Translate the following text accurately and naturally into ${targetLang}. Return ONLY the translated text.\n\n${cleanText}`
          : `Translate the following text from ${sourceLang} accurately and naturally into ${targetLang}. Return ONLY the translated text.\n\n${cleanText}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction:
          'You are a professional world-language translator (including African languages such as Lingala, Kikongo, Umbundu, Kimbundu, Kiswahili, Angolan Portuguese slang, and all major global languages). Return only the translation, with no extra commentary.',
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const translation = interaction.output_text?.trim();
      if (!translation) {
        res.status(502).json({ error: 'EMPTY_REPLY', message: 'Não foi possível traduzir o texto.' });
        return;
      }

      res.json({ translation });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: 'AI_ERROR', message: info.message });
    }
  });

  // Creative story generator
  app.post('/api/ai/story', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'API_KEY_MISSING',
        message: 'A chave de IA do servidor não está configurada neste ambiente.',
      });
      return;
    }

    const { topic, genre = 'Aventura', languageName = 'Português' } = req.body ?? {};
    const cleanTopic = typeof topic === 'string' ? topic.trim() : '';
    if (!cleanTopic) {
      res.status(400).json({ error: 'EMPTY_INPUT', message: 'Indica um tema para a história.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Write an engaging, vivid short story (around 180-260 words) in ${languageName}. Genre: ${genre}. Topic: ${cleanTopic}. Start with a memorable title on the first line.`,
        system_instruction: `You are a master storyteller writing strictly in ${languageName}. Keep content family-friendly, imaginative, and well-structured.`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const story = interaction.output_text?.trim();
      if (!story) {
        res.status(502).json({ error: 'EMPTY_REPLY', message: 'Sem história gerada.' });
        return;
      }

      res.json({ story });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: 'AI_ERROR', message: info.message });
    }
  });

  // Download complete project ZIP (prepared without secrets or node_modules)
  app.get('/api/download/project-zip', (_req, res) => {
    const candidates = [
      path.resolve(__dirname, 'public', 'downloads', 'viva-plus-projeto.zip'),
      path.resolve(__dirname, 'dist', 'downloads', 'viva-plus-projeto.zip'),
    ];
    const zipPath = candidates.find((p) => fs.existsSync(p));
    if (!zipPath) {
      res.status(404).json({ error: 'ZIP_NOT_FOUND', message: 'Ficheiro ZIP ainda não foi gerado.' });
      return;
    }
    res.download(zipPath, 'VIVA-Plus-com.esmaelmatunta.vivaplus.app.zip');
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VIVA+ server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
