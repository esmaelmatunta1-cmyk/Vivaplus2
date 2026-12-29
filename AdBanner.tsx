import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { getAdsConfig, hasLiveWebAdSense } from '../utils/adsConfig';

interface AdBannerProps {
  hidden?: boolean;
}

export function AdBanner({ hidden = false }: AdBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const cfg = getAdsConfig();
  const webAdSenseActive = hasLiveWebAdSense(cfg);

  useEffect(() => {
    if (!webAdSenseActive || dismissed || hidden) return;
    const scriptId = 'viva-adsense-script';
    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsenseClient)}`;
      document.head.appendChild(s);
    }
    try {
      const w = window as unknown as { adsbygoogle?: Array<Record<string, unknown>> };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore blocked ad scripts gracefully
    }
  }, [webAdSenseActive, cfg.adsenseClient, dismissed, hidden]);

  if (hidden || dismissed) return null;

  return (
    <aside
      aria-label="Espaço de publicidade"
      data-testid="viva-ad-banner"
      className="fixed inset-x-0 bottom-14 z-30 border-t-2 border-amber-400/70 bg-[#0b1124]/95 backdrop-blur-md lg:bottom-0"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-1.5">
        {webAdSenseActive ? (
          <div className="flex-1 overflow-hidden text-center">
            <p className="text-[10px] font-bold tracking-wider text-amber-300">ANÚNCIO · VIVA+</p>
            <ins
              className="adsbygoogle block"
              data-ad-client={cfg.adsenseClient}
              data-ad-slot={cfg.adsenseBannerSlot}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-center">
            <Megaphone className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span className="truncate text-[11px] font-semibold text-slate-200">
              <strong className="font-extrabold text-amber-300">ANÚNCIO · VIVA+</strong>
              <span className="mx-1.5 text-slate-500">·</span>
              Espaço pronto para Google AdMob no app Android
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar faixa de anúncio"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
