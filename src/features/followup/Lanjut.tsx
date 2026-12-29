import { Check, Download } from 'lucide-react';
import { Link } from 'react-router';
import { dateOf } from '@/core/clock';
import { followUpDay, nextStep } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import { useDate, useT } from '@/data/copy';
import { CupsArt } from '@/ui/art';
import { Button, Card, LinkButton, Note, useOutside } from '@/ui/kit';
import { siteKey } from '@/ui/labels';
import { Screen } from '@/ui/Screen';

export function Lanjut() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const { patch } = useStore.getState();
  const outside = useOutside();
  const next = nextStep(p);
  if (!p.view?.completed) return <Screen title={t('z.title')} chapter={6} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}><p>{t('z.early')}</p></Screen>;
  return (
    <Screen title={t('z.title')} chapter={6} footer={<LinkButton to="/app">{t('home')}</LinkButton>}>
      <div><h2 className="text-2xl font-bold">{t('z.lead')}</h2><p className="mt-1 text-lg">{t('z.leadB')}</p></div>
      <Card tone="green" className="!p-5"><p>{t('z.check')}</p><p className="text-2xl font-bold text-green-text">{date(dateOf(followUpDay), true)}</p><p className="mt-1">{t(siteKey[p.view.site])}</p></Card>
      <Card><h3 className="mb-2 font-bold">{t('z.plan')}</h3><ul className="space-y-2">{(['z.p1', 'z.p2', 'z.p3'] as const).map((k) => <li key={k} className="flex gap-2"><Check aria-hidden className="mt-0.5 size-5 shrink-0 text-green-text" />{t(k)}</li>)}</ul>
        <Button kind="secondary" className="mt-4" onClick={() => outside('z.recB')}><Download aria-hidden className="size-5" />{t('z.rec')}</Button></Card>
      <Card className="text-center"><div className="flex justify-center"><CupsArt /></div><h3 className="mt-2 text-xl font-bold">{t('z.kopi')}</h3><p className="mt-1 mb-4">{t('z.kopiB')}</p>{p.circle && <p className="mb-2 font-semibold text-green-text">{t('z.joined')}</p>}<Button kind="secondary" onClick={() => patch(p.id, { circle: !p.circle })}>{t(p.circle ? 'z.leave' : 'z.join')}</Button></Card>
      <section><h3 className="mb-3 font-bold">{t('z.who')}</h3>{p.heardFrom ? <p className="text-green-text">{t('z.thanks')}</p> : <div className="flex flex-wrap gap-2">{(['z.w1', 'z.w2', 'z.w3', 'z.w4'] as const).map((k) => <button key={k} type="button" onClick={() => patch(p.id, { heardFrom: k })} className="min-h-11 rounded-full bg-white px-4 font-medium hairline hover:bg-sky-tint">{t(k)}</button>)}</div>}</section>
      <Link to="/app/kenal" className="flex min-h-11 items-center font-semibold text-brand-blue underline underline-offset-4">{t('z.newq')}</Link>
      <Note k="reviewNote" />
    </Screen>
  );
}
