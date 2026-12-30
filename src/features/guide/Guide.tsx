import { BookHeart, CalendarSearch, Clock3, FlaskConical, Footprints, HeartHandshake, MapPinned, Newspaper, Phone, Play, Presentation, Stethoscope, Users, type LucideIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Avatar } from '@/ui/art';
import { Button, SampleTag } from '@/ui/kit';
import { scenes, startOf } from './scenes';

const H2 = ({ id, title, body }: { id: string; title: string; body: string }) => <div className="mb-7 max-w-2xl md:mb-9"><h2 id={id} tabIndex={-1} className="scroll-mt-6 font-display text-[1.75rem] leading-tight text-brand-blue outline-none md:text-4xl">{title}</h2><p className="mt-2 text-lg text-soft">{body}</p></div>;

function Video() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const video = useRef<HTMLVideoElement>(null);
  const [at, setAt] = useState(-1);
  const [failed, setFailed] = useState(false);
  const play = (sec: number) => { const v = video.current; if (!v) return; setAt(Math.max(at, 0)); v.currentTime = sec; void v.play().catch(() => undefined); };
  const now = (sec: number) => scenes.findLastIndex((_, i) => startOf(i) <= sec + 0.05);
  return (
    <section aria-labelledby="video" className="bg-[#eef6fc]">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <H2 id="video" title={t('g.video')} body={t('g.videoB')} />
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
          <div className="relative overflow-hidden rounded-2xl bg-white shadow-card">
            <video key={lang} ref={video} src={`/guide/mycare-${lang}.mp4`} poster={`/guide/mycare-${lang}.webp`} controls={at >= 0} muted playsInline preload="none" aria-label={t('g.video')} className="block aspect-video w-full"
              onTimeUpdate={(e) => setAt(now(e.currentTarget.currentTime))} onError={() => setFailed(true)} />
            {at < 0 && <button type="button" onClick={() => play(0)} className="group absolute inset-0 focus-visible:-outline-offset-4"><span className="absolute bottom-[9%] left-[5%] flex min-h-11 items-center gap-2.5 rounded-full bg-button-green px-5 font-bold text-white group-hover:bg-green-text md:min-h-14 md:px-7 md:text-lg"><Play aria-hidden className="size-5 fill-current md:size-6" />{t('g.play')}</span></button>}
          </div>
          <div><h3 className="mb-2 font-bold">{t(failed ? 'g.noVideo' : 'g.jump')}</h3>
            <ol>{scenes.filter((s) => s.shots.length).map((s) => (
              <li key={s.n}><button type="button" onClick={() => play(startOf(s.n) + 0.7)} aria-current={at === s.n ? 'step' : undefined} className={`flex min-h-11 w-full items-start gap-3 rounded-lg px-2 py-2 text-left hover:bg-white ${at === s.n ? 'bg-white' : ''}`}>
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${at === s.n ? 'bg-button-green text-white' : 'bg-white text-brand-blue ring-1 ring-[#b9d3e6] ring-inset'}`}>{s.n}</span>
                <span className="min-w-0 pt-0.5"><span className="block leading-snug font-semibold">{t(`g.v${s.n}` as CopyKey)}</span><span className="block text-sm leading-snug text-soft">{t(`g.v${s.n}b` as CopyKey)}</span></span></button></li>))}</ol></div>
        </div>
      </div>
    </section>
  );
}

const people: [CopyKey, CopyKey, Parameters<typeof Avatar>[0]][] = [['ro.patient', 'g.o1', { tone: 'green', hair: 'veil' }], ['ro.family', 'g.o2', { tone: 'green' }], ['ro.navigator', 'g.o3', { tone: 'blue' }], ['ro.doctors', 'g.o4', { tone: 'blue', hair: 'short' }]];
/** Four people around one booklet: the whole app in one picture. */
function Together() {
  const t = useT();
  return (
    <section aria-labelledby="one" className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
      <H2 id="one" title={t('g.one')} body={t('g.oneB')} />
      <div className="on-blue flex flex-col items-center gap-3 rounded-2xl bg-brand-blue px-6 py-6 text-center text-white sm:flex-row sm:text-left"><BookHeart aria-hidden className="size-11 shrink-0" strokeWidth={1.6} /><p><span className="block text-xl font-bold">{t('g.c1')}</span>{t('g.pass')}</p></div>
      <ul className="grid sm:grid-cols-2 sm:gap-x-5 lg:grid-cols-4">{people.map(([who, what, face]) => (
        <li key={who} className="flex items-start gap-4 pt-6 lg:flex-col lg:items-center lg:pt-0 lg:text-center"><span aria-hidden className="hidden h-9 w-0.5 bg-[#b9d3e6] lg:block" /><Avatar {...face} size={72} /><p className="min-w-0"><span className="block text-lg font-bold">{t(who)}</span><span className="text-soft">{t(what)}</span></p></li>))}</ul>
    </section>
  );
}

const steps = { p: ['mulai', 'kirim', 'lokasi', 'rawat'], f: ['keluarga', 'nadia', 'bantu', 'terbuka'] } as const;
function HowTo() {
  const t = useT();
  const nav = useNavigate();
  const { lang, enter } = useStore();
  const [who, setWho] = useState<'p' | 'f'>('p');
  const go = () => { enter(who === 'p' ? 'rina' : 'nadia'); nav(who === 'p' ? '/app' : '/nadia'); };
  return (
    <section aria-labelledby="how" className="bg-[#f3faf5]">
      <div className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <div className="flex flex-wrap items-start justify-between gap-x-8"><H2 id="how" title={t('g.how')} body={t('g.howB')} />
          <div role="group" aria-labelledby="how" className="mb-8 flex w-full rounded-full bg-white p-1 shadow-card sm:w-auto">{(['p', 'f'] as const).map((k) => <button key={k} type="button" aria-pressed={who === k} onClick={() => setWho(k)} className={`min-h-12 flex-1 rounded-full px-5 leading-tight font-semibold sm:whitespace-nowrap ${who === k ? 'bg-button-green text-white' : 'text-ink hover:bg-paper'}`}>{t(k === 'p' ? 'g.patient' : 'g.family')}</button>)}</div></div>
        <ol className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">{steps[who].map((shot, i) => (
          <li key={shot} className="grid grid-cols-[6.25rem_minmax(0,1fr)] items-center gap-4 sm:block">
            <div aria-hidden className="overflow-hidden rounded-t-[1.6rem] border-x-[5px] border-t-[5px] border-ink bg-white [mask-image:linear-gradient(#000_82%,transparent)] sm:mx-auto sm:max-w-60 sm:border-x-[7px] sm:border-t-[7px]"><img src={`/guide/${shot}-${lang}.webp`} alt="" width={520} height={700} loading="lazy" className="block h-auto w-full" /></div>
            <div className="sm:mt-4"><p className="flex items-start gap-2.5 text-lg leading-snug font-bold"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-button-green text-base text-white">{i + 1}</span><span className="pt-0.5">{t(`g.${who}${i + 1}` as CopyKey)}</span></p><p className="mt-2 text-soft">{t(`g.${who}${i + 1}b` as CopyKey)}</p></div>
          </li>))}</ol>
        <div className="mt-9 flex flex-wrap items-center gap-4"><Button wide={false} kind="blue" onClick={go}>{t(who === 'p' ? 'g.tryP' : 'g.tryF')}</Button><SampleTag /></div>
      </div>
    </section>
  );
}

const features: Record<'care' | 'daily', [LucideIcon, CopyKey, CopyKey][]> = {
  care: [[BookHeart, 'g.c1', 'g.c1b'], [Clock3, 'g.c2', 'g.c2b'], [Presentation, 'g.c3', 'g.c3b'], [MapPinned, 'g.c4', 'g.c4b'], [Users, 'g.c5', 'g.c5b'], [HeartHandshake, 'g.c6', 'g.c6b']],
  daily: [[Stethoscope, 'svc.mcu', 'g.d1b'], [CalendarSearch, 'g.d2', 'g.d2b'], [FlaskConical, 'g.d3', 'g.d3b'], [Footprints, 'p.title', 'g.d4b'], [Newspaper, 'g.d5', 'g.d5b'], [Phone, 'emergency', 'g.d6b']],
};
function Features() {
  const t = useT();
  return (
    <section aria-labelledby="feat" className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
      <h2 id="feat" className="mb-8 font-display text-[1.75rem] leading-tight text-brand-blue md:text-4xl">{t('g.feat')}</h2>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">{(['care', 'daily'] as const).map((k) => (
        <div key={k}><h3 className={`border-b-2 pb-3 text-xl font-bold ${k === 'care' ? 'border-button-green text-green-text' : 'border-brand-blue text-brand-blue'}`}>{t(`g.${k}`)}</h3>
          <ul className="divide-y divide-line">{features[k].map(([Icon, a, b]) => <li key={a} className="flex items-center gap-4 py-3.5"><Icon aria-hidden className={`size-7 shrink-0 ${a === 'emergency' ? 'text-emergency' : k === 'care' ? 'text-green-text' : 'text-brand-blue'}`} strokeWidth={1.8} /><p className="min-w-0"><span className="block font-bold">{t(a)}</span><span className="text-soft">{t(b)}</span></p></li>)}</ul></div>))}</div>
    </section>
  );
}

/** What the app is and how to use it, for patients and families. Shown below the roles on the start page. */
export const Guide = () => <><Video /><Together /><HowTo /><Features /></>;
