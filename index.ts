export type ScreenId =
  | 'inicio'
  | 'pesquisa'
  | 'jogos'
  | 'jogo-solo'
  | 'videos'
  | 'conversas'
  | 'imagem'
  | 'musica'
  | 'video'
  | 'historia'
  | 'desporto'
  | 'noticias'
  | 'chat'
  | 'escola'
  | 'tradutor'
  | 'voz'
  | 'aprender'
  | 'calculadora'
  | 'clima'
  | 'calendario'
  | 'radio'
  | 'google'
  | 'favoritos'
  | 'configuracoes'
  | 'sobre';

export type LanguageCode =
  | 'pt'
  | 'en'
  | 'fr'
  | 'es'
  | 'de'
  | 'it'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'ar'
  | 'ru'
  | 'hi'
  | 'ln'
  | 'kg'
  | 'umb'
  | 'kmb'
  | 'sw'
  | 'nl'
  | 'tr'
  | 'pl';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  flag: string;
  speechCode: string;
  rtl?: boolean;
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'extreme';

export type GameCode =
  | 'runner'
  | 'acao'
  | 'corrida'
  | 'tiro'
  | 'futebol'
  | 'luta'
  | 'zumbi'
  | 'guerra'
  | 'memoria'
  | 'puzzle'
  | 'cobrinha'
  | 'alvo'
  | 'numero'
  | 'palavras'
  | 'calculo'
  | 'xadrez'
  | 'damas'
  | 'cartas'
  | 'blocos';

export type GameCategory = 'Ação' | 'Tiro' | 'Desporto' | 'Corrida' | 'Luta' | 'Guerra' | 'Raciocínio' | 'Lógica' | 'Tabuleiro';

export interface GameItem {
  code: GameCode;
  nameKey: string;
  descKey: string;
  category: GameCategory;
  artworkKey: GameCode;
  actionFeatured?: boolean;
  defaultLives?: number;
}

export interface ScoreEntry {
  id: string;
  gameCode: GameCode;
  gameName: string;
  player: string;
  points: number;
  durationSeconds: number;
  difficulty?: DifficultyLevel;
  createdAt: string;
}

export type ArticleCategory = 'Tecnologia' | 'Ciência' | 'Sociedade' | 'Cultura' | 'Desporto';

export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  summary: string;
  body: string[];
  publishedLabel: string;
  readMinutes: number;
  artworkKey: 'baterias' | 'telescopio' | 'educacao' | 'energia' | 'musica_arte' | 'desporto_estadio';
}

export type FixtureStatus = 'Terminado' | 'Em direto' | 'Agendado';
export type FixtureDay = 'Anteontem' | 'Ontem' | 'Hoje' | 'Amanhã';

export interface Fixture {
  id: string;
  league: string;
  sport: string;
  home: string;
  away: string;
  score: string;
  status: FixtureStatus;
  timeLabel: string;
  day: FixtureDay;
  scorers?: string[];
  venue?: string;
}

export interface SportsHighlight {
  id: string;
  league: string;
  title: string;
  summary: string;
  publishedLabel: string;
  artworkKey: 'classico' | 'estadio' | 'trofeu';
}

export type ImageStyle =
  | 'Futurista'
  | 'Pintura Digital'
  | 'Realista'
  | 'Anime'
  | 'Geométrico'
  | 'Cinematográfico';

export type MotionEffect = 'none' | 'zoom' | 'pan' | 'float' | 'pulse';

export interface GeneratedImage {
  id: string;
  prompt: string;
  style: ImageStyle;
  favorite: boolean;
  seed: number;
  imageUrl?: string;
  isRealAI?: boolean;
  motionEffect?: MotionEffect;
  createdAt: string;
}

export interface FreeToGameItem {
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

export type MusicGenre =
  | 'Afrobeat'
  | 'Eletrónica'
  | 'Kizomba'
  | 'Lo-Fi'
  | 'Acústica'
  | 'Sintetizador';

export interface MusicTrack {
  id: string;
  title: string;
  genre: MusicGenre;
  seconds: number;
  seed: number;
  createdAt: string;
}

export interface SavedStory {
  id: string;
  title: string;
  genre: string;
  topic: string;
  content: string;
  language: LanguageCode;
  createdAt: string;
}

export interface SavedVideo {
  id: string;
  title: string;
  style: ImageStyle;
  durationSeconds: number;
  seed: number;
  createdAt: string;
}

export interface SearchSource {
  url: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  fromAI: boolean;
  text: string;
  date: string;
  imagePreview?: string;
  isError?: boolean;
  sources?: SearchSource[];
}

export type VideoPlatform = 'YouTube' | 'TikTok' | 'Facebook' | 'Instagram' | 'Snapchat';

export interface SocialVideo {
  id: string;
  title: string;
  creator: string;
  platform: VideoPlatform;
  category: string;
  duration: string;
  views: string;
  viewCount?: number;
  likes: number;
  liked?: boolean;
  url: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  publishedLabel: string;
  source?: 'youtube_api' | 'youtube_rss' | 'user';
  artworkKey: 'classico' | 'estadio' | 'trofeu' | 'musica_arte' | 'baterias' | 'telescopio';
}

export interface RealMusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  coverUrl: string;
  previewUrl: string;
  externalUrl: string;
  durationSec: number;
  source: string;
}

export type NewsRegion = 'mundo' | 'angola' | 'brasil' | 'portugal' | 'eua' | 'europa' | 'asia' | 'desporto';

export interface LiveNewsItem {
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

export interface FeedComment {
  id: string;
  author: string;
  text: string;
  timeLabel: string;
}

export interface FeedPost {
  id: string;
  author: string;
  location: string;
  text: string;
  imageUrl?: string;
  likes: number;
  liked?: boolean;
  comments: FeedComment[];
  timeLabel: string;
  isOfficial?: boolean;
  isMine?: boolean;
}

export interface RealPhotoResult {
  id: string;
  title: string;
  thumbnailUrl: string;
  fullUrl: string;
  pageUrl: string;
}

export interface FavoriteItem {
  id: string;
  kind: 'video' | 'music' | 'news' | 'photo';
  title: string;
  subtitle: string;
  url: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  embedUrl?: string;
  savedAt: string;
}

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  membersCount: number;
  icon: 'globe' | 'trophy' | 'music' | 'school' | 'users';
  isWhatsAppBridge?: boolean;
}

export interface CommunityMessage {
  id: string;
  groupId: string;
  sender: string;
  fromMe: boolean;
  text: string;
  time: string;
  mediaType?: 'image' | 'audio' | 'video';
  mediaUrl?: string;
}

export interface SchoolTask {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  completed: boolean;
  photoDataUrl?: string;
  createdAt: string;
}

export interface CalendarReminder {
  id: string;
  title: string;
  date: string;
  time: string;
  done: boolean;
}

export type ThemeAccent = 'gold' | 'violet';
export type ThemeMode = 'dark' | 'light';

export interface UserAccount {
  name: string;
  emailOrPhone: string;
  passwordHash?: string;
  isGuest: boolean;
  language: LanguageCode;
  onboardingDone: boolean;
  soundEnabled?: boolean;
  notificationsEnabled?: boolean;
  avatarUrl?: string;
  themeAccent?: ThemeAccent;
  themeMode?: ThemeMode;
  whatsappPhone?: string;
}

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}
