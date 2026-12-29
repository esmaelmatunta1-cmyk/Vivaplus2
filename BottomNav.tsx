import { Gamepad2, Home, MessageCircle, Settings, Video } from 'lucide-react';
import type { ScreenId } from '../types';
import type { TranslationDict } from '../i18n/translations';

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  t: TranslationDict;
}

function shortSettingsLabel(label: string): string {
  const map: Record<string, string> = {
    'Configurações': 'Ajustes',
    'Einstellungen': 'Optionen',
    'Impostazioni': 'Opzioni',
    'Instellingen': 'Opties',
    'Ustawienia': 'Opcje',
    'Paramètres': 'Réglages',
  };
  return map[label] ?? label;
}

export function BottomNav({ activeScreen, onNavigate, t }: BottomNavProps) {
  const items: { id: ScreenId; label: string; icon: typeof Home }[] = [
    { id: 'inicio', label: t.navHome, icon: Home },
    { id: 'jogos', label: t.navGames, icon: Gamepad2 },
    { id: 'videos', label: t.navVideos, icon: Video },
    { id: 'conversas', label: t.navCommunity, icon: MessageCircle },
    { id: 'configuracoes', label: shortSettingsLabel(t.navSettings), icon: Settings },
  ];

  return (
    <nav aria-label="Bottom navigation" className="fixed inset-x-0 bottom-0 z-40 h-14 border-t border-white/10 bg-[#0b1124]/95 backdrop-blur-md lg:hidden">
      <div className="grid h-full grid-cols-5 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id || (item.id === 'jogos' && activeScreen === 'jogo-solo');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-full min-w-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-[70px] truncate leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
