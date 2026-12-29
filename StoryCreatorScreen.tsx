import { useState } from 'react';
import { ArrowLeft, BookOpen, Loader2, Trash2, Volume2 } from 'lucide-react';
import type { LanguageCode, SavedStory } from '../types';
import { getLanguageOption } from '../i18n/languages';
import type { TranslationDict } from '../i18n/translations';
import { speakText } from '../utils/audioEngine';

interface Props {
  stories: SavedStory[];
  language: LanguageCode;
  t: TranslationDict;
  onBack: () => void;
  onSaveStory: (story: Omit<SavedStory, 'id' | 'createdAt'>) => void;
  onDeleteStory: (id: string) => void;
}

const STORY_GENRES = ['Aventura', 'Ficção Científica', 'Fantasia', 'Mistério', 'Infantil', 'Inspiradora'];

export function StoryCreatorScreen({ stories, language, t, onBack, onSaveStory, onDeleteStory }: Props) {
  const [topic, setTopic] = useState('');
  const [genre, setGenre] = useState(STORY_GENRES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const langOpt = getLanguageOption(language);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTopic = topic.trim();
    if (!cleanTopic || loading) return;

    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai/story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: cleanTopic, genre, languageName: langOpt.nativeName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.message || 'Não foi possível criar a história neste momento.');
        return;
      }
      const raw: string = String(data.story || '').trim();
      const lines = raw.split(/\n+/).filter(Boolean);
      const title = lines[0]?.replace(/^#+\s*/, '').replace(/\*\*/g, '').slice(0, 80) || cleanTopic;
      const content = lines.length > 1 ? lines.slice(1).join('\n\n') : raw;
      onSaveStory({ title, genre, topic: cleanTopic, content, language });
      setTopic('');
    } catch {
      setError('Sem ligação ao servidor de histórias. As tuas histórias guardadas continuam disponíveis abaixo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-enter mx-auto max-w-3xl space-y-8">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnStory}</h1>
          <p className="text-sm text-slate-300">Cria histórias originais em {langOpt.nativeName} e ouve em voz alta.</p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="story-topic" className="mb-1.5 block text-sm font-medium text-slate-200">Tema da história</label>
            <input
              id="story-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Ex: Uma viagem às estrelas a partir de Luanda"
              className="h-12 w-full rounded-xl border border-white/15 bg-[#070b17] px-4 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="story-genre" className="mb-1.5 block text-sm font-medium text-slate-200">Género</label>
            <select
              id="story-genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="h-12 w-full rounded-xl border border-white/15 bg-[#070b17] pl-3.5 pr-9 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {STORY_GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-rose-400/35 bg-rose-950/40 p-3.5 text-sm text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !topic.trim()}
          className="inline-flex h-12 items-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />}
          {loading ? 'A escrever...' : 'Criar História'}
        </button>
      </form>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Biblioteca de histórias</h2>
        <div className="space-y-4">
          {stories.map((story) => {
            const stLang = getLanguageOption(story.language);
            return (
              <article key={story.id} className="rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-violet-300">{story.genre} · {stLang.flag} {stLang.nativeName}</div>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">{story.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakText(`${story.title}. ${story.content}`, stLang.speechCode)}
                      aria-label="Ouvir história"
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16203d] text-violet-300 hover:bg-violet-600 hover:text-white"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStory(story.id)}
                      aria-label={t.delete}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#16203d] text-slate-300 hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">{story.content}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
