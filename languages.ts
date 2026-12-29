import type { LanguageCode, LanguageOption } from '../types';

export const WORLD_LANGUAGES: LanguageOption[] = [
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', flag: '🇦🇴', speechCode: 'pt-PT' },
  { code: 'en', nativeName: 'English', englishName: 'English', flag: '🇬🇧', speechCode: 'en-US' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', flag: '🇫🇷', speechCode: 'fr-FR' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', flag: '🇪🇸', speechCode: 'es-ES' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', flag: '🇩🇪', speechCode: 'de-DE' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', flag: '🇮🇹', speechCode: 'it-IT' },
  { code: 'zh', nativeName: '中文', englishName: 'Chinese', flag: '🇨🇳', speechCode: 'zh-CN' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', flag: '🇯🇵', speechCode: 'ja-JP' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', flag: '🇰🇷', speechCode: 'ko-KR' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', flag: '🇸🇦', speechCode: 'ar-SA', rtl: true },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', flag: '🇷🇺', speechCode: 'ru-RU' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', flag: '🇮🇳', speechCode: 'hi-IN' },
  { code: 'ln', nativeName: 'Lingála', englishName: 'Lingala', flag: '🇨🇩', speechCode: 'fr-FR' },
  { code: 'kg', nativeName: 'Kikongo', englishName: 'Kikongo', flag: '🇨🇬', speechCode: 'pt-PT' },
  { code: 'umb', nativeName: 'Umbundu', englishName: 'Umbundu', flag: '🇦🇴', speechCode: 'pt-PT' },
  { code: 'kmb', nativeName: 'Kimbundu', englishName: 'Kimbundu', flag: '🇦🇴', speechCode: 'pt-PT' },
  { code: 'sw', nativeName: 'Kiswahili', englishName: 'Swahili', flag: '🇰🇪', speechCode: 'sw-KE' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', flag: '🇳🇱', speechCode: 'nl-NL' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', flag: '🇹🇷', speechCode: 'tr-TR' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', flag: '🇵🇱', speechCode: 'pl-PL' },
];

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return WORLD_LANGUAGES.find((l) => l.code === code) ?? WORLD_LANGUAGES[0];
}
