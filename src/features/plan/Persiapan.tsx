import { Backpack, Car, FileCheck, MapPin, PhoneCall, Users } from 'lucide-react';
import { useState } from 'react';
import { dateOf, has, refusal } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { script } from '@/core/scripts';
import { usePerson, useStore, type CheckItem, type Who } from '@/core/store';
import { useDate, useT, type CopyKey } from '@/data/copy';
import { Button, Card, LinkButton, ProgressLine, Rows, Sheet } from '@/ui/kit';
import { siteKey } from '@/ui/labels';
import { Screen, SimNext } from '@/ui/Screen';

const items: [CheckItem, typeof Car][] = [['papers', FileCheck], ['transport', Car], ['companion', Users], ['bring', Backpack], ['contact', PhoneCall]];

export function Persiapan() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const patch = useStore((s) => s.patch);
  const [who, setWho] = useState<CheckItem | null>(null);
  const [why, setWhy] = useState(false);
  const n = items.filter(([k]) => p.checklist[k]?.done).length;
  const started = has(p.events, 'treatmentStarted');
  const first = script(p.id, p.payment).find((e) => e.stage === 'treatmentStarted')!;
  const blocked = p.view ? refusal(p.events, first, p.payment) : null;
  const next = nextStep(p);
  const put = (k: CheckItem, v: { done: boolean; who: Who }) => patch(p.id, { checklist: { ...p.checklist, [k]: v } });
  return (
    <Screen title={t('ch.title')} chapter={4} footer={started ? <LinkButton to="/app/perawatan">{t('n.visits')}</LinkButton> : blocked ? <><p role="status" className={why ? 'rounded-xl bg-amber-tint p-3 font-medium' : 'text-center text-sm text-soft'}>{t(blocked === 'needsPayer' ? 'refuse.needsPayer' : 'refuse.needsCost')}</p><Button kind="secondary" aria-disabled onClick={() => setWhy(true)}>{t('ch.begin')}</Button></> : !p.slot ? <LinkButton to={next.to}>{t(next.label)}</LinkButton> : undefined}>
      <div><h2 className="text-2xl font-bold">{t('ch.lead')}</h2><p className="mt-1 mb-3 text-soft">{t('ch.count', { n })}</p><ProgressLine at={n} of={5} /></div>
      {p.slot && <Card tone="sky"><p className="flex gap-3"><MapPin aria-hidden className="mt-0.5 size-6 shrink-0 text-brand-blue" /><span><span className="block font-bold">{date(dateOf(p.slot.day), true)}, {p.slot.time}</span>{t(siteKey[first.site])}</span></p></Card>}
      <Rows>{items.map(([k, Icon]) => {
        const v = p.checklist[k];
        return (
          <div key={k} className="py-1.5"><div className="flex items-center gap-3">
            <label className="flex min-h-14 min-w-0 flex-1 items-center gap-3"><input type="checkbox" checked={!!v?.done} onChange={() => put(k, { done: !v?.done, who: v?.who ?? 'rina' })} className="size-6 shrink-0 accent-[#00843F]" /><span><span className="block font-semibold">{t(`ch.${k}`)}</span><span className="block text-[0.9375rem] leading-snug text-soft">{t(`ch.${k}B` as CopyKey)}</span></span></label>
            {p.id === 'rina' ? <button type="button" onClick={() => setWho(k)} aria-label={`${v?.who === 'nadia' ? 'Nadia' : t('ch.me')}. ${t('ch.give', { item: t(`ch.${k}`) })}`} className="min-h-11 shrink-0 rounded-full bg-sky-tint px-3 text-sm font-semibold text-brand-blue">{v?.who === 'nadia' ? 'Nadia' : t('ch.me')}</button> : <Icon aria-hidden className="size-5 shrink-0 text-brand-blue" />}
          </div></div>);
      })}</Rows>
      {!started && !blocked && p.slot && <SimNext k="ch.sim" />}
      {!started && blocked === 'needsPayer' && <SimNext k="c.sim" />}
      <Sheet open={!!who} onClose={() => setWho(null)} title={who ? t('ch.give', { item: t(`ch.${who}`) }) : ''}>{(['rina', 'nadia'] as const).map((w) => <Button key={w} kind="secondary" onClick={() => { if (who) put(who, { done: p.checklist[who]?.done ?? false, who: w }); setWho(null); }}>{w === 'nadia' ? 'Nadia' : t('ch.me')}</Button>)}</Sheet>
    </Screen>
  );
}
