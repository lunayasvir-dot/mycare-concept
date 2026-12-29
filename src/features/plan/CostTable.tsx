import { CircleCheck, Clock3 } from 'lucide-react';
import { useLocation } from 'react-router';
import { has } from '@/core/clock';
import { usePerson } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Card, LinkButton, Note, Tag } from '@/ui/kit';

export function CostStatus() {
  const t = useT();
  const { events, payment, view } = usePerson();
  if (!has(events, 'costSeen')) return null;
  if (payment === 'direct') return <Card tone="green"><p className="flex gap-2 font-semibold text-green-text"><CircleCheck aria-hidden className="size-6 shrink-0" />{t('c.directOk')}</p></Card>;
  if (has(events, 'payerApproved')) return <Card tone="green"><p className="flex gap-2 font-semibold text-green-text"><CircleCheck aria-hidden className="size-6 shrink-0" />{t('c.approved')}</p></Card>;
  const late = view?.reason === 'r.approvalLate';
  return <Card tone="amber"><p className="flex gap-2 font-bold"><Clock3 aria-hidden className="size-6 shrink-0" />{t(late ? 'c.late' : 'c.waiting')}</p><p className="mt-1">{t('c.chase')}</p><p className="mt-1 font-semibold">{t('c.update')}</p></Card>;
}

/** What is planned, who pays and what is still open. Amounts are never invented. */
export function CostTable() {
  const t = useT();
  const { events, payment } = usePerson();
  const inPassport = useLocation().pathname.includes('/passport');
  if (!has(events, 'planSigned')) return <div className="rounded-2xl border border-dashed border-[#b9c7d3] px-5 py-7 text-center text-soft">{t('c.none')}</div>;
  const payer = payment === 'direct' ? 'c.you' : (`c.${payment}` as CopyKey);
  return (
    <div className="space-y-4">
      {inPassport && <CostStatus />}
      <ul className="divide-y divide-line">{(['c.r1', 'c.r2', 'c.r3', 'c.r4'] as const).map((k) => (
        <li key={k} className="flex items-center justify-between gap-3 py-3"><span><span className="block font-semibold">{t(k)}</span><span className="text-[0.9375rem] text-soft">{t('c.pay')}: {t(k === 'c.r4' ? 'c.you' : payer)}</span></span><span className="max-w-[45%] shrink-0 text-right"><Tag>{t('filled')}</Tag></span></li>))}</ul>
      {inPassport && !has(events, 'costSeen') && <LinkButton to="/app/biaya">{t('c.open')}</LinkButton>}
      <Note k="c.rule" />
    </div>
  );
}
