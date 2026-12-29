import { Play } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Logo } from '@/brand/Logo';
import { useStore } from '@/core/store';
import type { Role } from '@/core/types';
import { useT, type CopyKey } from '@/data/copy';
import { LangSwitch } from '@/features/booking/Everyday';
import { Avatar } from '@/ui/art';
import { Enter } from '@/ui/kit';
import { roleHome, roleName } from './Panel';

const list: [Role, CopyKey, Parameters<typeof Avatar>[0]][] = [
  ['maya', 'ro.visitor', { tone: 'blue' }], ['rina', 'ro.patient', { tone: 'green', hair: 'veil' }], ['siti', 'ro.patient', { tone: 'blue', hair: 'veil' }],
  ['nadia', 'ro.family', { tone: 'green' }], ['ayu', 'ro.navigator', { tone: 'green' }], ['doctor', 'ro.doctors', { tone: 'blue', hair: 'short' }],
];

export function RolePicker() {
  const t = useT();
  const nav = useNavigate();
  const enter = useStore((s) => s.enter);
  useEffect(() => { document.title = 'MyCare, konsep prototipe'; }, []);
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-6 md:px-8 md:py-[clamp(1.5rem,7vh,5rem)]">
      <div className="mb-8 flex items-center justify-between gap-4 md:mb-12"><Logo /><LangSwitch /></div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div><h1 tabIndex={-1} className="text-[2rem] leading-[1.15] font-bold text-brand-blue md:text-[2.75rem]">{t('promise')}</h1><p className="mt-4 text-lg">{t('ro.lead')}</p>
          <button type="button" onClick={() => nav('/demo/1')} className="mt-7 flex min-h-16 w-full items-center gap-4 rounded-2xl bg-button-green px-5 py-3 text-left text-white transition-colors hover:bg-green-text sm:w-auto sm:pr-8"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-green-text"><Play aria-hidden className="ml-0.5 size-5 fill-current" /></span><span><span className="block text-lg font-bold">{t('ro.demo')}</span><span>{t('ro.demoB')}</span></span></button></div>
        <section aria-labelledby="roles"><h2 id="roles" className="mb-4 text-xl font-bold">{t('ro.title')}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">{list.map(([r, kind, av], i) => <li key={r}><Enter i={i} className="h-full"><button type="button" data-testid={`role-${r}`} onClick={() => { enter(r); nav(roleHome[r]); }} className="flex h-full w-full items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-card hairline transition-transform duration-200 hover:-translate-y-0.5"><Avatar {...av} size={60} /><span><span className="block text-lg leading-tight font-bold">{roleName[r]} <span className="text-base font-medium text-brand-blue">{t(kind)}</span></span><span className="mt-0.5 block text-[0.9375rem] leading-snug text-soft">{t(`ro.${r}` as CopyKey)}</span></span></button></Enter></li>)}</ul>
          <p className="mt-4 text-soft">{t('ro.noLogin')}</p></section>
      </div>
    </main>
  );
}
