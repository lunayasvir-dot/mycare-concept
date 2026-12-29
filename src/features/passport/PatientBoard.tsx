import { CalendarDays, MessagesSquare, Stethoscope } from 'lucide-react';
import { dateOf, has, resultOpen } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { usePerson } from '@/core/store';
import { useDate, useT, type CopyKey } from '@/data/copy';
import { Card, Enter, LinkButton, Note, Row, Rows, Term } from '@/ui/kit';
import { Screen, SimNext } from '@/ui/Screen';
import { DecisionPage } from './Passport';

export function PatientBoard() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const next = nextStep(p);
  const done = has(p.events, 'board');
  const ready = resultOpen(p.events);
  const who: CopyKey[] = [...(p.id === 'rina' ? (['p.partnerDoc'] as CopyKey[]) : []), 'bd.surgery', 'bd.radiation', 'bd.pathology', 'bd.radiology'];
  if (done) {
    return (
      <Screen title={t('b.title')} chapter={3} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}>
        <Enter><Card className="!p-5"><h2 className="mb-1 text-xl font-bold">{t('b.done')}</h2><p className="mb-4 text-soft">{t('b.notDecision')}</p><DecisionPage signed={has(p.events, 'planSigned')} compact /></Card></Enter>
        <Note k="reviewNote" />
      </Screen>
    );
  }
  return (
    <Screen title={t('b.title')} chapter={3} footer={p.view && !ready ? <LinkButton to={next.to}>{t(next.label)}</LinkButton> : undefined}>
      <p className="text-lg">{t('b.lead')} <Term k="board" />.</p>
      <Rows><Row icon={CalendarDays} title={t('b.when')} body={`${date(dateOf(12), true)}, 16.00`} /><Row icon={MessagesSquare} title={t('b.what')} body={t('b.whatBody')} /></Rows>
      <section><h2 className="mb-2 text-lg font-bold">{t('b.who')}</h2>
        <ul className="flex flex-wrap gap-2"><li className="flex items-center gap-2 rounded-full bg-green-tint px-4 py-2 font-semibold text-green-text"><Stethoscope aria-hidden className="size-4" />Dr Budi</li>{who.map((k) => <li key={k} className="rounded-full bg-white px-4 py-2 hairline">{t(k)}</li>)}</ul></section>
      <Card tone="sky"><p className="font-semibold">{t('b.rule')}</p></Card>
      {ready ? <SimNext k="b.sim" /> : <p className="text-soft">{t('b.early')}</p>}
    </Screen>
  );
}
