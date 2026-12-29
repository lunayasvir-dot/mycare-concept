import { CalendarCheck } from 'lucide-react';
import { useState } from 'react';
import { dateOf, has } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { script } from '@/core/scripts';
import { usePerson, useStore, type Slot } from '@/core/store';
import { useDate, useT } from '@/data/copy';
import { Button, Card, LinkButton, Note } from '@/ui/kit';
import { siteKey } from '@/ui/labels';
import { Screen } from '@/ui/Screen';

const hours = ['09.00', '11.00', '13.00'];

export function Jadwal() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const book = useStore((s) => s.bookSlot);
  const [pick, setPick] = useState<Slot | null>(null);
  const [edit, setEdit] = useState(false);
  const next = nextStep(p);
  if (!has(p.events, 'costSeen')) return <Screen title={t('sl.title')} chapter={4} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}><p>{t('sl.early')}</p></Screen>;
  const first = script(p.id).find((e) => e.stage === 'treatmentStarted')!;
  const place = t(siteKey[first.site]);
  const monday = first.day - (first.day % 7);
  if (p.slot && !edit) {
    return (
      <Screen title={t('sl.title')} chapter={4} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}>
        <Card tone="green" className="!p-5"><CalendarCheck aria-hidden className="mb-3 size-8 text-green-text" /><p>{t('sl.booked')}</p><h2 className="text-2xl font-bold text-green-text">{date(dateOf(p.slot.day), true)}</h2><p className="mt-1 font-semibold">{p.slot.time}, {place}</p></Card>
        {!has(p.events, 'treatmentStarted') && <Button kind="quiet" onClick={() => { setPick(p.slot); setEdit(true); }}>{t('sl.change')}</Button>}
      </Screen>
    );
  }
  const heldAt = (d: number, h: number) => (d === first.day && h !== 1) || (d === first.day + 1 && h === 1);
  return (
    <Screen title={t('sl.title')} chapter={4} footer={<Button disabled={!pick} onClick={() => { if (pick) { book(p.id, pick); setEdit(false); } }}>{pick ? t('sl.book', { when: `${date(dateOf(pick.day))}, ${pick.time}` }) : t('sl.pick')}</Button>}>
      <div><h2 className="text-2xl font-bold">{t('sl.lead')}</h2><p className="mt-1">{place}</p></div>
      <div className="divide-y divide-line overflow-hidden rounded-2xl bg-white hairline">{[0, 1, 2, 3, 4, 5].map((i) => {
        const d = monday + i;
        return <div key={d} className="flex items-center gap-2 px-3 py-2"><span className="w-20 shrink-0 text-[0.9375rem] leading-tight font-semibold">{date(dateOf(d))}</span><div className="grid flex-1 grid-cols-3 gap-1.5">{hours.map((h, j) => {
          const free = heldAt(d, j), on = pick?.day === d && pick.time === h;
          return free ? <button key={h} type="button" aria-pressed={on} aria-label={`${date(dateOf(d), true)}, ${h}, ${t('sl.held')}`} onClick={() => setPick({ day: d, time: h })} className={`min-h-11 rounded-lg font-semibold ${on ? 'bg-button-green text-white' : 'bg-green-tint text-green-text ring-1 ring-button-green ring-inset'}`}>{h}</button>
            : <span key={h} className="grid min-h-11 place-items-center rounded-lg bg-[#f1f4f7] text-sm text-soft">{t('sl.full')}</span>;
        })}</div></div>;
      })}</div>
      <p className="flex items-center gap-2 text-sm"><span aria-hidden className="size-4 rounded bg-green-tint ring-1 ring-button-green ring-inset" />{t('sl.held')}</p>
      <Note k="sl.rule" />
    </Screen>
  );
}
