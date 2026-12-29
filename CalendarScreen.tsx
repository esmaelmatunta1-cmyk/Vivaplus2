import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import type { CalendarReminder } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatPortugueseDate } from '../utils/formatters';

interface Props {
  reminders: CalendarReminder[];
  t: TranslationDict;
  onBack: () => void;
  onAddReminder: (title: string, date: string, time: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function CalendarScreen({ reminders, t, onBack, onAddReminder, onToggleReminder, onDeleteReminder }: Props) {
  const today = useMemo(() => new Date(), []);
  const todayIso = today.toISOString().slice(0, 10);
  const year = today.getFullYear();
  const month = today.getMonth();

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayIso);
  const [time, setTime] = useState('09:00');

  const monthLabel = today.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });
  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= totalDays; d++) cells.push(d);
    return cells;
  }, [year, month]);

  const reminderDates = useMemo(() => new Set(reminders.map((r) => r.date)), [reminders]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddReminder(title.trim(), date || todayIso, time || '09:00');
    setTitle('');
  };

  return (
    <div className="screen-enter mx-auto max-w-4xl space-y-7">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnCalendar}</h1>
          <p className="text-sm text-slate-300">Organiza lembretes e datas importantes ({t.offlineLabel}).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-[#0f162b] p-5">
          <h2 className="mb-4 font-display text-lg font-bold capitalize text-white">{monthLabel}</h2>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
            {WEEKDAYS.map((w, i) => <div key={i} className="py-1">{w}</div>)}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {days.map((d, i) => {
              if (!d) return <div key={`e-${i}`} />;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
              const isToday = iso === todayIso;
              const hasRem = reminderDates.has(iso);
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setDate(iso)}
                  className={`relative flex h-10 flex-col items-center justify-center rounded-xl font-mono text-sm tabular-nums transition-colors ${
                    date === iso
                      ? 'bg-violet-600 font-bold text-white'
                      : isToday
                        ? 'border border-blue-400 bg-blue-600/20 font-bold text-white'
                        : 'bg-[#070b17] text-slate-200 hover:bg-[#16203d]'
                  }`}
                >
                  {d}
                  {hasRem && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-amber-300" />}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-5">
          <form onSubmit={submit} className="space-y-3 rounded-2xl border border-white/10 bg-[#0f162b] p-5">
            <h2 className="font-display text-lg font-bold text-white">Novo lembrete</h2>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Estudar para o teste"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#070b17] px-3.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-11 rounded-xl border border-white/15 bg-[#070b17] px-3 text-sm text-white focus:border-violet-500 focus:outline-none" />
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-11 rounded-xl border border-white/15 bg-[#070b17] px-3 text-sm text-white focus:border-violet-500 focus:outline-none" />
            </div>
            <button type="submit" disabled={!title.trim()} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50">
              <Plus className="h-4 w-4" /> Adicionar Lembrete
            </button>
          </form>

          <ul className="space-y-2.5" data-testid="reminders-list">
            {reminders.map((rem) => (
              <li key={rem.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0f162b] p-3.5">
                <button
                  type="button"
                  onClick={() => onToggleReminder(rem.id)}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${rem.done ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-white/25 bg-[#070b17]'}`}
                >
                  {rem.done && <Check className="h-4 w-4" />}
                </button>
                <div className="min-w-0 flex-1">
                  <div className={`truncate text-sm font-semibold ${rem.done ? 'text-slate-400 line-through' : 'text-white'}`}>{rem.title}</div>
                  <div className="text-xs text-slate-400 tabular-nums">{formatPortugueseDate(rem.date)} · {rem.time}</div>
                </div>
                <button type="button" onClick={() => onDeleteReminder(rem.id)} aria-label={t.delete} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203d] text-slate-300 hover:bg-rose-500/20 hover:text-rose-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
