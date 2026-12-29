import { useState } from 'react';
import { dateOf } from '@/core/clock';
import { usePerson, useStore } from '@/core/store';
import { useDate, useT } from '@/data/copy';
import { Button, Card, Choice, LinkButton } from '@/ui/kit';
import { siteKey } from '@/ui/labels';
import { Screen } from '@/ui/Screen';

const times = [[1, '09.00'], [1, '13.00'], [2, '10.00']] as const;

/** The route for people who do not have any test papers yet. */
export function FirstExam() {
  const t = useT();
  const date = useDate();
  const { id, start, appointments, view } = usePerson();
  const patch = useStore((s) => s.patch);
  const [pick, setPick] = useState('');
  const place = t(siteKey[view && view.site !== 'online' ? view.site : 'jaksel']);
  if (start.firstExam) {
    return <Screen title={t('e.title')} chapter={2} footer={<LinkButton to="/app/berkas">{t('n.seeCheck')}</LinkButton>}><Card tone="green"><h2 className="text-xl font-bold text-green-text">{t('e.booked')}</h2><p className="mt-1 font-semibold">{start.firstExam}</p><p>{place}</p></Card></Screen>;
  }
  const book = () => {
    const [d, time] = times[Number(pick)];
    patch(id, { start: { ...start, firstExam: `${date(dateOf(d), true)}, ${time}` }, appointments: [...appointments, { id: 'first-exam', titleKey: 'e.title', place, day: d, time }] });
  };
  return (
    <Screen title={t('e.title')} chapter={2} footer={<Button disabled={!pick} onClick={book}>{t('e.book')}</Button>}>
      <p className="text-lg">{t('e.lead')}</p><p className="font-semibold">{place}</p>
      <div className="space-y-3">{times.map(([d, time], i) => <Choice key={i} name="time" label={`${date(dateOf(d), true)}, ${time}`} checked={pick === String(i)} onChange={() => setPick(String(i))} />)}</div>
    </Screen>
  );
}
