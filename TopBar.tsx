import { useState } from 'react';
import { Search, User } from 'lucide-react';
import type { ScreenId, ThemeAccent, UserAccount } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';

interface TopBarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onGlobalSearch: (query: string) => void;
  user: UserAccount;
  onOpenAccount: () => void;
  t: TranslationDict;
}

export function TopBar({ activeScreen, onNavigate, onGlobalSearch, user, onOpenAccount, t }: TopBarProps) {
  const [term, setTerm] = useState('');
  const accent: ThemeAccent = user.themeAccent ?? 'gold';
  const isGold = accent === 'gold';
  const firstName = user.isGuest ? t.signIn : user.name.trim().split(/\s+/)[0] || t.signIn;
  const links: { id: ScreenId; label: string }[] = [
    { id: 'inicio', label: t.navHome },
    { id: 'jogos', label: t.navGames },
    { id: 'videos', label: t.navVideos },
    { id: 'desporto', label: t.navSports },
    { id: 'conversas', label: t.navCommunity },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGlobalSearch(term.trim());
  };

  return (
    <header className="sticky top-0 z-40 h-14 md:h-16 border-b border-white/10 bg-[#070b17]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg py-1"
          aria-label="VIVA+"
        >
          <BrandLogo size="sm" accent={accent} />
          <span className={`font-display text-lg font-extrabold tracking-tight sm:text-xl ${isGold ? 'viva-gold-wordmark text-amber-300' : 'text-white'}`}>
            VIVA+
          </span>
        </button>

        {/* Always-available Google-style search bar */}
        <form onSubmit={handleSubmit} className="relative flex-1 max-w-xs lg:max-w-sm">
          <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${isGold ? 'text-amber-300' : 'text-violet-300'}`} aria-hidden="true" />
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t.searchGlobalPlaceholder}
            aria-label={t.searchGlobalPlaceholder}
            className="h-9 md:h-10 w-full rounded-full border border-white/15 bg-[#0f162b] pl-9 pr-3 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
          />
        </form>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
          {links.map((link) => {
            const isActive = activeScreen === link.id || (link.id === 'jogos' && activeScreen === 'jogo-solo');
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className={`absolute inset-x-0 -bottom-[19px] h-0.5 rounded-full ${isGold ? 'bg-amber-400' : 'bg-violet-500'}`} />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenAccount}
          className={`inline-flex h-9 md:h-10 items-center gap-1.5 rounded-full px-3 sm:px-4 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
            isGold ? 'bg-amber-400 text-slate-950 hover:bg-amber-300' : 'bg-violet-600 text-white hover:bg-violet-500'
          }`}
          aria-label={user.isGuest ? t.signIn : user.name}
        >
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-5 w-5 rounded-full object-cover border border-black/20" />
          ) : (
            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="hidden sm:inline max-w-[90px] truncate">{firstName}</span>
        </button>
      </div>
    </header>
  );
}
