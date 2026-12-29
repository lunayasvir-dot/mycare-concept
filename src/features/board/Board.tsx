import { FileCheck, Globe, Microscope, Radiation, ScanLine, Scissors, Stethoscope, UserRoundCheck, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { has, resultOpen } from '@/core/clock';
import { caseIds } from '@/core/scripts';
import { useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Button, Note, SampleTag, Tag } from '@/ui/kit';
import { useUI } from '@/ui/uiStore';

const seats: { id: string; icon: LucideIcon; name: CopyKey; says: CopyKey }[] = [
  { id: 'partner', icon: Stethoscope, name: 'bd.partner', says: 'bd.r.partner' },
  { id: 'radiology', icon: ScanLine, name: 'bd.radiology', says: 'bd.r.radiology' },
  { id: 'pathology', icon: Microscope, name: 'bd.pathology', says: 'bd.r.pathology' },
  { id: 'surgery', icon: Scissors, name: 'bd.surgery', says: 'bd.r.surgery' },
  { id: 'radiation', icon: Radiation, name: 'bd.radiation', says: 'bd.r.radiation' },
  { id: 'lead', icon: UserRoundCheck, name: 'bd.lead', says: 'bd.r.lead' },
];
const guestSeat = { id: 'guest', icon: Globe, name: 'bd.guest', says: 'bd.r.guest' } as const;

export function Board({ auto }: { auto?: boolean }) {
  const t = useT();
  const events = useStore((s) => s.people.rina.events);
  const step = useStore((s) => s.step);
  const say = useUI((s) => s.say);
  const [guest, setGuest] = useState(false);
  const done = has(events, 'board');
  const [spoken, setSpoken] = useState(done ? 99 : 0);
  const [running, setRunning] = useState(!!auto);
  const all = guest ? [...seats.slice(0, 5), guestSeat, seats[5]] : seats;
  const finished = spoken >= all.length;
  useEffect(() => {
    if (!running || finished) return;
    const id = setTimeout(() => setSpoken((n) => n + 1), spoken ? 1300 : 500);
    return () => clearTimeout(id);
  }, [running, spoken, finished]);

  const gate: null | [CopyKey, CopyKey, CopyKey | null, (() => void) | null] = !events.length ? ['bd.openCase', 'p.noCaseBody', null, null]
    : done || resultOpen(events) ? null
    : has(events, 'diagnosisConfirmed') ? ['bd.talkT', 'bd.talkB', 'bd.talk', () => step('rina', 'resultDiscussed')]
    : has(events, 'fileReady') ? ['bd.confirmT', 'bd.confirmB', 'bd.confirm', () => step('rina', 'diagnosisConfirmed')]
    : ['bd.fileT', 'bd.fileB', null, null];
  const facts: [CopyKey, CopyKey][] = [['p.options', 'p.optABody'], ['p.reason', 'p.reasonBody'], ['p.place', 'siteLampung'], ['p.owner2', 'bd.lead']];

  return (
    <div className="mx-auto max-w-[84rem] px-4 py-6 md:px-8">
      <header className="mb-6 flex flex-wrap items-center gap-3"><div className="flex-1"><h1 tabIndex={-1} className="text-2xl font-bold">{t('bd.title')}</h1><p className="text-soft">{t('bd.hidden', { id: caseIds.rina })}</p></div><SampleTag /></header>
      {gate ? (
        <div className="mx-auto mt-10 max-w-xl rounded-2xl bg-white p-8 hairline shadow-card"><FileCheck aria-hidden className="mb-4 size-10 text-brand-blue" /><h2 className="text-2xl font-bold">{t(gate[0])}</h2><p className="mt-2 mb-6 text-lg">{t(gate[1])}</p>{gate[2] && gate[3] && <Button onClick={gate[3]}>{t(gate[2])}</Button>}</div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]" onClick={() => running && !finished && setSpoken(all.length)}>
          <div><ul className="grid gap-4 sm:grid-cols-2">{all.map((s, i) => {
            const on = i < spoken, now = running && i === spoken - 1 && !finished;
            return (
              <li key={s.id} className={`min-h-36 rounded-2xl bg-white p-4 transition-shadow duration-200 ${now ? 'ring-3 ring-brand-blue ring-inset' : 'ring-1 ring-line ring-inset'} ${s.id === 'guest' ? 'sm:col-span-2' : ''}`}>
                <p className="flex items-center gap-3 font-semibold"><span className={`grid size-10 shrink-0 place-items-center rounded-full ${s.id === 'lead' ? 'bg-green-tint text-green-text' : 'bg-sky-tint text-brand-blue'}`}><s.icon aria-hidden className="size-5" /></span><span className="flex-1">{t(s.name)}{s.id === 'guest' && <span className="block text-sm font-normal text-soft">{t('bd.guestB')}</span>}</span>{now && <Tag tone="blue">{t('bd.speaking')}</Tag>}</p>
                {on && <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mt-3">{t(s.says)}</motion.p>}
              </li>);
          })}</ul>
            {!running && !done && <div className="mt-5 flex flex-wrap gap-3"><Button wide={false} onClick={(e) => { e.stopPropagation(); setRunning(true); }}>{t('bd.start')}</Button><Button wide={false} kind="secondary" onClick={() => setGuest(!guest)}>{t(guest ? 'bd.uninvite' : 'bd.invite')}</Button></div>}
            {running && !finished && <div className="mt-5"><Button wide={false} kind="secondary" onClick={() => setSpoken(all.length)}>{t('bd.skip')}</Button></div>}
          </div>
          <section className="rounded-2xl bg-white p-6 hairline shadow-card" aria-live="polite">
            <h2 className="text-xl font-bold">{t('bd.page')}</h2>
            {!finished ? <p className="mt-2 text-soft">{t('bd.pageB')}</p> : <>
              <dl className="mt-3 divide-y divide-line">{facts.map(([k, v], i) => <motion.div key={k} className="py-3" initial={{ opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: i * 0.14, ease: 'easeOut' }}><dt className="text-soft">{t(k)}</dt><dd className="font-semibold">{t(v)}</dd></motion.div>)}</dl>
              <p className="mt-3 mb-4 rounded-xl bg-sky-tint p-4 font-semibold">{t('bd.rule')}</p>
              {done ? <p className="font-semibold text-green-text">{t('bd.sent')}</p> : <Button onClick={() => { step('rina', 'board'); say(t('bd.sent')); }}>{t('bd.send')}</Button>}
              <div className="mt-4"><Note k="reviewNote" /></div></>}
          </section>
        </div>
      )}
    </div>
  );
}
