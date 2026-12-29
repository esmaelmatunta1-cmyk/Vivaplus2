import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { UserAccount } from '../types';
import type { TranslationDict } from '../i18n/translations';

interface AccountModalProps {
  open: boolean;
  user: UserAccount;
  t: TranslationDict;
  onClose: () => void;
  onSaveAccount: (name: string, emailOrPhone: string, password: string) => void;
  onEnterGuest: () => void;
  onOpenAbout: () => void;
}

export function AccountModal({
  open, user, t, onClose, onSaveAccount, onEnterGuest, onOpenAbout,
}: AccountModalProps) {
  const [name, setName] = useState(user.isGuest ? '' : user.name);
  const [contact, setContact] = useState(user.emailOrPhone);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [googleInfo, setGoogleInfo] = useState(false);

  useEffect(() => {
    if (open) {
      setName(user.isGuest ? '' : user.name);
      setContact(user.emailOrPhone);
      setPassword('');
      setError('');
      setGoogleInfo(false);
    }
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError(t.fullName + '!'); return; }
    if (!contact.trim()) { setError(t.emailOrPhone + '!'); return; }
    onSaveAccount(name.trim(), contact.trim(), password);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="acc-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0f162b] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="acc-title" className="font-display text-xl font-bold text-white">{t.registerTitle}</h2>
          <button type="button" onClick={onClose} aria-label={t.close} className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-300">{t.registerSubtitle}</p>

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div>
            <label htmlFor="m-name" className="mb-1 block text-sm font-medium text-slate-200">{t.fullName}</label>
            <input id="m-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="m-contact" className="mb-1 block text-sm font-medium text-slate-200">{t.emailOrPhone}</label>
            <input id="m-contact" type="text" value={contact} onChange={(e) => setContact(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>
          <div>
            <label htmlFor="m-pass" className="mb-1 block text-sm font-medium text-slate-200">{t.password}</label>
            <input id="m-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
          </div>

          {error && <p role="alert" className="text-sm font-medium text-rose-400">{error}</p>}
          {googleInfo && <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">{t.googleNotice}</p>}

          <div className="space-y-2 pt-1">
            <button type="submit" className="h-11 w-full rounded-xl bg-violet-600 text-sm font-semibold text-white hover:bg-violet-500">
              {t.createAccountBtn}
            </button>
            <button type="button" onClick={() => setGoogleInfo(true)} className="h-11 w-full rounded-xl border border-white/15 bg-[#16203d] text-sm font-semibold text-white hover:bg-white/10">
              {t.continueGoogle}
            </button>
            <button type="button" onClick={() => { onEnterGuest(); onClose(); }} className="h-11 w-full rounded-xl border border-white/10 bg-[#0b1124] text-sm font-medium text-slate-200 hover:bg-white/10">
              {t.continueGuest}
            </button>
          </div>
        </form>

        <div className="mt-4 border-t border-white/10 pt-3 text-center">
          <button type="button" onClick={() => { onClose(); onOpenAbout(); }} className="text-sm font-medium text-violet-300 hover:underline">
            {t.aboutTitle}
          </button>
        </div>
      </div>
    </div>
  );
}
