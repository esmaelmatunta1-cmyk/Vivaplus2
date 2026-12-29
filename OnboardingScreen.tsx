import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { LanguageCode } from '../types';
import { WORLD_LANGUAGES } from '../i18n/languages';
import { getTranslations } from '../i18n/translations';
import { BrandLogo } from '../components/BrandLogo';

interface OnboardingScreenProps {
  language: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
  onCompleteAccount: (name: string, emailOrPhone: string, password: string) => void;
  onEnterGuest: () => void;
}

export function OnboardingScreen({
  language,
  onSelectLanguage,
  onCompleteAccount,
  onEnterGuest,
}: OnboardingScreenProps) {
  const [step, setStep] = useState<'language' | 'register'>('language');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [googleNotice, setGoogleNotice] = useState(false);

  const t = getTranslations(language);

  const pickLanguage = (code: LanguageCode) => {
    onSelectLanguage(code);
    setStep('register');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(`${t.fullName}: campo obrigatório.`);
      return;
    }
    if (!contact.trim()) {
      setError(`${t.emailOrPhone}: campo obrigatório.`);
      return;
    }
    onCompleteAccount(name.trim(), contact.trim(), password);
  };

  if (step === 'language') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-3xl space-y-8 text-center">
          <div className="flex flex-col items-center gap-3">
            <BrandLogo size="lg" />
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Bem-vindo ao VIVA+ / Welcome to VIVA+
            </h1>
            <p className="text-base text-slate-300">
              Escolhe a tua língua / Choose your language
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
            role="list"
            aria-label="Línguas / Languages"
          >
            {WORLD_LANGUAGES.map((lang) => {
              const selected = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => pickLanguage(lang.code)}
                  className={`flex min-h-[60px] items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors active:scale-[0.98] ${
                    selected
                      ? 'border-violet-400 bg-violet-600/25 text-white'
                      : 'border-white/10 bg-[#0f162b] text-slate-100 hover:border-violet-400/50 hover:bg-[#16203d]'
                  }`}
                >
                  <span className="text-2xl shrink-0" aria-hidden="true">{lang.flag}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-sm">{lang.nativeName}</div>
                    <div className="truncate text-[11px] text-slate-400">{lang.englishName}</div>
                  </div>
                  {selected && <Check className="h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setStep('register')}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-8 text-sm font-semibold text-white hover:bg-violet-500"
          >
            {t.onboardingSkip}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-white/15 bg-[#0f162b] p-6 sm:p-8">
        <div className="flex flex-col items-center text-center gap-2">
          <BrandLogo size="md" />
          <h1 className="font-display text-2xl font-extrabold text-white">{t.registerTitle}</h1>
          <p className="text-sm text-slate-300">{t.registerSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="onb-name" className="mb-1.5 block text-sm font-medium text-slate-200">{t.fullName}</label>
            <input id="onb-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="onb-contact" className="mb-1.5 block text-sm font-medium text-slate-200">{t.emailOrPhone}</label>
            <input id="onb-contact" type="text" value={contact} onChange={(e) => { setContact(e.target.value); setError(''); }} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="onb-pass" className="mb-1.5 block text-sm font-medium text-slate-200">{t.password}</label>
            <input id="onb-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>

          {error && <p role="alert" className="text-sm font-medium text-rose-400">{error}</p>}
          {googleNotice && <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">{t.googleNotice}</p>}

          <div className="space-y-2.5 pt-1">
            <button type="submit" className="h-12 w-full rounded-xl bg-violet-600 text-sm font-semibold text-white hover:bg-violet-500">
              {t.createAccountBtn}
            </button>
            <button type="button" onClick={() => setGoogleNotice(true)} className="h-11 w-full rounded-xl border border-white/15 bg-[#16203d] text-sm font-semibold text-white hover:bg-white/10">
              {t.continueGoogle}
            </button>
            <button type="button" onClick={onEnterGuest} className="h-11 w-full rounded-xl border border-white/10 bg-[#0b1124] text-sm font-medium text-slate-200 hover:bg-white/10">
              {t.continueGuest}
            </button>
          </div>
        </form>

        <div className="text-center">
          <button type="button" onClick={() => setStep('language')} className="text-xs font-medium text-violet-300 hover:underline">
            {t.languageLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
