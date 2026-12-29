import { useState } from 'react';
import {
  ArrowLeft, Calendar, ExternalLink, FileSpreadsheet, FileText, Globe,
  HardDrive, Image as ImageIcon, Mail, MapPin, Newspaper, PlaySquare,
  Presentation, Search, ShoppingBag, Languages, GraduationCap, Compass,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { GOOGLE_APPS_DIRECTORY } from '../data/seedData';

interface Props {
  t: TranslationDict;
  onBack: () => void;
}

const APP_ICONS: Record<string, typeof Search> = {
  'g-search': Search,
  'g-news': Newspaper,
  'g-images': ImageIcon,
  'g-maps': MapPin,
  'g-translate': Languages,
  'g-youtube': PlaySquare,
  'g-gmail': Mail,
  'g-drive': HardDrive,
  'g-docs': FileText,
  'g-sheets': FileSpreadsheet,
  'g-slides': Presentation,
  'g-calendar': Calendar,
  'g-photos': ImageIcon,
  'g-earth': Compass,
  'g-scholar': GraduationCap,
  'g-play': ShoppingBag,
};

function safeUrl(raw: string): string {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : 'https://www.google.com/';
  } catch {
    return 'https://www.google.com/';
  }
}

export function GoogleHubScreen({ t, onBack }: Props) {
  const [query, setQuery] = useState('');
  const cleanQuery = query.trim();

  return (
    <div className="screen-enter space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]"
          >
            <ArrowLeft className="h-4 w-4" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">Ecossistema Google Todo</h1>
            <p className="text-sm text-slate-300">Pesquisa, Notícias, Imagens, Maps, Tradutor, YouTube, Drive e Play Store num só sítio.</p>
          </div>
        </div>
      </div>

      {/* Unified Google Dispatcher Bar */}
      <div className="space-y-3 rounded-2xl border border-violet-400/35 bg-[#121a36] p-5">
        <label htmlFor="google-hub-q" className="block text-xs font-bold uppercase tracking-wide text-violet-300">
          Pesquisar diretamente em qualquer app do Google
        </label>
        <div className="relative">
          <Globe className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300" />
          <input
            id="google-hub-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex: Luanda Angola, mapas, músicas, tradução, notícias de hoje..."
            className="h-12 w-full rounded-xl border border-white/15 bg-[#070b17] pl-11 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>
        {cleanQuery && (
          <div className="flex flex-wrap gap-2 pt-1">
            {GOOGLE_APPS_DIRECTORY.filter((a) => a.searchUrl).map((app) => (
              <a
                key={`quick-${app.id}`}
                href={safeUrl(app.searchUrl!(cleanQuery))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white hover:bg-violet-500"
              >
                {app.name.replace('Google ', '')} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* 16 Google Apps Directory */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4" data-testid="google-apps-grid">
        {GOOGLE_APPS_DIRECTORY.map((app) => {
          const Icon = APP_ICONS[app.id] ?? Globe;
          const href = safeUrl(cleanQuery && app.searchUrl ? app.searchUrl(cleanQuery) : app.url);
          return (
            <a
              key={app.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#0f162b] p-4 transition-colors hover:border-violet-400/50 hover:bg-[#16203d]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${app.color}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <ExternalLink className="h-4 w-4 text-slate-500 group-hover:text-violet-300" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white">{app.name}</h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  {cleanQuery && app.searchUrl ? `Pesquisar "${cleanQuery}"` : app.subtitle}
                </p>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
