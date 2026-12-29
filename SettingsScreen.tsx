import { useRef } from 'react';
import {
  ArrowLeft, Bell, BellOff, Check, Download, Info, Moon, Palette, Sun, Upload, Volume2, VolumeX, X,
} from 'lucide-react';
import type { LanguageCode, ThemeAccent, ThemeMode, UserAccount } from '../types';
import { WORLD_LANGUAGES } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';

interface SettingsScreenProps {
  language: LanguageCode;
  user: UserAccount;
  t: TranslationDict;
  onBack: () => void;
  onChangeLanguage: (code: LanguageCode) => void;
  onUpdatePrefs: (patch: Partial<Pick<UserAccount, 'soundEnabled' | 'notificationsEnabled' | 'themeAccent' | 'themeMode' | 'avatarUrl'>>) => void;
  onSaveToast: () => void;
  onOpenAccount: () => void;
  onOpenAbout: () => void;
}

function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_err'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('img_err'));
      img.onload = () => {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

export function SettingsScreen({
  language,
  user,
  t,
  onBack,
  onChangeLanguage,
  onUpdatePrefs,
  onSaveToast,
  onOpenAccount,
  onOpenAbout,
}: SettingsScreenProps) {
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const accent: ThemeAccent = user.themeAccent ?? 'gold';
  const mode: ThemeMode = user.themeMode ?? 'dark';
  const soundOn = user.soundEnabled !== false;
  const notifOn = user.notificationsEnabled !== false;
  const isGold = accent === 'gold';

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const avatarUrl = await compressAvatar(file);
      onUpdatePrefs({ avatarUrl });
    } catch {
      // Ignore unreadable file gracefully
    }
  };

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.settingsTitle}</h1>
          <p className="text-sm text-slate-300">{t.settingsSubtitle}</p>
        </div>
      </div>

      {/* Meu Perfil (Nome & Foto) */}
      <section className="rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 font-black text-2xl ${
              isGold ? 'border-amber-400 bg-amber-400/20 text-amber-300' : 'border-violet-400 bg-violet-600/25 text-violet-200'
            }`}>
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                (user.isGuest ? 'V' : user.name.trim()[0]?.toUpperCase() || 'V')
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">{user.isGuest ? t.guest : user.name}</h2>
              <p className="text-xs text-slate-400">{user.emailOrPhone || 'Perfil local guardado no teu dispositivo'}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input ref={avatarInputRef} type="file" accept="image/*" onChange={(e) => void handleAvatarChange(e)} className="hidden" />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#16203d] px-3 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Upload className="h-3.5 w-3.5" /> Foto de perfil
            </button>
            {user.avatarUrl && (
              <button
                type="button"
                onClick={() => onUpdatePrefs({ avatarUrl: '' })}
                aria-label="Remover foto"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={onOpenAccount} className="h-9 rounded-xl border border-white/15 bg-[#16203d] px-3.5 text-xs font-semibold text-white hover:bg-white/10">
              {t.editAccount}
            </button>
          </div>
        </div>
      </section>

      {/* Aparência & Preferências */}
      <section className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
        {/* Estilo Dourado vs Roxo */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <Palette className={`h-5 w-5 ${isGold ? 'text-amber-300' : 'text-violet-300'}`} />
            <div>
              <div className="text-sm font-semibold text-white">Estilo Visual</div>
              <div className="text-xs text-slate-400">Escolhe entre VIVA+ Dourado ou Roxo & Azul.</div>
            </div>
          </div>
          <div className="flex rounded-xl border border-white/10 bg-[#070b17] p-1">
            <button
              type="button"
              data-testid="accent-gold-btn"
              onClick={() => onUpdatePrefs({ themeAccent: 'gold' })}
              className={`h-8 rounded-lg px-3 text-xs font-bold ${isGold ? 'bg-amber-400 text-slate-950' : 'text-slate-300'}`}
            >
              Dourado
            </button>
            <button
              type="button"
              data-testid="accent-violet-btn"
              onClick={() => onUpdatePrefs({ themeAccent: 'violet' })}
              className={`h-8 rounded-lg px-3 text-xs font-bold ${!isGold ? 'bg-violet-600 text-white' : 'text-slate-300'}`}
            >
              Roxo
            </button>
          </div>
        </div>

        {/* Modo Escuro / Claro */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            {mode === 'dark' ? <Moon className="h-5 w-5 text-sky-300" /> : <Sun className="h-5 w-5 text-amber-400" />}
            <div>
              <div className="text-sm font-semibold text-white">Modo de Ecrã</div>
              <div className="text-xs text-slate-400">Alterna entre Modo Escuro e Modo Claro.</div>
            </div>
          </div>
          <div className="flex rounded-xl border border-white/10 bg-[#070b17] p-1">
            <button
              type="button"
              data-testid="mode-dark-btn"
              onClick={() => onUpdatePrefs({ themeMode: 'dark' })}
              className={`h-8 rounded-lg px-3 text-xs font-bold ${mode === 'dark' ? (isGold ? 'bg-amber-400 text-slate-950' : 'bg-violet-600 text-white') : 'text-slate-300'}`}
            >
              Escuro
            </button>
            <button
              type="button"
              data-testid="mode-light-btn"
              onClick={() => onUpdatePrefs({ themeMode: 'light' })}
              className={`h-8 rounded-lg px-3 text-xs font-bold ${mode === 'light' ? (isGold ? 'bg-amber-400 text-slate-950' : 'bg-violet-600 text-white') : 'text-slate-300'}`}
            >
              Claro
            </button>
          </div>
        </div>

        {/* Notificações */}
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            {notifOn ? <Bell className="h-5 w-5 text-emerald-400" /> : <BellOff className="h-5 w-5 text-slate-400" />}
            <div>
              <div className="text-sm font-semibold text-white">Notificações</div>
              <div className="text-xs text-slate-400">Alertas de notícias, lembretes e novidades.</div>
            </div>
          </div>
          <button
            type="button"
            aria-pressed={notifOn}
            onClick={() => onUpdatePrefs({ notificationsEnabled: !notifOn })}
            className={`h-9 rounded-xl px-4 text-xs font-bold ${notifOn ? 'bg-emerald-600 text-white' : 'bg-[#16203d] text-slate-300'}`}
          >
            {notifOn ? 'Ligadas' : 'Desligadas'}
          </button>
        </div>

        {/* Som */}
        <div className="flex items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            {soundOn ? <Volume2 className="h-5 w-5 text-emerald-400" /> : <VolumeX className="h-5 w-5 text-slate-400" />}
            <div>
              <div className="text-sm font-semibold text-white">Som dos Jogos e App</div>
              <div className="text-xs text-slate-400">Efeitos sonoros e música durante os jogos.</div>
            </div>
          </div>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => onUpdatePrefs({ soundEnabled: !soundOn })}
            className={`h-9 rounded-xl px-4 text-xs font-bold ${soundOn ? 'bg-emerald-600 text-white' : 'bg-[#16203d] text-slate-300'}`}
          >
            {soundOn ? 'Ligado' : 'Desligado'}
          </button>
        </div>
      </section>

      {/* Idioma */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-white">{t.languageLabel}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{t.languageSavedNote}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {WORLD_LANGUAGES.map((lang) => {
            const active = lang.code === language;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                aria-pressed={active}
                className={`flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                  active
                    ? isGold
                      ? 'border-amber-400 bg-amber-400/20 text-white'
                      : 'border-violet-400 bg-violet-600/25 text-white'
                    : 'border-white/10 bg-[#070b17] text-slate-200 hover:border-amber-400/50 hover:bg-[#16203d]'
                }`}
              >
                <span className="text-xl shrink-0" aria-hidden="true">{lang.flag}</span>
                <span className="min-w-0 flex-1 truncate text-xs font-semibold">{lang.nativeName}</span>
                {active && <Check className={`h-4 w-4 shrink-0 ${isGold ? 'text-amber-300' : 'text-violet-300'}`} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Save button & About link */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={onSaveToast}
          className={`h-12 w-full rounded-xl text-sm font-bold ${
            isGold ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-violet-600 text-white hover:bg-violet-500'
          }`}
        >
          Guardar Configurações
        </button>

        <a
          href="/api/download/project-zip"
          download="VIVA-Plus-com.esmaelmatunta.vivaplus.app.zip"
          data-testid="download-project-zip-btn"
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-[#0f162b] px-5 py-4 text-left transition-colors hover:border-emerald-400/60 hover:bg-[#16203d]"
        >
          <div className="min-w-0">
            <div className="text-sm font-bold text-white">Baixar Projeto Completo (.ZIP)</div>
            <div className="mt-0.5 text-xs text-slate-400">
              Inclui código, Android (<span className="font-mono">com.esmaelmatunta.vivaplus.app</span>) e workflow GitHub Actions para gerar APK.
            </div>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Download className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>

        <button
          type="button"
          onClick={onOpenAbout}
          className={`flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#0f162b] px-5 py-4 text-sm font-semibold hover:bg-white/5 ${
            isGold ? 'text-amber-300' : 'text-violet-300'
          }`}
        >
          <span>Sobre o VIVA+ & Contactar Criador</span>
          <Info className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
