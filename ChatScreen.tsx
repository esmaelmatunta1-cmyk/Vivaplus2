import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, ImagePlus, Loader2, RotateCcw, Send, User, Volume2, X } from 'lucide-react';
import type { ChatMessage, LanguageCode } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { getLanguageOption } from '../i18n/languages';
import { speakText } from '../utils/audioEngine';

interface Props {
  messages: ChatMessage[];
  language: LanguageCode;
  loading: boolean;
  t: TranslationDict;
  onBack: () => void;
  onSendMessage: (text: string, imageDataUrl?: string) => void;
  onClearChat: () => void;
}

const STARTERS = [
  'Quanto é (24 * 15) + 40?',
  'Explica as Leis de Newton de forma simples',
  'Traduz "Bom dia, como estás?" para Inglês e Francês',
  'Escreve uma história curta de aventura',
];

export function ChatScreen({ messages, language, loading, t, onBack, onSendMessage, onClearChat }: Props) {
  const [input, setInput] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const endRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const langOpt = getLanguageOption(language);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !photoUrl) || loading) return;
    onSendMessage(input.trim() || 'Explica esta imagem passo a passo.', photoUrl);
    setInput('');
    setPhotoUrl(undefined);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="screen-enter mx-auto flex max-w-3xl flex-col space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.chatTitle}</h1>
            <p className="text-sm text-slate-300">{t.chatSubtitle} ({langOpt.flag} {langOpt.nativeName})</p>
          </div>
        </div>
        <button type="button" onClick={onClearChat} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-medium text-slate-200 hover:bg-[#16203d]">
          <RotateCcw className="h-4 w-4" /> {t.newChat}
        </button>
      </div>

      <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f162b]">
        <div className="h-[420px] overflow-y-auto p-4 sm:p-5 space-y-4" role="log" data-testid="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-start gap-2.5 ${msg.fromAI ? 'justify-start' : 'justify-end'}`}>
              {msg.fromAI && (
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600/25 text-violet-300">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div className={`max-w-[84%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                msg.isError
                  ? 'border border-rose-400/40 bg-rose-950/40 text-rose-200'
                  : msg.fromAI
                    ? 'border border-white/10 bg-[#16203d] text-slate-100'
                    : 'bg-violet-600 text-white'
              }`}>
                {msg.imagePreview && (
                  <img src={msg.imagePreview} alt="Foto anexada" className="mb-2 max-h-40 rounded-lg object-contain" />
                )}
                <div>{msg.text}</div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                    {msg.sources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-white/15 bg-[#070b17]/70 px-2 py-0.5 text-[11px] font-medium text-blue-300 hover:underline"
                      >
                        {src.title}
                      </a>
                    ))}
                  </div>
                )}
                <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] opacity-75">
                  <span>{msg.fromAI ? 'VIVA+ IA' : 'Tu'} · {msg.date}</span>
                  {msg.fromAI && !msg.isError && (
                    <button type="button" onClick={() => speakText(msg.text, langOpt.speechCode)} aria-label="Ouvir resposta" className="hover:text-violet-300">
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {!msg.fromAI && (
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/25 text-blue-200">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-sm text-violet-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>A pensar...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-white/10 bg-[#0b1124] px-4 py-2.5">
          {STARTERS.map((s) => (
            <button key={s} type="button" disabled={loading} onClick={() => onSendMessage(s)} className="rounded-lg border border-white/10 bg-[#16203d] px-2.5 py-1.5 text-xs text-slate-200 hover:border-violet-400/50 disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>

        {photoUrl && (
          <div className="flex items-center gap-3 border-t border-white/10 bg-[#0b1124] px-4 py-2">
            <img src={photoUrl} alt="Pré-visualização" className="h-12 w-12 rounded-lg object-cover" />
            <span className="flex-1 text-xs text-slate-300">Foto anexada para análise</span>
            <button type="button" onClick={() => setPhotoUrl(undefined)} aria-label="Remover foto" className="text-slate-400 hover:text-white"><X className="h-4 w-4" /></button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/10 bg-[#0b1124] p-3.5">
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          <button type="button" onClick={() => fileRef.current?.click()} aria-label={t.attachPhoto} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#16203d] text-slate-200 hover:border-violet-400">
            <ImagePlus className="h-5 w-5" />
          </button>
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.chatPlaceholder} className="h-12 flex-1 rounded-xl border border-white/15 bg-[#070b17] px-4 text-sm text-white focus:border-violet-500 focus:outline-none" />
          <button type="submit" disabled={loading || (!input.trim() && !photoUrl)} className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50">
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{t.send}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
