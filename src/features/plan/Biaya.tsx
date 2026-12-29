import { FileText } from 'lucide-react';
import { has } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import type { Payment } from '@/core/types';
import { useT, type CopyKey } from '@/data/copy';
import { Button, Card, Choice, LinkButton, Term } from '@/ui/kit';
import { Screen, SimNext } from '@/ui/Screen';
import { CostStatus, CostTable } from './CostTable';

const routes: Payment[] = ['jkn', 'jknPlus', 'insurance', 'direct'];

export function Biaya() {
  const t = useT();
  const p = usePerson();
  const { step, setPayment } = useStore.getState();
  const next = nextStep(p);
  if (!has(p.events, 'planSigned')) return <Screen title={t('c.title')} chapter={4} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}><CostTable /></Screen>;
  const seen = has(p.events, 'costSeen');
  const list = (k: 's' | 'p') => t(`c.${p.payment}.${k}` as CopyKey).split('|');
  return (
    <Screen title={t('c.title')} chapter={4} footer={seen ? <LinkButton to={next.to === '/app/biaya' ? '/app/jadwal' : next.to}>{t(next.label)}</LinkButton> : <Button onClick={() => step(p.id, 'costSeen')}>{t('c.seen')}</Button>}>
      {seen ? <><CostStatus />{p.view?.stage !== 'treatmentStarted' && !has(p.events, 'payerApproved') && p.payment !== 'direct' && <SimNext k="c.sim" />}</> : (
        <fieldset className="space-y-2.5"><legend className="mb-3 text-2xl font-bold">{t('c.how')}</legend>
          {routes.map((r) => <Choice key={r} name="pay" label={t(`c.${r}` as CopyKey)} body={r === 'jknPlus' ? t('c.confirm') : undefined} checked={p.payment === r} onChange={() => setPayment(p.id, r)} />)}</fieldset>)}
      <Card><h2 className="font-bold">{t('c.item')}</h2><CostTable /></Card>
      <Card><h2 className="mb-2 font-bold">{t('c.steps')}</h2><ol className="space-y-2">{list('s').map((s, i) => <li key={s} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-tint text-sm font-bold text-brand-blue">{i + 1}</span><span className="pt-0.5">{s}</span></li>)}</ol>
        <h2 className="mt-5 mb-2 font-bold">{t('c.papers')}</h2><ul className="space-y-2">{list('p').map((s) => <li key={s} className="flex gap-3"><FileText aria-hidden className="size-5 shrink-0 text-brand-blue" />{s}</li>)}</ul></Card>
      <p className="text-soft">{seen ? t('c.locked') : <Term k="payer" />}</p>
    </Screen>
  );
}
