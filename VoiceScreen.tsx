import { useState } from 'react';
import { ArrowLeft, Square, Volume2 } from 'lucide-react';
import type { LanguageCode } from '../types';
import { WORLD_LANGUAGES } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { speakText, stopSpeaking } from '../utils/audioEngine';

interface Props {
  language: LanguageCode;
  t: TranslationDict;
  onBack: () => void;
}

const QUICK_PHRASES = [
  'Olá! Bem-vindo ao VIVA+.',
  'Bom dia! Como estás hoje?',
  'Vamos estudar matemática e ciências juntos.',
  'A música aproxima pessoas do mundo todo.',
];

export function VoiceScreen({ language, t, onBack }: Props) {
  const [text, setText] = useState(QUICK_PHRASES[0]);
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(language);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [status, setStatus] = useState('');

  const handleSpeak = () => {
    const clean = text.trim();
    if (!clean) return;
    const langOpt = WORLD_LANGUAGES.find((l) => l.code === selectedLang) ?? WORLD_LANGUAGES[0];
    const ok = speakText(clean, langOpt.speechCode, rate, pitch);
    setStatus(ok ? `A falar em ${langOpt.nativeName}.` : 'A leitura em voz alta não está disponível neste navegador.');
  };

  const handleStop = () => {
    stopSpeaking();
    setStatus('Leitura parada.');
  };

  return (
    <div className="screen-enter mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => { stopSpeaking(); onBack(); }} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnVoice}</h1>
          <p className="text-sm text-slate-300">Escreve qualquer frase e ouve a leitura em voz alta ({t.offlineLabel}).</p>
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
        <div>
          <label htmlFor="voice-text" className="mb-1.5 block text-sm font-medium text-slate-200">Texto para falar</label>
          <textarea
            id="voice-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full resize-none rounded-xl border border-white/15 bg-[#070b17] p-4 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_PHRASES.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => setText(phrase)}
              className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1.5 text-xs text-slate-200 hover:border-violet-400/50"
            >
              {phrase}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="voice-lang" className="mb-1.5 block text-xs font-medium text-slate-300">{t.languageLabel}</label>
            <select
              id="voice-lang"
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value as LanguageCode)}
              className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] pl-3 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {WORLD_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="voice-rate" className="mb-1.5 flex justify-between text-xs font-medium text-slate-300">
              <span>Velocidade</span>
              <span className="font-mono text-violet-300 tabular-nums">{rate.toFixed(1)}×</span>
            </label>
            <input id="voice-rate" type="range" min="0.6" max="1.6" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="mt-2.5 w-full accent-violet-500" />
          </div>
          <div>
            <label htmlFor="voice-pitch" className="mb-1.5 flex justify-between text-xs font-medium text-slate-300">
              <span>Tom</span>
              <span className="font-mono text-violet-300 tabular-nums">{pitch.toFixed(1)}</span>
            </label>
            <input id="voice-pitch" type="range" min="0.7" max="1.4" step="0.1" value={pitch} onChange={(e) => setPitch(Number(e.target.value))} className="mt-2.5 w-full accent-violet-500" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="button" onClick={handleSpeak} disabled={!text.trim()} className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50">
            <Volume2 className="h-4 w-4" /> Falar agora
          </button>
          <button type="button" onClick={handleStop} className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-[#16203d] px-5 text-sm font-semibold text-white hover:bg-white/10">
            <Square className="h-3.5 w-3.5 fill-current" /> Parar
          </button>
        </div>

        {status && <p className="text-xs text-slate-300">{status}</p>}
      </section>
    </div>
  );
}
