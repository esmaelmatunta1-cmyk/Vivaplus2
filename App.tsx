import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CalendarReminder,
  ChatMessage,
  CommunityGroup,
  CommunityMessage,
  DifficultyLevel,
  FavoriteItem,
  FeedPost,
  GameCode,
  GeneratedImage,
  ImageStyle,
  LanguageCode,
  MotionEffect,
  MusicGenre,
  MusicTrack,
  SavedStory,
  SavedVideo,
  SchoolTask,
  ScoreEntry,
  ScreenId,
  SocialVideo,
  ToastMessage,
  UserAccount,
} from './types';
import { getLanguageOption } from './i18n/languages';
import { getTranslations } from './i18n/translations';
import {
  SEED_ARTICLES,
  SEED_CHAT,
  SEED_COMMUNITY_GROUPS,
  SEED_COMMUNITY_MESSAGES,
  SEED_FIXTURES,
  SEED_GAMES,
  SEED_HIGHLIGHTS,
  SEED_IMAGES,
  SEED_REMINDERS,
  SEED_SCORES,
  SEED_STORIES,
  SEED_TASKS,
  SEED_TRACKS,
  SEED_VIDEOS,
  SEED_VIDEOS_SOCIAL,
} from './data/seedData';
import { loadStored, saveStored } from './utils/storage';
import { getBestScoreForGame } from './utils/gameLogic';
import { generateLocalMathReply } from './utils/chatEngine';
import { gameMusic, setGlobalSoundEnabled } from './utils/audioEngine';
import { TopBar } from './components/TopBar';
import { NewsTicker } from './components/NewsTicker';
import { BottomNav } from './components/BottomNav';
import { AdBanner } from './components/AdBanner';
import { InterstitialAdModal } from './components/InterstitialAdModal';
import { AccountModal } from './components/AccountModal';
import { Toast } from './components/Toast';
import {
  GAMES_PLAYED_STORAGE_KEY,
  getAdsConfig,
  INTERSTITIAL_INTERVAL,
  INTERSTITIAL_STATE_KEY,
  loadGamesPlayedCount,
  loadInterstitialState,
  markInterstitialShown,
  recordGamePlayedAndShouldShowAd,
  shouldShowInterstitialAtTransition,
  triggerNativeAdMobInterstitial,
  type InterstitialScheduleState,
} from './utils/adsConfig';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SearchScreen } from './screens/SearchScreen';
import { GamesScreen } from './screens/GamesScreen';
import { SoloGameScreen } from './screens/SoloGameScreen';
import { VideosScreen } from './screens/VideosScreen';
import { CommunityChatScreen } from './screens/CommunityChatScreen';
import { ImageCreatorScreen } from './screens/ImageCreatorScreen';
import { MusicCreatorScreen } from './screens/MusicCreatorScreen';
import { VideoCreatorScreen } from './screens/VideoCreatorScreen';
import { StoryCreatorScreen } from './screens/StoryCreatorScreen';
import { SportsScreen } from './screens/SportsScreen';
import { NewsScreen } from './screens/NewsScreen';
import { ChatScreen } from './screens/ChatScreen';
import { SchoolScreen } from './screens/SchoolScreen';
import { TranslatorScreen } from './screens/TranslatorScreen';
import { VoiceScreen } from './screens/VoiceScreen';
import { LearnLanguagesScreen } from './screens/LearnLanguagesScreen';
import { CalculatorScreen } from './screens/CalculatorScreen';
import { WeatherScreen } from './screens/WeatherScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { RadioScreen } from './screens/RadioScreen';
import { GoogleHubScreen } from './screens/GoogleHubScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { AboutScreen } from './screens/AboutScreen';

const STORAGE_KEYS = {
  user: 'viva_plus_user_v3',
  scores: 'viva_plus_scores_v3',
  images: 'viva_plus_images_v3',
  tracks: 'viva_plus_tracks_v3',
  stories: 'viva_plus_stories_v3',
  videos: 'viva_plus_videos_v3',
  socialVideos: 'viva_plus_social_videos_v4',
  favorites: 'viva_plus_favorites_v4',
  groups: 'viva_plus_groups_v3',
  groupMsgs: 'viva_plus_group_msgs_v3',
  tasks: 'viva_plus_tasks_v3',
  reminders: 'viva_plus_reminders_v3',
  chat: 'viva_plus_chat_v3',
  difficulty: 'viva_plus_difficulty_v3',
  feed: 'viva_plus_feed_v1',
};

