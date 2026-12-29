import { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Heart, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { LanguageCode, UserAccount } from '../types';
import { getLanguageOption } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { BrandLogo } from '../components/BrandLogo';

interface AboutScreenProps {
  user: UserAccount;
  language: LanguageCode;
  t: TranslationDict;
  onBack: () => void;
  onOpenAccount: () => void;
}

export function AboutScreen({ user, language, t, onBack, onOpenAccount }: AboutScreenProps) {
  const [openSec, setOpenSec] = useState<'privacy' | 'terms' | null>(null);
  const lang = getLanguageOption(language);

  return (
    <div className="screen-enter mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.aboutTitle}</h1>
      </div>

      <section className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#0f162b] px-6 py-8 text-center">
        <BrandLogo size="lg" />
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white">VIVA+</h2>
        <p className="mt-1 text-sm font-medium text-violet-300">Tudo num só lugar — Feito em Angola para o mundo</p>
        <div className="mt-5 w-full max-w-md rounded-xl border border-violet-400/35 bg-[#16203d] px-5 py-3.5 text-base font-bold text-violet-200">
          Criado por Ismael M Manuel Sebastião
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-rose-400/25 bg-gradient-to-br from-[#131a34] to-[#1d1230] p-6" data-testid="creator-story">
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-rose-400 fill-rose-400/25" aria-hidden="true" />
          <h2 className="font-display text-xl font-extrabold text-white">Sobre o Criador do VIVA+</h2>
        </div>

        <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-200">
          <p className="font-semibold text-white">Olá, eu sou o criador do VIVA+.</p>
          <p>
            Eu vivo em Angola, em Luanda. Criei o VIVA+ porque sei como é querer jogar, criar, ouvir música e estar
            informado, mas não ter um aplicativo que tem tudo num só lugar e que funciona mesmo sem muito dinheiro.
          </p>
          <p>
            Eu criei o VIVA+ para ajudar as pessoas. Para um jovem em Angola poder jogar, criar imagens, fazer vídeos
            com as fotos da família e ver as notícias do mundo, tudo de graça, tudo dentro de um só aplicativo.
          </p>
          <p>
            Com o VIVA+, quero também poder ajudar pessoas necessitadas, ajudar quem precisa de apoio, e construir um
            futuro melhor para a minha família e para o meu país.
          </p>
          <p className="font-bold text-violet-200">
            O VIVA+ é mais que um aplicativo. É um sonho de Angola para o mundo.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0b1124] px-4 py-3 text-sm">
            <Phone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <div>
              <div className="text-[11px] text-slate-400">Contactar o criador</div>
              <a href="tel:+244935333713" className="font-bold text-white hover:text-emerald-300">+244 935 333 713</a>
            </div>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0b1124] px-4 py-3 text-sm">
            <MapPin className="h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
            <div>
              <div className="text-[11px] text-slate-400">Local</div>
              <div className="font-bold text-white">Luanda, Angola</div>
            </div>
          </div>
        </div>

        <a
          href="https://wa.me/244935333713"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> Falar no WhatsApp
        </a>
      </section>

      <section className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
        <div className="flex items-center justify-between px-5 py-4 text-sm">
          <span className="text-slate-300">{t.languageLabel}</span>
          <strong className="font-semibold text-white">{lang.flag} {lang.nativeName}</strong>
        </div>
        <div className="flex items-center justify-between px-5 py-4 text-sm">
          <span className="text-slate-300">{t.btnGames}</span>
          <span className="font-medium text-emerald-400">{t.offlineLabel}</span>
        </div>
        <div className="flex items-center justify-between px-5 py-4 text-sm">
          <span className="text-slate-300">{user.isGuest ? t.guest : user.name}</span>
          <button type="button" onClick={onOpenAccount} className="h-9 rounded-lg border border-white/15 bg-[#16203d] px-3.5 text-xs font-semibold text-white hover:bg-white/10">
            {t.editAccount}
          </button>
        </div>
        <div>
          <button type="button" onClick={() => setOpenSec((s) => (s === 'privacy' ? null : 'privacy'))} className="flex w-full items-center justify-between px-5 py-4 text-sm font-medium text-white hover:bg-white/5">
            <span>{t.privacy}</span>
            {openSec === 'privacy' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {openSec === 'privacy' && (
            <div className="border-t border-white/10 bg-[#0b1124] px-5 py-4 text-sm text-slate-300">
              Os teus dados pessoais, língua escolhida, pontuações, tarefas, fotos, imagens e músicas ficam guardados localmente no teu dispositivo.
            </div>
          )}
        </div>
        <div>
          <button type="button" onClick={() => setOpenSec((s) => (s === 'terms' ? null : 'terms'))} className="flex w-full items-center justify-between px-5 py-4 text-sm font-medium text-white hover:bg-white/5">
            <span>{t.terms}</span>
            {openSec === 'terms' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {openSec === 'terms' && (
            <div className="border-t border-white/10 bg-[#0b1124] px-5 py-4 text-sm text-slate-300">
              Aplicativo de uso livre para estudo, criatividade e entretenimento em todo o mundo.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
