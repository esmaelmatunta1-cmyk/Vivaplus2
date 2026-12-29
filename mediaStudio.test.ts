import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPhotoFilterCss,
  clampSlideshowPhotos,
  computeSlideKenBurns,
  DEFAULT_PHOTO_ADJUSTMENTS,
  formatTickerHeadline,
  MAX_SLIDESHOW_PHOTOS,
  moveArrayItem,
  pickSupportedVideoMimeType,
  sanitizeExternalUrl,
} from './mediaStudio';

test('clampSlideshowPhotos enforces 50-photo maximum cleanly', () => {
  const existing = Array.from({ length: 48 }, (_, i) => i);
  const incoming = [100, 101, 102, 103, 104];
  const res = clampSlideshowPhotos(existing, incoming, MAX_SLIDESHOW_PHOTOS);
  assert.equal(res.keptCount, 50);
  assert.equal(res.addedCount, 2);
  assert.equal(res.droppedCount, 3);
  assert.deepEqual(res.added, [100, 101]);
});

test('buildPhotoFilterCss clamps out-of-range sliders safely', () => {
  const css = buildPhotoFilterCss({
    ...DEFAULT_PHOTO_ADJUSTMENTS,
    brightness: 999,
    contrast: 10,
    saturate: 130,
    sepia: 25,
    grayscale: -10,
  });
  assert.equal(css, 'brightness(200%) contrast(40%) saturate(130%) sepia(25%) grayscale(0%)');
});

test('computeSlideKenBurns returns valid zoom, pan, and fade bounds', () => {
  const start = computeSlideKenBurns(0, 'zoom');
  const mid = computeSlideKenBurns(0.5, 'zoom');
  const pan = computeSlideKenBurns(1, 'pan');
  assert.equal(start.alpha, 0);
  assert.equal(mid.alpha, 1);
  assert.equal(mid.scale > 1, true);
  assert.equal(pan.tx > 0, true);
});

test('pickSupportedVideoMimeType returns best codec supported', () => {
  assert.equal(pickSupportedVideoMimeType((m) => m === 'video/webm;codecs=vp8'), 'video/webm;codecs=vp8');
  assert.equal(pickSupportedVideoMimeType(() => false), '');
});

test('sanitizeExternalUrl allows only http/https', () => {
  assert.equal(sanitizeExternalUrl('https://wa.me/244935333713'), 'https://wa.me/244935333713');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '#');
  assert.equal(sanitizeExternalUrl('not-a-url'), '#');
});

test('formatTickerHeadline and moveArrayItem behave predictably', () => {
  assert.equal(formatTickerHeadline('Luanda  em foco', 'TPA'), 'Luanda em foco — TPA');
  assert.deepEqual(moveArrayItem(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(moveArrayItem(['a', 'b', 'c'], -1, 1), ['a', 'b', 'c']);
});
