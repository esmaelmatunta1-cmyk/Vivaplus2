import test from 'node:test';
import assert from 'node:assert/strict';
import { getLanguageOption, WORLD_LANGUAGES } from '../i18n/languages';
import { getTranslations } from '../i18n/translations';

test('World languages include required global & African languages', () => {
  const codes = new Set(WORLD_LANGUAGES.map((l) => l.code));
  for (const required of ['pt', 'en', 'fr', 'es', 'de', 'it', 'zh', 'ja', 'ko', 'ar', 'ru', 'hi', 'ln', 'kg', 'umb', 'kmb']) {
    assert.equal(codes.has(required as never), true, `Missing language: ${required}`);
  }
  assert.equal(getLanguageOption('ar').rtl, true);
});

test('Every language returns complete translations without empty values', () => {
  for (const lang of WORLD_LANGUAGES) {
    const t = getTranslations(lang.code);
    assert.ok(t.homeTitle.length > 0, `Empty homeTitle for ${lang.code}`);
    assert.ok(t.btnGames.length > 0, `Empty btnGames for ${lang.code}`);
    assert.ok(t.g_xadrez.length > 0, `Empty chess name for ${lang.code}`);
    assert.ok(t.g_damas.length > 0, `Empty checkers name for ${lang.code}`);
  }
});
