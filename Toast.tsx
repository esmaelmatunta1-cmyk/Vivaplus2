import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { ToastMessage } from '../types';

export function Toast({ toast }: { toast: ToastMessage | null }) {
  if (!toast) return null;
  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info;
  const color = toast.tone === 'success' ? 'text-emerald-400' : toast.tone === 'error' ? 'text-rose-400' : 'text-violet-400';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-xl border border-white/15 bg-[#16203d] px-4 py-3 text-sm font-medium text-white shadow-xl md:bottom-6 md:left-auto md:right-6 md:translate-x-0"
    >
      <Icon className={`h-4 w-4 shrink-0 ${color}`} aria-hidden="true" />
      <span className="whitespace-nowrap">{toast.text}</span>
    </div>
  );
}
