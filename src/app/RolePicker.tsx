import { ArrowDown, Play } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Logo } from '@/brand/Logo';
import { useStore } from '@/core/store';
import type { Role } from '@/core/types';
import { useT, type CopyKey } from '@/data/copy';
import { LangSwitch } from '@/features/booking/Everyday';
import { Guide } from '@/features/guide/Guide';
import { sceneOf } from '@/features/demo/steps';
import { Avatar, Swoosh } from '@/ui/art';
import { Enter } from '@/ui/kit';
import { chapterKey } from '@/ui/labels';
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
    <main className="relative min-h-full overflow-hidden bg-white">
      <Swoosh className="pointer-events-none absolute right-0 bottom-0 w-40 md:w-64" />
      <div className="relative mx-auto w-full max-w-6xl px-5 py-6 md:px-8 md:py-8">
        <div className="mb-8 flex items-center justify-between gap-4 md:mb-12"><Logo /><div className="flex items-center gap-4"><LangSwitch /><Logo name="mycare" className="!size-11" /></div></div>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div><h1 tabIndex={-1} className="font-display text-[2.25rem] leading-[1.2] text-brand-blue md:text-[3rem]">{t('ro.head1')} <span className="text-brand-green">{t('ro.head2')}</span> {t('ro.head3')}</h1><p className="mt-4 text-lg font-semibold">{t('promise')}</p><p className="mt-1 text-lg text-soft">{t('ro.lead')}</p>
            <button type="button" onClick={() => nav('/demo/1')} className="mt-7 flex min-h-16 w-full items-center gap-4 rounded-xl bg-button-green px-5 py-3 text-left text-white transition-colors hover:bg-green-text sm:w-auto sm:pr-8"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-green-text"><Play aria-hidden className="ml-0.5 size-5 fill-current" /></span><span><span className="block text-lg font-bold">{t('ro.demo')}</span><span>{t('ro.demoB')}</span></span></button>
            <button type="button" onClick={() => document.getElementById('video')?.closest('section')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} className="mt-2 flex min-h-12 items-center gap-2 rounded-lg px-1 font-semibold text-brand-blue hover:underline"><ArrowDown aria-hidden className="size-5" />{t('g.more')}</button></div>
          <section aria-labelledby="roles"><h2 id="roles" className="mb-4 text-xl font-bold">{t('ro.title')}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">{list.map(([r, kind, av], i) => <li key={r}><Enter i={i} className="h-full"><button type="button" data-testid={`role-${r}`} onClick={() => { enter(r); nav(roleHome[r]); }} className="flex h-full w-full items-center gap-4 rounded-xl bg-white p-3.5 text-left shadow-card transition-colors hairline hover:border-brand-blue"><Avatar {...av} size={52} /><span><span className="block text-lg leading-tight font-bold">{roleName[r]} <span className="text-base font-medium text-brand-blue">{t(kind)}</span></span><span className="mt-0.5 block text-[0.9375rem] leading-snug text-soft">{t(`ro.${r}` as CopyKey)}</span></span></button></Enter></li>)}</ul>
            <p className="mt-4 text-soft">{t('ro.noLogin')}</p></section>
        </div>
      </div>
      <div className="relative pt-6"><Guide /></div>
      <div className="relative mx-auto w-full max-w-6xl px-5 md:px-8">
        <section aria-labelledby="story" className="border-t border-line pt-12 pb-28 md:pb-40"><h2 id="story" className="font-display text-[1.75rem] leading-tight text-brand-blue md:text-4xl">{t('ro.story')}</h2><p className="mt-2 mb-7 text-lg text-soft">{t('ro.storyB')}</p>
          <ol className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-6">{([1, 2, 3, 4, 5, 6] as const).map((c) => <li key={c}><Link to={`/demo/${sceneOf(c)}`} className="group flex h-full gap-3 rounded-lg py-2 lg:flex-col"><span className="flex shrink-0 items-center lg:w-full"><span className={`grid size-10 shrink-0 place-items-center rounded-full font-bold text-white ${c === 6 ? 'bg-button-green' : 'bg-brand-blue'}`}>{c}</span>{c < 6 && <span aria-hidden className="ml-3 hidden h-0.5 flex-1 bg-[#cfe0ed] lg:block" />}</span><span><span className="block font-bold group-hover:text-brand-blue">{t(chapterKey(c))}</span><span className="block text-[0.9375rem] leading-snug text-soft">{t(`chq${c}`)}</span></span></Link></li>)}</ol>
          <button type="button" onClick={() => nav('/demo/1')} className="mt-7 flex min-h-13 items-center gap-2.5 rounded-xl bg-button-green px-6 font-bold text-white hover:bg-green-text"><Play aria-hidden className="size-5 fill-current" />{t('ro.demo')}</button></section>
      </div>
    </main>
  );
}
