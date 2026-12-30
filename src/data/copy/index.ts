import { useStore } from '@/core/store';
import { care } from './care';
import { common } from './common';
import { everyday } from './everyday';
import { guide } from './guide';
import { journey } from './journey';
import { team } from './team';
import { tour } from './tour';

/** Every text is a pair: Indonesian first, English second. */
export const copy = { ...common, ...journey, ...care, ...everyday, ...team, ...tour, ...guide } as const;
export type CopyKey = keyof typeof copy;
export type Vars = Record<string, string | number>;

export function translate(lang: 'id' | 'en', key: CopyKey, vars?: Vars): string {
  let s: string = copy[key][lang === 'id' ? 0 : 1];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}
export function useT() {
  const lang = useStore((s) => s.lang);
  return (key: CopyKey, vars?: Vars) => translate(lang, key, vars);
}
export function useDate() {
  const lang = useStore((s) => s.lang);
  return (d: Date, long = false) =>
    new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', { weekday: long ? 'long' : 'short', day: 'numeric', month: long ? 'long' : 'short' }).format(d);
}
