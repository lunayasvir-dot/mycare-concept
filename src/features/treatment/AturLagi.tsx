import { CalendarCheck } from 'lucide-react';
import { useState } from 'react';
import { dateOf, has } from '@/core/clock';
import { rebookedDay } from '@/core/nextStep';
import { usePerson, useStore, type MissReason } from '@/core/store';
import { useDate, useT, type CopyKey } from '@/data/copy';
import { Button, Card, Choice, LinkButton, useOutside } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

const reasons: MissReason[] = ['travel', 'company', 'cost', 'unwell', 'other'];

export function AturLagi() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const { patch, step } = useStore.getState();
  const outside = useOutside();
  const [way, setWay] = useState<'lina' | 'ride' | null>(null);
  const missed = has(p.events, 'stepMissed') && !has(p.events, 'stepRecovered');
  const when = date(dateOf(rebookedDay), true);
  const r = p.missReason;

  if (!missed) {
    const done = has(p.events, 'stepRecovered');
    const lina = p.companion === 'accepted';
    return (
      <Screen title={t('a.title')} chapter={5} footer={<LinkButton to="/app/perawatan">{t('n.visits')}</LinkButton>}>
        {done ? <Card tone="green" className="!p-5"><CalendarCheck aria-hidden className="mb-3 size-8 text-green-text" /><h2 className="text-xl font-bold text-green-text">{t('a.done')}</h2><p className="mt-1 text-lg font-semibold">{when}</p><p className="mt-1">{lina ? t('a.doneB', { who: 'Lina' }) : r === 'travel' || r === 'company' ? t('a.doneRide') : t('a.doneAyu')}</p></Card> : <p>{t('a.nothing')}</p>}
      </Screen>
    );
  }
  const needsWay = r === 'company' || r === 'travel';
  const rebook = () => { patch(p.id, { companion: way === 'lina' ? 'accepted' : p.companion }); step(p.id, 'stepRecovered'); };
  return (
    <Screen title={t('a.title')} chapter={5} footer={!r ? undefined : r === 'unwell' ? <Button onClick={() => outside('a.nurseSim')}>{t('a.nurse')}</Button> : <Button disabled={needsWay && !way} onClick={rebook}>{t('a.confirm')}</Button>}>
      <h2 className="text-2xl font-bold">{t('a.lead')}</h2>
      <fieldset className="space-y-2.5"><legend className="mb-3">{t('a.q')}</legend>{reasons.map((k) => <Choice key={k} name="reason" label={t(`a.${k}` as CopyKey)} checked={r === k} onChange={() => { patch(p.id, { missReason: k }); setWay(null); }} />)}</fieldset>
      {r && <Card tone="sky"><p>{t(`a.${r}B` as CopyKey)}</p>{r === 'cost' && <div className="mt-3"><LinkButton kind="secondary" to="/app/passport/biaya">{t('n.cost')}</LinkButton></div>}</Card>}
      {needsWay && <fieldset className="space-y-2.5"><legend className="mb-3 font-bold">{t('a.how')}</legend>{r === 'company' && <Choice name="way" label={t('a.lina')} checked={way === 'lina'} onChange={() => setWay('lina')} />}<Choice name="way" label={t('a.ride')} checked={way === 'ride'} onChange={() => setWay('ride')} /></fieldset>}
      {r && r !== 'unwell' && <p className="font-semibold">{t('a.newDate', { when })}</p>}
      {r === 'unwell' && <Button kind="secondary" onClick={rebook}>{t('a.newDate', { when })}</Button>}
    </Screen>
  );
}
