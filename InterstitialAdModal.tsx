import { useEffect } from 'react';
import { Megaphone, X } from 'lucide-react';
import { getAdsConfig } from '../utils/adsConfig';

interface InterstitialAdModalProps {
  open: boolean;
  reason?: 'session_timer' | 'games_completed';
  gamesPlayedTotal?: number;
  onClose: () => void;
}

export function InterstitialAdModal({
  open,
  reason = 'session_timer',
  gamesPlayedTotal,
  onClose,
}: InterstitialAdModalProps) {
  const cfg = getAdsConfig();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="interstitial-ad-title"
      data-testid="interstitial-ad-modal"
      className="fixed inset-0 z-[100] flex flex-col bg-[#050814] text-slate-100"
    >
      {/* Top AdMob-compliant header with clearly visible X close button */}
      <div className="flex items-center justify-between border-b border-amber-400/25 bg-[#0a0f20] px-4 py-3 sm:px-6">
        <span className="inline-flex items-center gap-2 rounded-md border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-amber-300">
          <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
          PUBLICIDADE · VIVA+
        </span>

        <button
          type="button"
          data-testid="interstitial-close-x"
          onClick={onClose}
          aria-label="Fechar anúncio"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Full-screen centered AdMob interstitial slot */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="w-full max-w-md space-y-5 rounded-3xl border border-amber-400/40 bg-[#0f162b] p-7 shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
            <Megaphone className="h-8 w-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 id="interstitial-ad-title" className="font-display text-2xl font-extrabold text-white">
              Anúncio Interstitial · AdMob
            </h2>
            <p className="text-sm text-slate-300">
              {reason === 'games_completed' && gamesPlayedTotal
                ? `Pausa exibida após ${gamesPlayedTotal} jogos, respeitando o intervalo mínimo.`
                : 'Intervalo inteligente: 1º anúncio após 1 min de uso e depois a cada 7–10 min em mudanças de ecrã.'}
            </p>
          </div>

          <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#070b17] px-3.5 py-2.5 text-left font-mono text-[11px] text-slate-300">
            <div>
              <span className="text-slate-400">App ID: </span>
              <span className="break-all">{cfg.admobAppId}</span>
            </div>
            <div>
              <span className="text-slate-400">Interstitial: </span>
              <span className="break-all">{cfg.admobInterstitialId}</span>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            No APK Android este ecrã é substituído automaticamente pelo anúncio pago real do Google AdMob.
          </p>

          <button
            type="button"
            data-testid="interstitial-continue-btn"
            onClick={onClose}
            className="h-12 w-full rounded-xl bg-amber-400 text-sm font-extrabold text-slate-950 transition-colors hover:bg-amber-300"
          >
            Fechar e continuar no VIVA+
          </button>
        </div>
      </div>
    </div>
  );
}
