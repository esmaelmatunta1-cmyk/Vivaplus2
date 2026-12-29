import { useRef, useState } from 'react';
import { ArrowLeft, Check, ImagePlus, Lightbulb, Plus, Trash2 } from 'lucide-react';
import type { SchoolTask } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { SCHOOL_SUBJECTS, STUDY_TIPS } from '../data/seedData';
import { filterTasks, formatPortugueseDate } from '../utils/formatters';

interface Props {
  tasks: SchoolTask[];
  t: TranslationDict;
  onBack: () => void;
  onAddTask: (subject: string, title: string, dueDate: string, photoDataUrl?: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAskHelpForTask: (task: SchoolTask) => void;
}

export function SchoolScreen({ tasks, t, onBack, onAddTask, onToggleTask, onDeleteTask, onAskHelpForTask }: Props) {
  const [subject, setSubject] = useState('');
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [filter, setFilter] = useState<'Todas' | 'Pendentes' | 'Concluídas'>('Todas');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const completed = tasks.filter((x) => x.completed).length;
  const visible = filterTasks(tasks, filter);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') setPhoto(reader.result); };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !title.trim()) { setError('Preenche a matéria e o título.'); return; }
    setError('');
    onAddTask(subject.trim(), title.trim(), dueDate || 'Sem data', photo);
    setSubject(''); setTitle(''); setDueDate(''); setPhoto(undefined);
  };

  return (
    <div className="screen-enter space-y-8">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.schoolTitle}</h1>
          <p className="text-sm text-slate-300">{t.schoolSubtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-[#0f162b] py-4 text-center">
        <div><div className="text-xs text-slate-400">{t.total}</div><div className="font-mono text-2xl font-bold text-white tabular-nums">{tasks.length}</div></div>
        <div><div className="text-xs text-slate-400">{t.pending}</div><div className="font-mono text-2xl font-bold text-amber-300 tabular-nums">{tasks.length - completed}</div></div>
        <div><div className="text-xs text-slate-400">{t.completed}</div><div className="font-mono text-2xl font-bold text-emerald-300 tabular-nums">{completed}</div></div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <form onSubmit={submit} className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5 sm:p-6" noValidate>
            <h2 className="font-display text-lg font-bold text-white">{t.newTask}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tsk-sub" className="mb-1.5 block text-sm font-medium text-slate-200">{t.subjectLabel}</label>
                <input id="tsk-sub" list="subjects-dl" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
                <datalist id="subjects-dl">{SCHOOL_SUBJECTS.map((s) => <option key={s} value={s} />)}</datalist>
              </div>
              <div>
                <label htmlFor="tsk-date" className="mb-1.5 block text-sm font-medium text-slate-200">{t.dueDateLabel}</label>
                <input id="tsk-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
              </div>
            </div>
            <div>
              <label htmlFor="tsk-title" className="mb-1.5 block text-sm font-medium text-slate-200">{t.taskTitleLabel}</label>
              <input id="tsk-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none" />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-[#16203d] px-4 text-xs font-semibold text-slate-100 hover:bg-white/10">
                <ImagePlus className="h-4 w-4 text-violet-300" /> {t.attachPhoto}
              </button>
              {photo && <img src={photo} alt="Tarefa" className="h-10 w-10 rounded-lg object-cover border border-white/20" />}
            </div>

            {error && <p role="alert" className="text-sm font-medium text-rose-400">{error}</p>}
            <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500">
              <Plus className="h-4 w-4" /> {t.addTaskBtn}
            </button>
          </form>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-white">{t.tasksAndWork}</h2>
              <div className="flex gap-1 rounded-xl border border-white/10 bg-[#0f162b] p-1">
                {(['Todas', 'Pendentes', 'Concluídas'] as const).map((tab) => (
                  <button key={tab} type="button" onClick={() => setFilter(tab)} className={`h-8 rounded-lg px-3 text-xs font-medium ${filter === tab ? 'bg-violet-600 text-white' : 'text-slate-300'}`}>{tab}</button>
                ))}
              </div>
            </div>

            <ul className="space-y-3" data-testid="tasks-list">
              {visible.map((task) => (
                <li key={task.id} className="rounded-2xl border border-white/10 bg-[#0f162b] p-4">
                  <div className="flex items-start gap-3">
                    <button type="button" onClick={() => onToggleTask(task.id)} className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${task.completed ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-white/25 bg-[#070b17]'}`}>
                      {task.completed && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-400">
                        <span className="text-violet-300 font-medium">{task.subject}</span> · {formatPortugueseDate(task.dueDate)}
                      </div>
                      <h3 className={`mt-1 text-base font-semibold ${task.completed ? 'text-slate-400 line-through' : 'text-white'}`}>{task.title}</h3>
                      {task.photoDataUrl && <img src={task.photoDataUrl} alt={task.title} className="mt-2 max-h-36 rounded-xl border border-white/10 object-contain" />}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={() => onAskHelpForTask(task)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#16203d] px-3 text-xs font-semibold text-violet-200 hover:bg-violet-600 hover:text-white">
                          <Lightbulb className="h-3.5 w-3.5" /> {t.askAiHelp}
                        </button>
                        <button type="button" onClick={() => onDeleteTask(task.id)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#16203d] px-3 text-xs text-slate-300 hover:bg-rose-500/20 hover:text-rose-300">
                          <Trash2 className="h-3.5 w-3.5" /> {t.delete}
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-4">
          <h2 className="font-display text-lg font-bold text-white">{t.studyTips}</h2>
          <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0f162b]">
            {STUDY_TIPS.map((tip) => (
              <div key={tip.title} className="p-5">
                <h3 className="font-display text-sm font-bold text-violet-200">{tip.title}</h3>
                <p className="mt-1.5 text-sm text-slate-300">{tip.body}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
