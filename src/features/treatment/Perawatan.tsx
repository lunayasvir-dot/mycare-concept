import { Check, HeartHandshake, RotateCcw, Users } from 'lucide-react';
import { dateOf, has } from '@/core/clock';
import { nextStep, nextVisit, visits } from '@/core/nextStep';
import { usePerson } from '@/core/store';
import { useDate, useT } from '@/data/copy';
import { Card, LinkButton, Note, Row, Rows, SampleTag, Tag } from '@/ui/kit';
import { siteKey } from '@/ui/labels';
import { Screen, SimNext } from '@/ui/Screen';

export function Perawatan() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const next = nextStep(p);
  if (!has(p.events, 'treatmentStarted')) return <Screen title={t('t.title')} chapter={5} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}><p>{t('t.early')}</p></Screen>;
  const all = visits(p, p.id);
  const focus = nextVisit(p, p.id);
  const missed = focus?.state === 'missed';
  const place = t(siteKey[p.id === 'rina' ? 'lampung' : 'jaksel']);
  const move = p.id === 'rina' ? (['t.stdPartnerT', 't.stdPartner'] as const) : p.id === 'siti' ? (['t.stdHubT', 't.stdHub'] as const) : null;
  return (
    <Screen title={t('t.title')} chapter={5} footer={missed || p.view?.completed ? <LinkButton to={next.to}>{t(next.label)}</LinkButton> : has(p.events, 'stepRecovered') || p.id !== 'rina' ? undefined : p.sharing.active ? undefined : <LinkButton to="/app/keluarga">{t('f.invite')}</LinkButton>}>
      {focus && !p.view?.completed && <Card tone={missed ? 'amber' : 'sky'} className="!p-5"><p>{t(missed ? 'home.missed' : 't.next')}</p><h2 className="text-2xl font-bold">{date(dateOf(focus.day), true)}</h2><p className="mt-1">{p.slot?.time ?? '09.00'}, {place}</p></Card>}
      <section><div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">{t('t.path')}</h2><SampleTag /></div>
        <ol>{all.map((v, i) => (
          <li key={v.n} className="relative flex gap-4 pb-5 last:pb-0">
            {i < all.length - 1 && <span aria-hidden className={`absolute top-9 bottom-0 left-[1.0625rem] w-0.5 ${v.state === 'done' ? 'bg-button-green' : 'bg-[#d3dde6]'}`} />}
            <span className={`relative grid size-9 shrink-0 place-items-center rounded-full font-bold ${v.state === 'done' ? 'bg-button-green text-white' : v.state === 'missed' ? 'bg-amber text-ink' : v.state === 'next' ? 'bg-brand-blue text-white' : 'bg-white text-soft ring-2 ring-[#d3dde6] ring-inset'}`}>{v.state === 'done' ? <Check aria-hidden className="size-5" /> : v.state === 'missed' ? <RotateCcw aria-hidden className="size-5" /> : v.n}</span>
            <span className="flex-1 pt-0.5"><span className="block font-semibold">{t('t.visit', { n: v.n })}</span><span className="text-soft">{date(dateOf(v.day), true)}</span></span>
            <span className="pt-1"><Tag tone={v.state === 'done' ? 'green' : v.state === 'missed' ? 'amber' : v.state === 'next' ? 'blue' : 'grey'}>{t(v.state === 'done' ? 't.done' : v.state === 'missed' ? 't.missed' : 't.planned')}</Tag></span>
          </li>))}</ol></section>
      {!p.view?.completed && <Rows>{p.id === 'rina' && <Row icon={Users} tone="green" title={t('t.family')} body={t('t.familyB')} to="/app/keluarga" />}<Row icon={HeartHandshake} tone="green" title={t('t.comp')} body={t('t.compB')} to="/app/pendamping" />{!missed && <Row icon={RotateCcw} title={t('t.cant')} body={t('helpAyu')} to="/app/pesan" />}</Rows>}
      <Card tone="grey"><h2 className="mb-2 font-bold">{t('t.std')}</h2><ul className="space-y-2">{move && <li><span className="block font-semibold">{t(move[0])}</span>{t(move[1])}</li>}<li><span className="block font-semibold">{t('t.stdInT')}</span>{t('t.stdIn')}</li></ul></Card>
      <Note k="target" />
      {!p.view?.completed && !missed && <SimNext k={p.id === 'rina' && !has(p.events, 'stepMissed') ? 't.simMiss' : 't.simDone'} />}
    </Screen>
  );
}
