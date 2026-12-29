import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialInterstitialState,
  FIRST_INTERSTITIAL_DELAY_MS,
  getAdsConfig,
  hasLiveWebAdSense,
  isValidAdMobId,
  loadGamesPlayedCount,
  loadInterstitialState,
  markInterstitialShown,
  MAX_INTERSTITIAL_COOLDOWN_MS,
  MIN_INTERSTITIAL_COOLDOWN_MS,
  pickNextCooldownMs,
  recordGamePlayedAndShouldShowAd,
  shouldShowInterstitialAtTransition,
} from './adsConfig.ts';

test('getAdsConfig exposes valid owner AdMob App and Interstitial IDs', () => {
  const cfg = getAdsConfig();
  assert.equal(cfg.admobAppId, 'ca-app-pub-2366570342451777~9769948612');
  assert.equal(cfg.admobInterstitialId, 'ca-app-pub-2366570342451777/8672489367');
  assert.equal(isValidAdMobId(cfg.admobAppId), true);
  assert.equal(isValidAdMobId(cfg.admobInterstitialId), true);
  assert.equal(isValidAdMobId('COLA_AQUI'), false);
});

test('hasLiveWebAdSense validates web AdSense client and slot format', () => {
  const cfg = getAdsConfig();
  assert.equal(hasLiveWebAdSense(cfg), false);
  assert.equal(
    hasLiveWebAdSense({ ...cfg, adsenseClient: 'ca-pub-2366570342451777', adsenseBannerSlot: '1234567890' }),
    true,
  );
  assert.equal(
    hasLiveWebAdSense({ ...cfg, adsenseClient: 'ca-app-pub-2366570342451777/8672489367', adsenseBannerSlot: '1234567890' }),
    false,
  );
});

test('recordGamePlayedAndShouldShowAd triggers on every 3rd game and resets counter', () => {
  assert.deepEqual(recordGamePlayedAndShouldShowAd(0, 3), { nextCount: 1, showInterstitial: false, totalAfter: 1 });
  assert.deepEqual(recordGamePlayedAndShouldShowAd(1, 3), { nextCount: 2, showInterstitial: false, totalAfter: 2 });
  assert.deepEqual(recordGamePlayedAndShouldShowAd(2, 3), { nextCount: 0, showInterstitial: true, totalAfter: 3 });
});

test('loadGamesPlayedCount handles null or invalid strings safely', () => {
  assert.equal(loadGamesPlayedCount(null), 0);
  assert.equal(loadGamesPlayedCount('abc'), 0);
  assert.equal(loadGamesPlayedCount('-5'), 0);
  assert.equal(loadGamesPlayedCount('2'), 2);
});

test('initial interstitial waits 1 minute and never fires on app open', () => {
  const t0 = 1_000_000;
  const state = createInitialInterstitialState(t0);
  assert.equal(state.hasShownFirst, false);
  assert.equal(state.nextEligibleAt, t0 + FIRST_INTERSTITIAL_DELAY_MS);
  assert.equal(shouldShowInterstitialAtTransition(state, t0, 'noticias', false), false);
  assert.equal(shouldShowInterstitialAtTransition(state, t0 + 59_000, 'noticias', false), false);
  assert.equal(shouldShowInterstitialAtTransition(state, t0 + 60_000, 'noticias', false), true);
  // Never interrupt active gameplay
  assert.equal(shouldShowInterstitialAtTransition(state, t0 + 60_000, 'jogo-solo', false), false);
  assert.equal(shouldShowInterstitialAtTransition(state, t0 + 60_000, 'jogos', true), false);
  assert.equal(shouldShowInterstitialAtTransition(state, t0 + 60_000, 'sobre', false), false);
});

test('subsequent interstitials enforce 7 to 10 minute cooldown', () => {
  assert.equal(pickNextCooldownMs(() => 0), MIN_INTERSTITIAL_COOLDOWN_MS);
  assert.equal(pickNextCooldownMs(() => 1), MAX_INTERSTITIAL_COOLDOWN_MS);
  const t0 = 1_000_000;
  const initial = createInitialInterstitialState(t0);
  const afterFirst = markInterstitialShown(initial, t0 + 65_000, () => 0.5);
  assert.equal(afterFirst.hasShownFirst, true);
  assert.equal(afterFirst.adsShownCount, 1);
  assert.equal(afterFirst.nextEligibleAt, t0 + 65_000 + 510_000); // 8.5 min
  // Immediately after showing, blocked!
  assert.equal(shouldShowInterstitialAtTransition(afterFirst, t0 + 70_000, 'videos', false), false);
  assert.equal(shouldShowInterstitialAtTransition(afterFirst, t0 + 65_000 + 509_000, 'videos', false), false);
  assert.equal(shouldShowInterstitialAtTransition(afterFirst, t0 + 65_000 + 510_000, 'videos', false), true);
});

test('loadInterstitialState recovers cleanly from invalid JSON and prevents instant app-open ads', () => {
  const now = 5_000_000;
  const fallback = loadInterstitialState('{invalid', now);
  assert.equal(fallback.nextEligibleAt, now + FIRST_INTERSTITIAL_DELAY_MS);
  const staleFirst = loadInterstitialState(JSON.stringify({ hasShownFirst: false, nextEligibleAt: now - 10_000, adsShownCount: 0 }), now);
  assert.equal(staleFirst.nextEligibleAt, now + FIRST_INTERSTITIAL_DELAY_MS);
  const staleReturning = loadInterstitialState(JSON.stringify({ hasShownFirst: true, nextEligibleAt: now - 10_000, adsShownCount: 2 }), now, true);
  assert.equal(staleReturning.nextEligibleAt, now + FIRST_INTERSTITIAL_DELAY_MS);
  const activeCooldown = loadInterstitialState(JSON.stringify({ hasShownFirst: true, nextEligibleAt: now + 300_000, adsShownCount: 2 }), now, true);
  assert.equal(activeCooldown.nextEligibleAt, now + 300_000);
  const elapsedInSession = loadInterstitialState(JSON.stringify({ hasShownFirst: false, nextEligibleAt: now - 1_000, adsShownCount: 0 }), now, false);
  assert.equal(shouldShowInterstitialAtTransition(elapsedInSession, now, 'videos', false), true);
});
