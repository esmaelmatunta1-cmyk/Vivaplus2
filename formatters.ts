import type { MusicTrack, SchoolTask } from '../types';

export function formatPortugueseDate(isoDate: string): string {
  if (!isoDate || isoDate === 'Sem data') return 'Sem data definida';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function formatCurrentTimeLabel(now: Date = new Date()): string {
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function filterTracks(
  tracks: MusicTrack[],
  query: string,
  genreFilter: string
): MusicTrack[] {
  const normalized = query.trim().toLowerCase();
  return tracks.filter((track) => {
    const matchesGenre = genreFilter === 'Todos' || track.genre === genreFilter;
    if (!matchesGenre) return false;
    if (!normalized) return true;
    return (
      track.title.toLowerCase().includes(normalized) ||
      track.genre.toLowerCase().includes(normalized)
    );
  });
}

export function filterTasks(
  tasks: SchoolTask[],
  status: 'Todas' | 'Pendentes' | 'Concluídas'
): SchoolTask[] {
  if (status === 'Pendentes') return tasks.filter((t) => !t.completed);
  if (status === 'Concluídas') return tasks.filter((t) => t.completed);
  return tasks;
}

export function createSeedFromText(text: string, salt: number = 0): number {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (Math.abs(hash) % 999983) + 17;
}
