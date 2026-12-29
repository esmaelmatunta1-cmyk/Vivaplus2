import { useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Copy, Loader2, Volume2 } from 'lucide-react';
import type { LanguageCode } from '../types';
import { getLanguageOption, WORLD_LANGUAGES } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { LANGUAGE_LESSONS } from '../data/seedData';
import { speakText } from '../utils/audioEngine';

interface Props {
  language: LanguageCode;
  t: TranslationDict;
  onBack: () => void;
  onNotify: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function TranslatorScreen({ language, t, onBack, onNotify }: Props) {
  const [sourceLang, setSourceLang] = useState<'auto' | LanguageCode>('auto');
  const [targetLang, setTargetLang] = useState<LanguageCode>(language === 'en' ? 'pt' : 'en');
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSwap = () => {
    if (sourceLang === 'auto') {
      setSourceLang(targetLang);
      setTargetLang(language);
    } else {
      const prev = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prev);
    }
    if (result) {
      setText(result);
      setResult('');
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || loading) return;

    setError('');
    setLoading(true);
    try {
      const srcName = sourceLang === 'auto' ? 'auto' : getLanguageOption(sourceLang).englishName;
      const tgtName = getLanguageOption(targetLang).englishName;
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, sourceLang: srcName, targetLang: tgtName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || 'Não foi possível traduzir neste momento.');
        return;
      }
      setResult(data.translation || '');
    } catch {
      setError('Sem ligação ao servidor de tradução. Usa o guia rápido abaixo offline.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      onNotify('Tradução copiada.', 'success');
    } catch {
      onNotify('Não foi possível copiar.', 'error');
    }
  };

  const targetOpt = getLanguageOption(targetLang);

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-7">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnTranslator}</h1>
          <p className="text-sm text-slate-300">Traduz para 20 línguas do mundo e consulta frases úteis offline.</p>
        </div>
      </div>

      <form onSubmit={handleTranslate} className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2.5">
          <div>
            <label htmlFor="tr-src" className="mb-1.5 block text-xs font-medium text-slate-300">De</label>
            <select
              id="tr-src"
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value as 'auto' | LanguageCode)}
              className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] pl-3 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="auto">Detetar língua</option>
              {WORLD_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Trocar línguas"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-[#16203d] text-violet-200 hover:bg-white/10"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <div>
            <label htmlFor="tr-tgt" className="mb-1.5 block text-xs font-medium text-slate-300">Para</label>
            <select
              id="tr-tgt"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value as LanguageCode)}
              className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] pl-3 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {WORLD_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="tr-input" className="sr-only">Texto para traduzir</label>
          <textarea
            id="tr-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escreve ou cola o texto que queres traduzir..."
            className="w-full resize-none rounded-xl border border-white/15 bg-[#070b17] p-4 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-rose-400/35 bg-rose-950/40 p-3.5 text-sm text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? 'A traduzir...' : 'Traduzir'}
        </button>

        {result && (
          <div className="space-y-3 rounded-xl border border-violet-400/30 bg-[#16203d] p-4" data-testid="translation-result">
            <div className="text-xs font-medium text-violet-300">{targetOpt.flag} {targetOpt.nativeName}</div>
            <p className="whitespace-pre-line text-base text-white">{result}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => speakText(result, targetOpt.speechCode)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0f162b] px-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Volume2 className="h-3.5 w-3.5 text-violet-300" /> Ouvir
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0f162b] px-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Copy className="h-3.5 w-3.5 text-blue-300" /> Copiar
              </button>
            </div>
          </div>
        )}
      </form>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-white">Guia rápido ({t.offlineLabel})</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {LANGUAGE_LESSONS.map((card) => {
            const trKey = targetLang as keyof typeof card.translations;
            const phrase = card.translations[trKey] || card.translations.en || card.concept;
            return (
              <div key={card.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0f162b] px-4 py-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-400">{card.concept}</div>
                  <div className="truncate font-semibold text-white">{phrase}</div>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(phrase, targetOpt.speechCode)}
                  aria-label={`Ouvir ${phrase}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#16203d] text-violet-300 hover:bg-violet-600 hover:text-white"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
