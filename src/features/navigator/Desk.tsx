import { AlertTriangle, Check, ChevronRight, Clock3, Phone, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { derive, has, milestone, type CaseView } from '@/core/clock';
import { caseIds, eventsUntil, sampleCases } from '@/core/scripts';
import { useStore } from '@/core/store';
import type { CaseEvent, Holder, PersonId, Site, Status } from '@/core/types';
import { useT, type CopyKey } from '@/data/copy';
import { Avatar } from '@/ui/art';
import { ClockRing, holderIcon } from '@/ui/ClockRing';
import { Button, SampleTag, Tag, useOutside } from '@/ui/kit';
import { holderLabel, siteShort, statusKey } from '@/ui/labels';

interface CaseRow { caseId: string; person: PersonId | null; name: string; events: CaseEvent[]; view: CaseView; site: Site }
const rank: Record<Status, number> = { urgent: 0, waiting: 1, ok: 2, done: 3 };
const siteOf = (events: CaseEvent[]) => events.findLast((e) => e.site !== 'online')?.site ?? 'lampung';

export function StatusTag({ s }: { s: Status }) {
  const t = useT();
  const I = { ok: Check, waiting: Clock3, urgent: Phone, done: Check }[s];
  return <Tag tone={({ ok: 'green', waiting: 'amber', urgent: 'red', done: 'grey' } as const)[s]}><I aria-hidden className="size-3.5" />{t(statusKey[s])}</Tag>;
}

export function useCases(): CaseRow[] {
  const people = useStore((s) => s.people);
  return useMemo(() => {
    const own = (['rina', 'siti', 'maya'] as const).flatMap((id) => {
      // Siti's row shows an ordinary day until someone opens her case.
      const events = people[id].events.length ? people[id].events : id === 'siti' ? eventsUntil('siti', 'payerApproved') : [];
      return events.length ? [{ caseId: caseIds[id], person: people[id].events.length ? id : null, name: { rina: 'Rina', siti: 'Siti', maya: 'Maya' }[id], events }] : [];
    });
    return [...own, ...sampleCases.map((c) => ({ ...c, person: null, name: '' }))]
      .map((c) => ({ ...c, view: derive(c.events)!, site: siteOf(c.events) }))
      .sort((a, b) => rank[a.view.status] - rank[b.view.status] || b.view.day - a.view.day);
  }, [people]);
}

const Panel = ({ title, children, end }: { title: string; children: ReactNode; end?: ReactNode }) => <section className="rounded-2xl bg-white p-5 hairline shadow-card"><div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-lg font-bold">{title}</h2>{end}</div>{children}</section>;

const why: [CopyKey, number][] = [['a.travel', 11], ['a.company', 8], ['a.cost', 6], ['a.unwell', 4]];

export function Desk() {
  const t = useT();
  const cases = useCases();
  const outside = useOutside();
  const [site, setSite] = useState<Site | ''>('');
  const [holder, setHolder] = useState<Holder | ''>('');
  const [sel, setSel] = useState<string | null>(null);
  const shown = cases.filter((c) => (!site || c.site === site) && (!holder || c.view.holder === holder));
  const open = cases.find((c) => c.caseId === sel);
  const rina = cases.find((c) => c.person === 'rina');
  const e = rina?.events ?? [];
  const late = rina?.view.reason === 'r.partnerLate';
  const missedNow = rina?.view.stage === 'stepMissed';
  const checks: [CopyKey, 'ok' | 'no' | 'wait'][] = [
    ['dk.k1', late ? 'no' : 'ok'], ['dk.k2', has(e, 'fileReady') ? 'ok' : 'wait'], ['dk.k3', has(e, 'treatmentStarted') ? 'ok' : 'wait'],
    ['dk.k4', missedNow ? 'no' : has(e, 'stepRecovered') ? 'ok' : 'wait'], ['dk.k5', late ? 'no' : has(e, 'treatmentStarted') ? 'ok' : 'wait'],
  ];
  const n = (s: Status) => cases.filter((c) => c.view.status === s).length;
  const pick = 'min-h-11 rounded-xl bg-white px-3 font-medium ring-1 ring-[#8896a4] ring-inset';
  return (
    <div className="mx-auto max-w-[84rem] px-4 py-6 md:px-8" data-testid="desk">
      <header className="mb-6 flex flex-wrap items-center gap-4"><Avatar tone="green" size={56} /><div className="flex-1"><h1 tabIndex={-1} className="text-2xl font-bold">{t('dk.title')}</h1><p className="text-soft">{t('dk.who')}. {t('dk.summary', { a: n('urgent'), b: n('waiting') })}</p></div><SampleTag /></header>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Panel title={t('dk.cases')}>
            <div className="mb-4 flex flex-wrap gap-3">
              <select aria-label={t('dk.site')} value={site} onChange={(x) => setSite(x.target.value as Site)} className={pick}><option value="">{t('dk.allSites')}</option>{(['lampung', 'bogor', 'jaksel'] as const).map((s) => <option key={s} value={s}>{t(siteShort[s])}</option>)}</select>
              <select aria-label={t('pn.holder')} value={holder} onChange={(x) => setHolder(x.target.value as Holder)} className={pick}><option value="">{t('dk.allHolders')}</option>{(['patient', 'partner', 'mayapada', 'payer'] as const).map((h) => <option key={h} value={h}>{t(holderLabel(h))}</option>)}</select>
            </div>
            {shown.length ? <ul className="divide-y divide-line border-t border-line">{shown.map((c) => {
              const I = c.view.holder ? holderIcon[c.view.holder] : Check;
              return (
                <li key={c.caseId}><button type="button" onClick={() => setSel(c.caseId)} data-testid={`case-${c.caseId}`} aria-expanded={sel === c.caseId}
                  className={`grid w-full grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-3 lg:gap-x-4 gap-y-1 rounded-lg px-2 py-3.5 text-left hover:bg-paper lg:grid-cols-[4.5rem_10rem_minmax(0,1fr)_9rem_9.5rem_1.25rem] ${sel === c.caseId ? 'bg-sky-tint' : ''}`}>
                  <span className="row-span-2 self-start text-center lg:row-span-1 lg:self-center"><span className="block text-sm text-soft">{t('day')}</span><span className="block text-2xl leading-none font-bold text-brand-blue tabular-nums">{c.view.day}</span></span>
                  <span><span className="block font-semibold">{c.name || c.caseId.slice(-4)}</span><span className="block text-[0.9375rem] text-soft">{t(siteShort[c.site])}</span></span>
                  <span className="col-start-2 row-start-2 lg:col-start-auto lg:row-start-auto">{t(c.view.reason)}</span>
                  <span className="hidden items-center gap-1.5 lg:flex"><I aria-hidden className="size-4 text-soft" />{t(holderLabel(c.view.holder))}</span>
                  <span className="col-start-2 row-start-3 lg:col-start-auto lg:row-start-auto"><StatusTag s={c.view.status} /></span>
                  <ChevronRight aria-hidden className="hidden size-5 text-soft lg:block" />
                </button></li>);
            })}</ul> : <div className="py-8 text-center"><p className="mb-3 text-soft">{t('dk.none')}</p><Button kind="secondary" wide={false} onClick={() => { setSite(''); setHolder(''); }}>{t('dk.clear')}</Button></div>}
          </Panel>
          <Panel title={t('dk.why')}>
            <p className="mb-4 text-soft">{t('dk.whyN')}</p>
            <ul className="space-y-3">{why.map(([k, v]) => <li key={k} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-4 md:grid-cols-[14rem_1fr]"><span>{t(k)}</span><span className="flex items-center gap-3"><span className="h-4 rounded-r bg-brand-blue" style={{ width: `${(v / 11) * 86}%` }} /><span className="font-semibold tabular-nums">{v}</span></span></li>)}</ul>
          </Panel>
        </div>
        <div className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
          <Panel title={t('dk.checks')}><p className="-mt-2 mb-2 text-soft">{t('shortLampung')}</p>
            <ul className="divide-y divide-line">{checks.map(([k, s]) => <li key={k} className="flex items-start gap-3 py-3"><span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${s === 'ok' ? 'bg-button-green text-white' : s === 'no' ? 'bg-amber text-ink' : 'bg-[#eef2f6] text-soft'}`}>{s === 'ok' ? <Check aria-hidden className="size-4" strokeWidth={3} /> : s === 'no' ? <AlertTriangle aria-hidden className="size-4" /> : <Clock3 aria-hidden className="size-4" />}</span><span><span className="block leading-snug font-medium">{t(k)}</span><span className="text-sm text-soft">{t(s === 'ok' ? 'dk.kOk' : s === 'no' ? 'dk.kNo' : 'dk.kWait')}</span></span></li>)}</ul>
            <Button kind="secondary" className="mt-3" onClick={() => outside('dk.phoneB')}><Phone aria-hidden className="size-5" />{t('dk.actPhone')}</Button></Panel>
          <Panel title={t('dk.ladder')}><ol className="space-y-4">{([1, 2, 3] as const).map((i) => <li key={i} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-sky-tint font-bold text-brand-blue">{i}</span><span><span className="block font-semibold">{t(`dk.l${i}`)}</span><span className="text-soft">{t(`dk.l${i}b`)}</span></span></li>)}</ol></Panel>
        </div>
      </div>
      {open && <Drawer c={open} onClose={() => setSel(null)} />}
    </div>
  );
}

function Drawer({ c, onClose }: { c: CaseRow; onClose: () => void }) {
  const t = useT();
  const { step, side, resolve, patch } = useStore.getState();
  const messages = useStore((s) => (c.person ? s.people[c.person].messages : null));
  const box = useRef<HTMLElement>(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); }, [c.caseId]);
  const m = milestone(c.events);
  const p = c.person;
  const acts: [CopyKey, () => void][] = [];
  if (p) {
    if (c.view.stage === 'delayed') acts.push(['dk.actResolve', () => resolve(p, 'ayu')]);
    else {
      if (m === 'papersSent') acts.push(['dk.actReady', () => step(p, 'fileReady')]);
      if (m === 'stepMissed') acts.push(['dk.actCall', () => { patch(p, { companion: 'accepted', missReason: 'company' }); step(p, 'stepRecovered'); }]);
      if (c.view.holder === 'payer') acts.push(['dk.actLate', () => side(p, 'delayed', { reason: 'r.approvalLate', by: 'ayu', day: c.view.day + 6 })]);
      if (c.view.holder === 'partner') acts.push(['dk.actPartner', () => side(p, 'delayed', { reason: 'r.partnerLate', by: 'ayu' })]);
    }
  }
  const family = messages?.filter((x) => x.from !== 'ayu') ?? [];
  return (
    <aside ref={box} tabIndex={-1} aria-label={c.caseId} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }} className="fixed inset-y-0 right-0 z-40 w-full max-w-md overflow-y-auto border-l border-line bg-white p-6 shadow-frame outline-none">
      <div className="mb-5 flex items-start justify-between"><div><h2 className="text-xl font-bold">{c.name || t('sample')}</h2><p className="text-soft tabular-nums">{c.caseId}</p></div><button type="button" aria-label={t('close')} onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-paper"><X className="size-5" /></button></div>
      <div className="flex items-center gap-4"><ClockRing view={c.view} size={120} /><div><p className="text-soft">{t('heldBy')}</p><p className="text-xl font-bold" data-testid="drawer-holder">{t(holderLabel(c.view.holder))}</p><p className="mt-1">{t(c.view.reason)}</p></div></div>
      <h3 className="mt-6 mb-2 font-bold">{t('dk.actions')}</h3>
      {!p ? <p className="text-soft">{t('dk.sampleCase')}</p> : acts.length ? <div className="space-y-2">{acts.map(([k, fn], i) => <Button key={k} kind={i ? 'secondary' : 'primary'} onClick={fn}>{t(k)}</Button>)}<p className="text-sm text-soft">{t('dk.live')}</p></div> : <p className="text-soft">{t('dk.noAct')}</p>}
      {family.length > 0 && <><h3 className="mt-6 mb-2 font-bold">{t('dk.messages')}</h3><ul className="space-y-2">{family.slice(-3).map((x) => <li key={x.id} className="rounded-xl bg-sky-tint px-4 py-2.5">{x.key ? t(x.key) : x.text}</li>)}</ul></>}
      <h3 className="mt-6 mb-1 font-bold">{t('dk.history')}</h3>
      <ol className="divide-y divide-line">{[...c.events].reverse().map((e) => <li key={e.id} className="flex gap-3 py-2.5"><span className="w-16 shrink-0 font-semibold text-brand-blue tabular-nums">{t('dayN', { n: e.day })}</span><span>{t(e.reason)}<span className="block text-sm text-soft">{t(holderLabel(e.holderAfter))}</span></span></li>)}</ol>
    </aside>
  );
}