const SEED_FEED_POSTS: FeedPost[] = [
  {
    id: 'fp-welcome-1',
    author: 'VIVA+ Oficial',
    location: 'Luanda, Angola',
    text: 'Bem-vindo ao novo VIVA+ Dourado! Notícias reais com capa, jogos offline e +400 jogos grátis, música real, vídeos e edição da tua foto — tudo num só lugar.',
    likes: 12,
    liked: false,
    comments: [
      { id: 'fc-1', author: 'Comunidade', text: 'Ficou bué fixe! O tema dourado está incrível.', timeLabel: 'Agora' },
    ],
    timeLabel: 'Agora',
    isOfficial: true,
  },
];

const DEFAULT_USER: UserAccount = {
  name: 'Convidado',
  emailOrPhone: '',
  isGuest: true,
  language: 'pt',
  onboardingDone: false,
  soundEnabled: true,
  notificationsEnabled: true,
  themeAccent: 'gold',
  themeMode: 'dark',
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function nowTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Agora';
  }
}

export default function App() {
  const hasAutostartParam = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  }, []);

  const [user, setUser] = useState<UserAccount>(() => loadStored<UserAccount>(STORAGE_KEYS.user, DEFAULT_USER));
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(() => loadStored<DifficultyLevel>(STORAGE_KEYS.difficulty, 'medium'));
  const [scores, setScores] = useState<ScoreEntry[]>(() => loadStored<ScoreEntry[]>(STORAGE_KEYS.scores, SEED_SCORES));
  const [images, setImages] = useState<GeneratedImage[]>(() => loadStored<GeneratedImage[]>(STORAGE_KEYS.images, SEED_IMAGES));
  const [tracks, setTracks] = useState<MusicTrack[]>(() => loadStored<MusicTrack[]>(STORAGE_KEYS.tracks, SEED_TRACKS));
  const [stories, setStories] = useState<SavedStory[]>(() => loadStored<SavedStory[]>(STORAGE_KEYS.stories, SEED_STORIES));
  const [videos, setVideos] = useState<SavedVideo[]>(() => loadStored<SavedVideo[]>(STORAGE_KEYS.videos, SEED_VIDEOS));
  const [socialVideos, setSocialVideos] = useState<SocialVideo[]>(() => loadStored<SocialVideo[]>(STORAGE_KEYS.socialVideos, SEED_VIDEOS_SOCIAL));
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadStored<FavoriteItem[]>(STORAGE_KEYS.favorites, []));
  const [groups, setGroups] = useState<CommunityGroup[]>(() => loadStored<CommunityGroup[]>(STORAGE_KEYS.groups, SEED_COMMUNITY_GROUPS));
  const [groupMessages, setGroupMessages] = useState<CommunityMessage[]>(() => loadStored<CommunityMessage[]>(STORAGE_KEYS.groupMsgs, SEED_COMMUNITY_MESSAGES));
  const [tasks, setTasks] = useState<SchoolTask[]>(() => loadStored<SchoolTask[]>(STORAGE_KEYS.tasks, SEED_TASKS));
  const [reminders, setReminders] = useState<CalendarReminder[]>(() => loadStored<CalendarReminder[]>(STORAGE_KEYS.reminders, SEED_REMINDERS));
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadStored<ChatMessage[]>(STORAGE_KEYS.chat, SEED_CHAT));
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>(() => loadStored<FeedPost[]>(STORAGE_KEYS.feed, SEED_FEED_POSTS));
  const [chatLoading, setChatLoading] = useState(false);

  const [activeScreen, setActiveScreen] = useState<ScreenId>('inicio');
  const [activeGameCode, setActiveGameCode] = useState<GameCode>('acao');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [interstitialOpen, setInterstitialOpen] = useState(false);
  const [interstitialReason, setInterstitialReason] = useState<'session_timer' | 'games_completed'>('session_timer');
  const [interstitialGamesCount, setInterstitialGamesCount] = useState(INTERSTITIAL_INTERVAL);
  const interstitialStateRef = useRef<InterstitialScheduleState | null>(null);
  const latestAdContextRef = useRef<{ activeScreen: ScreenId; interstitialOpen: boolean; accountOpen: boolean }>({
    activeScreen: 'inicio',
    interstitialOpen: false,
    accountOpen: false,
  });
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestAdContextRef.current = { activeScreen, interstitialOpen, accountOpen };
  }, [activeScreen, interstitialOpen, accountOpen]);

  const soundEnabled = user.soundEnabled !== false;
  const themeAccent = user.themeAccent ?? 'gold';
  const themeMode = user.themeMode ?? 'dark';
  const t = useMemo(() => getTranslations(user.language), [user.language]);
  const activeLangOpt = useMemo(() => getLanguageOption(user.language), [user.language]);

  useEffect(() => { setGlobalSoundEnabled(soundEnabled); }, [soundEnabled]);
  useEffect(() => {
    document.documentElement.dataset.accent = themeAccent;
    document.documentElement.dataset.theme = themeMode;
  }, [themeAccent, themeMode]);
  useEffect(() => {
    document.documentElement.lang = user.language;
    document.documentElement.dir = activeLangOpt.rtl ? 'rtl' : 'ltr';
  }, [user.language, activeLangOpt.rtl]);

  useEffect(() => { saveStored(STORAGE_KEYS.user, user); }, [user]);
  useEffect(() => { saveStored(STORAGE_KEYS.difficulty, difficulty); }, [difficulty]);
  useEffect(() => { saveStored(STORAGE_KEYS.feed, feedPosts); }, [feedPosts]);
  useEffect(() => { saveStored(STORAGE_KEYS.scores, scores); }, [scores]);
  useEffect(() => { saveStored(STORAGE_KEYS.images, images); }, [images]);
  useEffect(() => { saveStored(STORAGE_KEYS.tracks, tracks); }, [tracks]);
  useEffect(() => { saveStored(STORAGE_KEYS.stories, stories); }, [stories]);
  useEffect(() => { saveStored(STORAGE_KEYS.videos, videos); }, [videos]);
  useEffect(() => { saveStored(STORAGE_KEYS.socialVideos, socialVideos); }, [socialVideos]);
  useEffect(() => { saveStored(STORAGE_KEYS.favorites, favorites); }, [favorites]);
  useEffect(() => { saveStored(STORAGE_KEYS.groups, groups); }, [groups]);
  useEffect(() => { saveStored(STORAGE_KEYS.groupMsgs, groupMessages); }, [groupMessages]);
  useEffect(() => { saveStored(STORAGE_KEYS.tasks, tasks); }, [tasks]);
  useEffect(() => { saveStored(STORAGE_KEYS.reminders, reminders); }, [reminders]);
  useEffect(() => { saveStored(STORAGE_KEYS.chat, chatMessages); }, [chatMessages]);

  useEffect(() => {
    return () => {
      gameMusic.stop();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'info') => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const isAppEntered = user.onboardingDone || hasAutostartParam;

  const tryShowInterstitial = useCallback((
    reason: 'session_timer' | 'games_completed',
    targetScreen: ScreenId,
    isCurrentlyInGame: boolean,
    gamesCount?: number,
  ) => {
    if (!isAppEntered || interstitialOpen || accountOpen) return false;
    try {
      const now = Date.now();
      const raw = window.localStorage.getItem(INTERSTITIAL_STATE_KEY);
      const current = raw
        ? loadInterstitialState(raw, now, false)
        : (interstitialStateRef.current ?? loadInterstitialState(null, now, true));
      if (!shouldShowInterstitialAtTransition(current, now, targetScreen, isCurrentlyInGame)) {
        return false;
      }
      const next = markInterstitialShown(current, now);
      interstitialStateRef.current = next;
      window.localStorage.setItem(INTERSTITIAL_STATE_KEY, JSON.stringify(next));
      const adsCfg = getAdsConfig();
      const handledNatively = triggerNativeAdMobInterstitial(adsCfg.admobInterstitialId);
      if (!handledNatively) {
        setInterstitialReason(reason);
        if (typeof gamesCount === 'number') setInterstitialGamesCount(gamesCount);
        setInterstitialOpen(true);
      }
      return true;
    } catch {
      return false;
    }
  }, [isAppEntered, interstitialOpen, accountOpen]);

  // Initialize cold-start AdMob schedule: wait at least 1 minute after entering the app,
  // never show an ad immediately on open, and preserve any longer 7-10 min cooldown.
  useEffect(() => {
    if (!isAppEntered) return;
    try {
      const now = Date.now();
      const state = loadInterstitialState(window.localStorage.getItem(INTERSTITIAL_STATE_KEY), now, true);
      interstitialStateRef.current = state;
      window.localStorage.setItem(INTERSTITIAL_STATE_KEY, JSON.stringify(state));

      // Schedule the FIRST interstitial only when the 1-minute mark is reached;
      // subsequent interstitials (7-10 min) are shown ONLY on screen transitions / completed actions.
      if (!state.hasShownFirst) {
        const waitMs = Math.max(0, state.nextEligibleAt - now);
        const timer = window.setTimeout(() => {
          if (document.visibilityState === 'hidden') return;
          const ctx = latestAdContextRef.current;
          if (ctx.interstitialOpen || ctx.accountOpen) return;
          if (ctx.activeScreen === 'jogo-solo' || ctx.activeScreen === 'sobre') return;
          tryShowInterstitial('session_timer', ctx.activeScreen, false);
        }, waitMs);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors gracefully
    }
  // Run once when the user enters the app (re-runs if onboarding finishes)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAppEntered]);

  const navigate = useCallback((screen: ScreenId) => {
    const leavingScreen = activeScreen;
    if (screen !== 'jogo-solo') gameMusic.stop();
    setActiveScreen(screen);
    if (screen !== 'noticias') setSelectedArticleId(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (screen !== leavingScreen) {
      tryShowInterstitial('session_timer', screen, leavingScreen === 'jogo-solo');
    }
  }, [activeScreen, tryShowInterstitial]);

  const handleGlobalSearch = useCallback((query: string) => {
    const leavingScreen = activeScreen;
    gameMusic.stop();
    setSearchQuery(query);
    setActiveScreen('pesquisa');
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (leavingScreen !== 'pesquisa') {
      tryShowInterstitial('session_timer', 'pesquisa', leavingScreen === 'jogo-solo');
    }
  }, [activeScreen, tryShowInterstitial]);

  const handleOpenArticle = useCallback((articleId: string) => {
    const leavingScreen = activeScreen;
    setSelectedArticleId(articleId);
    setActiveScreen('noticias');
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (leavingScreen !== 'noticias') {
      tryShowInterstitial('session_timer', 'noticias', leavingScreen === 'jogo-solo');
    }
  }, [activeScreen, tryShowInterstitial]);

  const handleToggleSound = useCallback(() => {
    setUser((prev) => ({ ...prev, soundEnabled: prev.soundEnabled === false }));
  }, []);

  const handleUpdatePrefs = useCallback((patch: Partial<Pick<UserAccount, 'soundEnabled' | 'notificationsEnabled' | 'themeAccent' | 'themeMode' | 'avatarUrl'>>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleAddFeedPost = useCallback((text: string, imageUrl?: string) => {
    const newPost: FeedPost = {
      id: makeId('fp'),
      author: user.isGuest ? 'Utilizador VIVA+' : user.name,
      location: 'VIVA+ Comunidade',
      text,
      imageUrl,
      likes: 0,
      liked: false,
      comments: [],
      timeLabel: nowTimeLabel(),
      isMine: true,
    };
    setFeedPosts((prev) => [newPost, ...prev]);
    showToast('Publicação partilhada no Feed!', 'success');
  }, [user.isGuest, user.name, showToast]);

  const handleToggleFeedLike = useCallback((postId: string) => {
    setFeedPosts((prev) => prev.map((p) => (
      p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? Math.max(0, p.likes - 1) : p.likes + 1 } : p
    )));
  }, []);

  const handleAddFeedComment = useCallback((postId: string, text: string) => {
    const author = user.isGuest ? 'Convidado' : user.name;
    setFeedPosts((prev) => prev.map((p) => (
      p.id === postId
        ? { ...p, comments: [...p.comments, { id: makeId('fc'), author, text, timeLabel: nowTimeLabel() }] }
        : p
    )));
  }, [user.isGuest, user.name]);

  const handleDeleteFeedPost = useCallback((postId: string) => {
    setFeedPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Publicação apagada.', 'info');
  }, [showToast]);

  const handleChangeLanguage = useCallback((code: LanguageCode) => {
    setUser((prev) => ({ ...prev, language: code }));
    const lang = getLanguageOption(code);
    showToast(`${lang.flag} ${lang.nativeName}`, 'success');
  }, [showToast]);

  const handleSaveAccount = useCallback((name: string, emailOrPhone: string, password: string) => {
    const simpleHash = password ? String(password.length * 31 + password.charCodeAt(0)) : undefined;
    setUser((prev) => ({
      ...prev,
      name,
      emailOrPhone,
      passwordHash: simpleHash ?? prev.passwordHash,
      isGuest: false,
      onboardingDone: true,
    }));
    showToast(`Bem-vindo, ${name}!`, 'success');
  }, [showToast]);

  const handleEnterGuest = useCallback(() => {
    setUser((prev) => ({ ...prev, name: 'Convidado', isGuest: true, onboardingDone: true }));
  }, []);

  const handleStartGame = useCallback((code: GameCode) => {
    setActiveGameCode(code);
    setActiveScreen('jogo-solo');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleFinishAndSaveGame = useCallback((points: number, durationSeconds: number, diff: DifficultyLevel) => {
    const game = SEED_GAMES.find((g) => g.code === activeGameCode) ?? SEED_GAMES[0];
    const gameName = (t as unknown as Record<string, string>)[game.nameKey] ?? game.code;
    const entry: ScoreEntry = {
      id: makeId('scr'),
      gameCode: game.code,
      gameName,
      player: user.isGuest ? t.guest : user.name,
      points,
      durationSeconds,
      difficulty: diff,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setScores((prev) => [entry, ...prev].sort((a, b) => b.points - a.points).slice(0, 50));
    setActiveScreen('jogos');
    showToast(`${points} pts guardados.`, 'success');

    // Track completed games and trigger AdMob interstitial (respecting the 1-min start & 7-10 min cooldown)
    try {
      const current = loadGamesPlayedCount(window.localStorage.getItem(GAMES_PLAYED_STORAGE_KEY));
      const { nextCount, showInterstitial, totalAfter } = recordGamePlayedAndShouldShowAd(current, INTERSTITIAL_INTERVAL);
      window.localStorage.setItem(GAMES_PLAYED_STORAGE_KEY, String(nextCount));
      tryShowInterstitial(
        showInterstitial ? 'games_completed' : 'session_timer',
        'jogos',
        false,
        totalAfter,
      );
    } catch {
      // Ignore storage errors gracefully
    }
  }, [activeGameCode, t, user, showToast, tryShowInterstitial]);

  const handleToggleSocialVideoLike = useCallback((id: string) => {
    setSocialVideos((prev) => prev.map((v) => (
      v.id === id ? { ...v, liked: !v.liked, likes: v.liked ? Math.max(0, v.likes - 1) : v.likes + 1 } : v
    )));
  }, []);

  const handleAddSocialVideo = useCallback((video: SocialVideo) => {
    setSocialVideos((prev) => [video, ...prev]);
  }, []);

  const handleCreateGroup = useCallback((name: string, description: string) => {
    const g: CommunityGroup = { id: makeId('grp'), name, description, membersCount: 1, icon: 'users' };
    setGroups((prev) => [g, ...prev]);
    setGroupMessages((prev) => [...prev, { id: makeId('cm'), groupId: g.id, sender: 'VIVA+', fromMe: false, text: `Grupo "${name}" criado!`, time: nowTimeLabel() }]);
    showToast(`Grupo "${name}" criado.`, 'success');
  }, [showToast]);

  const handleSendGroupMessage = useCallback((groupId: string, text: string, mediaType?: 'image' | 'audio' | 'video', mediaUrl?: string) => {
    setGroupMessages((prev) => [
      ...prev,
      { id: makeId('cm'), groupId, sender: user.isGuest ? t.guest : user.name, fromMe: true, text, time: nowTimeLabel(), mediaType, mediaUrl },
    ]);
  }, [user, t.guest]);

  const handleSaveWhatsApp = useCallback((phone: string) => {
    setUser((prev) => ({ ...prev, whatsappPhone: phone }));
  }, []);

  const handleToggleFavoriteItem = useCallback((item: FavoriteItem) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === item.id);
      if (exists) {
        showToast('Removido dos favoritos.', 'info');
        return prev.filter((f) => f.id !== item.id);
      }
      showToast('Guardado nos Favoritos.', 'success');
      return [item, ...prev];
    });
  }, [showToast]);

  const handleRemoveFavoriteItem = useCallback((id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    showToast('Removido dos favoritos.', 'info');
  }, [showToast]);

  const handleCreateImage = useCallback((prompt: string, style: ImageStyle) => {
    setImages((prev) => [{ id: makeId('img'), prompt, style, favorite: false, seed: Math.floor(Math.random() * 999999), createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    showToast('Capa offline criada.', 'success');
  }, [showToast]);

  const handleSaveRealAIImage = useCallback((prompt: string, style: ImageStyle, imageUrl: string, motionEffect: MotionEffect = 'none') => {
    setImages((prev) => [{
      id: makeId('img-ai'),
      prompt,
      style,
      favorite: true,
      seed: Math.floor(Math.random() * 999999),
      imageUrl,
      isRealAI: true,
      motionEffect,
      createdAt: new Date().toISOString().slice(0, 10),
    }, ...prev]);
    showToast(motionEffect !== 'none' ? 'Imagem animada guardada!' : 'Imagem IA criada!', 'success');
  }, [showToast]);

  const handleToggleImageFavorite = useCallback((id: string) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, favorite: !img.favorite } : img)));
  }, []);

  const handleDeleteImage = useCallback((id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  }, []);

  const handleCreateTrack = useCallback((title: string, genre: MusicGenre, seconds: number) => {
    setTracks((prev) => [{ id: makeId('trk'), title, genre, seconds, seed: Math.floor(Math.random() * 99999), createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    showToast('Música criada.', 'success');
  }, [showToast]);

  const handleDeleteTrack = useCallback((id: string) => {
    setTracks((prev) => prev.filter((tr) => tr.id !== id));
  }, []);

  const handleCreateVideo = useCallback((title: string, style: ImageStyle, durationSeconds: number) => {
    setVideos((prev) => [{ id: makeId('vid'), title, style, durationSeconds, seed: Math.floor(Math.random() * 999999), createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    showToast('Vídeo criado.', 'success');
  }, [showToast]);

  const handleDeleteVideo = useCallback((id: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const handleSaveStory = useCallback((story: Omit<SavedStory, 'id' | 'createdAt'>) => {
    setStories((prev) => [{ ...story, id: makeId('sty'), createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    showToast('História guardada.', 'success');
  }, [showToast]);

  const handleDeleteStory = useCallback((id: string) => {
    setStories((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const handleAddTask = useCallback((subject: string, title: string, dueDate: string, photoDataUrl?: string) => {
    setTasks((prev) => [{ id: makeId('tsk'), subject, title, dueDate, completed: false, photoDataUrl, createdAt: new Date().toISOString().slice(0, 10) }, ...prev]);
    showToast('Tarefa adicionada.', 'success');
  }, [showToast]);

  const handleToggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((tk) => (tk.id === id ? { ...tk, completed: !tk.completed } : tk)));
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((tk) => tk.id !== id));
  }, []);

  const handleAddReminder = useCallback((title: string, date: string, time: string) => {
    setReminders((prev) => [...prev, { id: makeId('rem'), title, date, time, done: false }].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)));
    showToast('Lembrete guardado.', 'success');
  }, [showToast]);

  const handleToggleReminder = useCallback((id: string) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  }, []);

  const handleDeleteReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleSendChat = useCallback(async (text: string, imageDataUrl?: string) => {
    const userMsg: ChatMessage = { id: makeId('usr'), fromAI: false, text, date: nowTimeLabel(), imagePreview: imageDataUrl };
    const historySnapshot = chatMessages.filter((m) => !m.isError).slice(-6);
    setChatMessages((prev) => [...prev, userMsg]);

    if (!imageDataUrl) {
      const stripped = text.replace(/^(quanto\s+é|calcula|calc|how\s+much\s+is)\s+/i, '').replace(/\?+$/, '').trim();
      const isPureMath = /^[0-9+\-−*/×÷xX().,\s]+$/.test(stripped) || /^\d+(?:[.,]\d+)?\s*%\s*de\s*\d+(?:[.,]\d+)?$/i.test(stripped);
      if (isPureMath) {
        const localMath = generateLocalMathReply(stripped);
        if (localMath) {
          setChatMessages((prev) => [...prev, { id: makeId('ai'), fromAI: true, text: localMath, date: nowTimeLabel() }]);
          return;
        }
      }
    }

    setChatLoading(true);
    try {
      const mimeMatch = imageDataUrl?.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          languageName: activeLangOpt.nativeName,
          history: historySnapshot.map((m) => ({ fromAI: m.fromAI, text: m.text })),
          imageBase64: imageDataUrl,
          imageMimeType: mimeMatch?.[1],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setChatMessages((prev) => [...prev, { id: makeId('err'), fromAI: true, text: data?.message || 'Não foi possível responder agora.', date: nowTimeLabel(), isError: true }]);
        return;
      }
      setChatMessages((prev) => [...prev, {
        id: makeId('ai'),
        fromAI: true,
        text: String(data.reply || ''),
        date: nowTimeLabel(),
        sources: Array.isArray(data.sources) ? data.sources : [],
      }]);
    } catch {
      setChatMessages((prev) => [...prev, { id: makeId('err'), fromAI: true, text: 'Sem ligação ao servidor de IA neste momento.', date: nowTimeLabel(), isError: true }]);
    } finally {
      setChatLoading(false);
    }
  }, [chatMessages, activeLangOpt.nativeName]);

  const handleAskHelpForTask = useCallback((task: SchoolTask) => {
    setActiveScreen('chat');
    window.scrollTo({ top: 0, behavior: 'auto' });
    void handleSendChat(`Ajuda-me passo a passo com esta tarefa de ${task.subject}: ${task.title}`, task.photoDataUrl);
  }, [handleSendChat]);

  const activeGame = useMemo(
    () => SEED_GAMES.find((g) => g.code === activeGameCode) ?? SEED_GAMES[0],
    [activeGameCode]
  );

  if (!user.onboardingDone && !hasAutostartParam) {
    return (
      <div className="min-h-screen bg-[#070b17] text-slate-100">
        <OnboardingScreen
          language={user.language}
          onSelectLanguage={(code) => setUser((prev) => ({ ...prev, language: code }))}
          onCompleteAccount={handleSaveAccount}
          onEnterGuest={handleEnterGuest}
        />
        <Toast toast={toast} />
      </div>
    );
  }

  return (
    <div className="viva-app-shell min-h-screen bg-[#070b17] text-slate-100">
      <TopBar
        activeScreen={activeScreen}
        onNavigate={navigate}
        onGlobalSearch={handleGlobalSearch}
        user={user}
        onOpenAccount={() => setAccountOpen(true)}
        t={t}
      />
      <NewsTicker onOpenNews={() => navigate('noticias')} />

      <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-20 md:pt-8 lg:px-8">
        {activeScreen === 'inicio' && (
          <HomeScreen
            user={user}
            articles={SEED_ARTICLES}
            feedPosts={feedPosts}
            t={t}
            onNavigate={navigate}
            onOpenArticle={handleOpenArticle}
            onGlobalSearch={handleGlobalSearch}
            onAddPost={handleAddFeedPost}
            onTogglePostLike={handleToggleFeedLike}
            onAddPostComment={handleAddFeedComment}
            onDeletePost={handleDeleteFeedPost}
            onNotify={showToast}
          />
        )}

        {activeScreen === 'pesquisa' && (
          <SearchScreen
            initialQuery={searchQuery}
            language={user.language}
            games={SEED_GAMES}
            fixtures={SEED_FIXTURES}
            articles={SEED_ARTICLES}
            videos={socialVideos}
            tracks={tracks}
            tasks={tasks}
            t={t}
            onBack={() => navigate('inicio')}
            onNavigate={navigate}
            onStartGame={handleStartGame}
            onOpenArticle={handleOpenArticle}
          />
        )}

        {activeScreen === 'jogos' && (
          <GamesScreen
            games={SEED_GAMES}
            scores={scores}
            favorites={favorites}
            difficulty={difficulty}
            soundEnabled={soundEnabled}
            t={t}
            onBack={() => navigate('inicio')}
            onChangeDifficulty={setDifficulty}
            onToggleSound={handleToggleSound}
            onToggleFavorite={handleToggleFavoriteItem}
            onStartGame={handleStartGame}
          />
        )}

        {activeScreen === 'jogo-solo' && (
          <SoloGameScreen
            game={activeGame}
            bestScore={getBestScoreForGame(scores, activeGame.code)}
            difficulty={difficulty}
            soundEnabled={soundEnabled}
            t={t}
            onChangeDifficulty={setDifficulty}
            onToggleSound={handleToggleSound}
            onFinishAndSave={handleFinishAndSaveGame}
          />
        )}

        {activeScreen === 'videos' && (
          <VideosScreen
            videos={socialVideos}
            favorites={favorites}
            t={t}
            onBack={() => navigate('inicio')}
            onToggleLike={handleToggleSocialVideoLike}
            onAddVideo={handleAddSocialVideo}
            onToggleFavorite={handleToggleFavoriteItem}
            onNotify={showToast}
          />
        )}

        {activeScreen === 'conversas' && (
          <CommunityChatScreen
            user={user}
            groups={groups}
            messages={groupMessages}
            t={t}
            onBack={() => navigate('inicio')}
            onCreateGroup={handleCreateGroup}
            onSendMessage={handleSendGroupMessage}
            onSaveWhatsApp={handleSaveWhatsApp}
            onNotify={showToast}
          />
        )}

        {activeScreen === 'imagem' && (
          <ImageCreatorScreen
            images={images}
            favorites={favorites}
            t={t}
            onBack={() => navigate('inicio')}
            onCreateImage={handleCreateImage}
            onSaveRealAIImage={handleSaveRealAIImage}
            onToggleFavorite={handleToggleImageFavorite}
            onToggleFavoriteItem={handleToggleFavoriteItem}
            onDeleteImage={handleDeleteImage}
          />
        )}

        {activeScreen === 'musica' && (
          <MusicCreatorScreen
            tracks={tracks}
            favorites={favorites}
            t={t}
            onBack={() => navigate('inicio')}
            onCreateTrack={handleCreateTrack}
            onDeleteTrack={handleDeleteTrack}
            onToggleFavorite={handleToggleFavoriteItem}
          />
        )}

        {activeScreen === 'video' && (
          <VideoCreatorScreen videos={videos} t={t} onBack={() => navigate('inicio')} onCreateVideo={handleCreateVideo} onDeleteVideo={handleDeleteVideo} onNotify={showToast} />
        )}

        {activeScreen === 'historia' && (
          <StoryCreatorScreen stories={stories} language={user.language} t={t} onBack={() => navigate('inicio')} onSaveStory={handleSaveStory} onDeleteStory={handleDeleteStory} />
        )}

        {activeScreen === 'desporto' && (
          <SportsScreen fixtures={SEED_FIXTURES} highlights={SEED_HIGHLIGHTS} language={user.language} t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'noticias' && (
          <NewsScreen
            articles={SEED_ARTICLES}
            selectedArticleId={selectedArticleId}
            favorites={favorites}
            t={t}
            onSelectArticle={setSelectedArticleId}
            onToggleFavorite={handleToggleFavoriteItem}
            onBack={() => navigate('inicio')}
          />
        )}

        {activeScreen === 'chat' && (
          <ChatScreen messages={chatMessages} language={user.language} loading={chatLoading} t={t} onBack={() => navigate('inicio')} onSendMessage={(msg, img) => void handleSendChat(msg, img)} onClearChat={() => setChatMessages(SEED_CHAT)} />
        )}

        {activeScreen === 'escola' && (
          <SchoolScreen tasks={tasks} t={t} onBack={() => navigate('inicio')} onAddTask={handleAddTask} onToggleTask={handleToggleTask} onDeleteTask={handleDeleteTask} onAskHelpForTask={handleAskHelpForTask} />
        )}

        {activeScreen === 'tradutor' && (
          <TranslatorScreen language={user.language} t={t} onBack={() => navigate('inicio')} onNotify={showToast} />
        )}

        {activeScreen === 'voz' && (
          <VoiceScreen language={user.language} t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'aprender' && (
          <LearnLanguagesScreen t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'calculadora' && (
          <CalculatorScreen t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'clima' && (
          <WeatherScreen t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'calendario' && (
          <CalendarScreen reminders={reminders} t={t} onBack={() => navigate('inicio')} onAddReminder={handleAddReminder} onToggleReminder={handleToggleReminder} onDeleteReminder={handleDeleteReminder} />
        )}

        {activeScreen === 'radio' && (
          <RadioScreen t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'google' && (
          <GoogleHubScreen t={t} onBack={() => navigate('inicio')} />
        )}

        {activeScreen === 'favoritos' && (
          <FavoritesScreen favorites={favorites} t={t} onBack={() => navigate('inicio')} onRemoveFavorite={handleRemoveFavoriteItem} />
        )}

        {activeScreen === 'configuracoes' && (
          <SettingsScreen
            language={user.language}
            user={user}
            t={t}
            onBack={() => navigate('inicio')}
            onChangeLanguage={handleChangeLanguage}
            onUpdatePrefs={handleUpdatePrefs}
            onSaveToast={() => showToast('Configurações guardadas no VIVA+!', 'success')}
            onOpenAccount={() => setAccountOpen(true)}
            onOpenAbout={() => navigate('sobre')}
          />
        )}

        {activeScreen === 'sobre' && (
          <AboutScreen user={user} language={user.language} t={t} onBack={() => navigate('configuracoes')} onOpenAccount={() => setAccountOpen(true)} />
        )}
      </main>

      <AdBanner hidden={activeScreen === 'jogo-solo'} />

      <BottomNav activeScreen={activeScreen} onNavigate={navigate} t={t} />

      <InterstitialAdModal
        open={interstitialOpen}
        reason={interstitialReason}
        gamesPlayedTotal={interstitialGamesCount}
        onClose={() => setInterstitialOpen(false)}
      />

      <AccountModal
        open={accountOpen}
        user={user}
        t={t}
        onClose={() => setAccountOpen(false)}
        onSaveAccount={handleSaveAccount}
        onEnterGuest={handleEnterGuest}
        onOpenAbout={() => navigate('sobre')}
      />

      <Toast toast={toast} />
    </div>
  );
}
