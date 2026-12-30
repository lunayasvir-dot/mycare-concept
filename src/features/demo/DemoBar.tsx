import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';
import { usePerson } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { chapterKey } from '@/ui/labels';
import { demoSteps } from './steps';

export function DemoBar({ n, auto, setAuto, go, replay, exit }: { n: number; auto: boolean; setAuto: (v: boolean) => void; go: (n: number) => void; replay: () => void; exit: () => void }) {
  const t = useT();
  const { view } = usePerson();
  const { chapter } = demoSteps[n - 1];
  const icon = 'grid size-[44px] shrink-0 place-items-center rounded-full hover:bg-white/15 disabled:opacity-40';
  return (
    <section aria-label={t('ro.demo')} className="on-blue z-30 shrink-0 bg-[#0b3f66] text-white" data-testid="demo-bar">
      <div aria-hidden className="flex gap-1">{([1, 2, 3, 4, 5, 6] as const).map((c) => <span key={c} className={`h-1.5 flex-1 ${c <= chapter ? 'bg-[#7fd39f]' : 'bg-white/20'}`} />)}</div>
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2.5 md:flex-nowrap">
        <div className="min-w-0 flex-1 basis-full md:basis-auto" aria-live="polite">
          <p className="text-sm font-medium text-[#a8e6c1]">{chapter}. {t(chapterKey(chapter))}{view && `, ${t('dayN', { n: view.day })}`}</p>
          <p className="text-lg leading-snug font-bold">“{t(`to.q${n}` as CopyKey)}”</p>
          <p className="leading-snug">{t(`to.c${n}` as CopyKey)}{n === 10 && <span className="block font-bold text-[#a8e6c1]">{t('promise')}</span>}</p>
        </div>
        <div className="flex w-full items-center justify-between gap-1 md:w-auto">
          <span className="text-sm whitespace-nowrap tabular-nums md:mr-2"><span className="md:hidden">{n}/10</span><span className="hidden md:inline">{t('to.of', { n })}</span></span>
          <button type="button" className={icon} onClick={() => go(n - 1)} disabled={n === 1} aria-label={t('back')}><ChevronLeft /></button>
          <button type="button" className={icon} onClick={() => setAuto(!auto)} aria-label={t(auto ? 'to.stop' : 'to.auto')} title={t(auto ? 'to.stop' : 'to.auto')}>{auto ? <Pause /> : <Play />}</button>
          <button type="button" className={icon} onClick={replay} aria-label={t('to.replay')} title={t('to.replay')}><RotateCcw className="size-5" /></button>
          {n < 10 ? <button type="button" onClick={() => go(n + 1)} className="flex min-h-11 items-center gap-1 rounded-full bg-white px-4 font-semibold text-[#0b3f66]">{t('next')}<ChevronRight aria-hidden className="hidden size-5 md:block" /></button>
            : <button type="button" onClick={exit} className="min-h-11 rounded-full bg-white px-3 leading-tight font-semibold text-[#0b3f66]">{t('to.free')}</button>}
          <button type="button" className={icon} onClick={exit} aria-label={t('to.exit')} title={t('to.free')}><X /></button>
        </div>
      </div>
    </section>
  );
}
