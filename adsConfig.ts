export const GAMES_PLAYED_STORAGE_KEY = 'viva_plus_games_played_v1';
export const INTERSTITIAL_STATE_KEY = 'viva_plus_interstitial_state_v1';
export const INTERSTITIAL_INTERVAL = 3;

export const FIRST_INTERSTITIAL_DELAY_MS = 60 * 1000;        // 1 minute after entering app
export const MIN_INTERSTITIAL_COOLDOWN_MS = 7 * 60 * 1000;   // 7 minutes minimum between ads
export const MAX_INTERSTITIAL_COOLDOWN_MS = 10 * 60 * 1000;  // 10 minutes maximum between ads

export interface InterstitialScheduleState {
  hasShownFirst: boolean;
  nextEligibleAt: number;
  adsShownCount: number;
}

export interface VivaAdsConfig {
  publisherId: string;
  admobAppId: string;
  admobInterstitialId: string;
  admobBannerId: string;
  adsenseClient: string;
  adsenseBannerSlot: string;
}

function readEnv(key: string): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return typeof metaEnv?.[key] === 'string' ? metaEnv[key]!.trim() : '';
  } catch {
    return '';
  }
}

/**
 * Public AdMob / AdSense configuration.
 * Defaults come from the VIVA+ Android AdMob unit created by the owner.
 * Note: AdMob ca-app-pub IDs serve live ads inside native Android/iOS builds
 * (Capacitor / Cordova / WebView SDK), whereas regular web browsers use AdSense.
 */
export function getAdsConfig(): VivaAdsConfig {
  return {
    publisherId: 'ca-app-pub-2366570342451777',
    admobAppId: readEnv('VITE_ADMOB_APP_ID') || 'ca-app-pub-2366570342451777~9769948612',
    admobInterstitialId: readEnv('VITE_ADMOB_INTERSTITIAL_ID') || 'ca-app-pub-2366570342451777/8672489367',
    admobBannerId: readEnv('VITE_ADMOB_BANNER_ID') || '',
    adsenseClient: readEnv('VITE_ADSENSE_CLIENT') || '',
    adsenseBannerSlot: readEnv('VITE_ADSENSE_BANNER_SLOT') || '',
  };
}

export function isValidAdMobId(raw: string): boolean {
  return /^ca-app-pub-\d{16}[~/]\d{10}$/.test(raw.trim());
}

export function hasLiveWebAdSense(cfg: VivaAdsConfig): boolean {
  return /^ca-pub-\d{16}$/.test(cfg.adsenseClient) && /^\d{8,14}$/.test(cfg.adsenseBannerSlot);
}

export function pickNextCooldownMs(randomFn: () => number = Math.random): number {
  const r = Math.max(0, Math.min(1, randomFn()));
  return Math.round(MIN_INTERSTITIAL_COOLDOWN_MS + r * (MAX_INTERSTITIAL_COOLDOWN_MS - MIN_INTERSTITIAL_COOLDOWN_MS));
}

export function createInitialInterstitialState(nowMs: number): InterstitialScheduleState {
  return {
    hasShownFirst: false,
    nextEligibleAt: nowMs + FIRST_INTERSTITIAL_DELAY_MS,
    adsShownCount: 0,
  };
}

export function loadInterstitialState(
  raw: string | null,
  nowMs: number,
  isColdStart = true,
): InterstitialScheduleState {
  if (!raw) return createInitialInterstitialState(nowMs);
  try {
    const parsed = JSON.parse(raw) as Partial<InterstitialScheduleState>;
    const hasShownFirst = Boolean(parsed?.hasShownFirst);
    let nextEligibleAt = typeof parsed?.nextEligibleAt === 'number' && Number.isFinite(parsed.nextEligibleAt)
      ? parsed.nextEligibleAt
      : nowMs + FIRST_INTERSTITIAL_DELAY_MS;
    const adsShownCount = typeof parsed?.adsShownCount === 'number' && parsed.adsShownCount >= 0
      ? Math.floor(parsed.adsShownCount)
      : 0;

    // Never fire immediately on app open: enforce at least 1 minute after entering the app,
    // while preserving any longer remaining cooldown (7-10 min anti-spam interval).
    if (isColdStart && nextEligibleAt < nowMs + FIRST_INTERSTITIAL_DELAY_MS) {
      nextEligibleAt = nowMs + FIRST_INTERSTITIAL_DELAY_MS;
    }

    return { hasShownFirst, nextEligibleAt, adsShownCount };
  } catch {
    return createInitialInterstitialState(nowMs);
  }
}

export function shouldShowInterstitialAtTransition(
  state: InterstitialScheduleState,
  nowMs: number,
  targetScreen: string,
  isCurrentlyInGame: boolean,
): boolean {
  if (isCurrentlyInGame || targetScreen === 'jogo-solo' || targetScreen === 'sobre') {
    return false;
  }
  return nowMs >= state.nextEligibleAt;
}

export function markInterstitialShown(
  state: InterstitialScheduleState,
  nowMs: number,
  randomFn: () => number = Math.random,
): InterstitialScheduleState {
  return {
    hasShownFirst: true,
    nextEligibleAt: nowMs + pickNextCooldownMs(randomFn),
    adsShownCount: state.adsShownCount + 1,
  };
}

export function recordGamePlayedAndShouldShowAd(
  currentCount: number,
  interval = INTERSTITIAL_INTERVAL,
): { nextCount: number; showInterstitial: boolean; totalAfter: number } {
  const safeInterval = Math.max(1, Math.floor(interval));
  const safeCurrent = Number.isFinite(currentCount) && currentCount > 0 ? Math.floor(currentCount) : 0;
  const totalAfter = safeCurrent + 1;
  const showInterstitial = totalAfter >= safeInterval;
  return {
    nextCount: showInterstitial ? 0 : totalAfter,
    showInterstitial,
    totalAfter,
  };
}

export function loadGamesPlayedCount(raw: string | null): number {
  if (!raw) return 0;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/**
 * Safely invokes a native Android/iOS AdMob bridge when running inside a wrapped mobile app.
 * Returns true if the native SDK handled the interstitial, false on regular web browsers.
 */
export function triggerNativeAdMobInterstitial(adUnitId: string): boolean {
  if (typeof window === 'undefined' || !isValidAdMobId(adUnitId)) return false;
  const win = window as unknown as {
    AndroidAdMob?: { showInterstitial?: (id: string) => void };
    admob?: { interstitial?: { show?: (opts?: { id?: string }) => void } };
  };
  try {
    if (typeof win.AndroidAdMob?.showInterstitial === 'function') {
      win.AndroidAdMob.showInterstitial(adUnitId);
      return true;
    }
    if (typeof win.admob?.interstitial?.show === 'function') {
      win.admob.interstitial.show({ id: adUnitId });
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
