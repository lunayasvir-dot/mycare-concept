import { BookOpen, FileText, Lock, MessageCircle, UserRound } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { dateOf, has, resultOpen, stamps, type Stamp } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { caseIds } from '@/core/scripts';
import { usePerson, useStore } from '@/core/store';
import type { Stage } from '@/core/types';
import { useDate, useT, type CopyKey } from '@/data/copy';
import { CostTable } from '@/features/plan/CostTable';
import { Avatar } from '@/ui/art';
import { ClockRing } from '@/ui/ClockRing';
import { Button, Card, LinkButton, Note, Row, SampleTag, Sheet, Tag } from '@/ui/kit';
import { holderLabel, siteShort, siteKey } from '@/ui/labels';
import { Screen } from '@/ui/Screen';

export const pages = ['status', 'diagnosis', 'keputusan', 'biaya', 'stempel'] as const;
type Page = (typeof pages)[number];
const tabKey: Record<Page, CopyKey> = { status: 'p.status', diagnosis: 'p.diagnosis', keputusan: 'p.decision', biaya: 'p.costShort', stempel: 'p.stamps' };
const owner = { maya: 'Maya', rina: 'Rina', siti: 'Siti' };

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="space-y-3 rounded-2xl border border-dashed border-[#b9c7d3] px-5 py-7 text-center"><h3 className="text-lg font-bold">{title}</h3><p className="text-soft">{body}</p>{action}</div>;
}

function Status() {
  const t = useT();
  const p = usePerson();
  const view = p.view!;
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-3 text-center">
        <ClockRing view={view} size={172} />
        <div><p className="text-soft">{t('heldBy')}</p><p className="text-2xl font-bold" data-testid="passport-holder">{t(holderLabel(view.holder, true))}</p><p className="mt-1">{t(view.reason)}</p></div>
      </div>
      <div className="divide-y divide-line border-t border-line">
        <Row title={t('p.nav')} body="Ayu, Jakarta" to="/app/pesan" end={<><Avatar tone="green" size={44} /><MessageCircle aria-hidden className="size-5 text-brand-blue" /></>} />
        <Row title={t('p.lead')} body="Dr Budi, Jakarta" end={<Avatar hair="short" size={44} />} />
      </div>
    </div>
  );
}

export function DocState({ stage }: { stage: 'ai' | 'checked' | 'confirmed' }) {
  const t = useT();
  return <Tag tone={stage === 'ai' ? 'amber' : stage === 'checked' ? 'blue' : 'green'}>{t(`p.${stage}`)}</Tag>;
}

function Diagnosis() {
  const t = useT();
  const { docs, events } = usePerson();
  const state = has(events, 'diagnosisConfirmed') ? 'confirmed' : has(events, 'fileReady') ? 'checked' : 'ai';
  const seen = has(events, 'papersSent') || has(events, 'testDay');
  const list = docs.length ? docs : has(events, 'testDay') ? ['usg', 'lab'] : [];
  if (!seen) return <Empty title={t('p.noDocs')} body={t('p.noDocsBody')} />;
  return (
    <div className="space-y-4">
      {resultOpen(events)
        ? <Card tone="green"><h3 className="font-bold text-green-text">{t('p.result')}</h3><p className="mt-1">{t('p.resultBody')}</p></Card>
        : state === 'confirmed' && <Card tone="sky"><h3 className="flex gap-2 font-bold"><Lock aria-hidden className="size-5 shrink-0 text-brand-blue" />{t('p.doctorFirst')}</h3><p className="mt-1">{t('p.doctorFirstBody')}</p></Card>}
      <ul className="divide-y divide-line">{list.map((d) => <li key={d} className="flex items-center gap-3 py-3"><FileText aria-hidden className="size-6 shrink-0 text-brand-blue" /><span className="flex-1"><span className="mb-1 block font-semibold">{t(`d.${d}` as CopyKey)}</span><DocState stage={state} /></span></li>)}</ul>
      <Note k="reviewNote" />
    </div>
  );
}

export function DecisionPage({ signed, compact }: { signed: boolean; compact?: boolean }) {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const near = p.id === 'rina';
  const facts: [CopyKey, string][] = [
    ['p.reason', t(near ? 'p.reasonBody' : 'p.reasonBodyHub')], ['p.place', t(siteKey[near ? 'lampung' : 'jaksel'])],
    ['p.date', p.slot ? date(dateOf(p.slot.day), true) : t('p.dateLater')], ['p.owner2', near ? `${t('p.partnerDoc')}, Dr Budi` : 'Dr Budi'],
  ];
  return (
    <div className="space-y-4">
      <div><h3 className="mb-2 font-bold">{t('p.options')}</h3>
        <div className="space-y-2">{(['A', 'B'] as const).map((o) => {
          const chosen = signed && o === (near ? 'A' : 'B');
          return <div key={o} className={`rounded-xl p-3 ${chosen ? 'bg-green-tint ring-2 ring-button-green ring-inset' : 'bg-white ring-1 ring-line ring-inset'}`}><p className="flex items-center justify-between font-semibold">{t(`p.opt${o}`)}{chosen && <Tag tone="green">{t('p.chosen')}</Tag>}</p><p className="text-soft">{t(`p.opt${o}Body`)}</p></div>;
        })}</div></div>
      {!compact && <dl className="divide-y divide-line">{facts.map(([k, v]) => <div key={k} className="py-2.5"><dt className="text-[0.9375rem] text-soft">{t(k)}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>}
    </div>
  );
}

function Decision() {
  const t = useT();
  const { id, events } = usePerson();
  const step = useStore((s) => s.step);
  const [ask, setAsk] = useState(false);
  const signed = has(events, 'planSigned');
  if (!has(events, 'board')) return <Empty title={t('p.noDecision')} body={t('p.noDecisionBody')} />;
  return (
    <div className="space-y-4">
      {!signed && <Card tone="sky"><p>{t('b.notDecision')}</p></Card>}
      <DecisionPage signed={signed} />
      {!signed && <Button onClick={() => setAsk(true)}>{t('p.agree')}</Button>}
      <Note k="reviewNote" />
      <Sheet open={ask} onClose={() => setAsk(false)} title={t('p.agreeAsk')}>
        <p>{t('p.agreeBody')}</p>
        <Button onClick={() => { step(id, 'planSigned'); setAsk(false); }}>{t('p.agree')}</Button>
        <LinkButton kind="secondary" to="/app/pertanyaan">{t('p.notYet')}</LinkButton>
      </Sheet>
    </div>
  );
}

const ink: Partial<Record<Stage, string>> = { opened: '#0066AC', fileReady: '#00733A', diagnosisConfirmed: '#0066AC', board: '#8A5510', planSigned: '#00733A', treatmentStarted: '#0066AC', completed: '#00733A' };
const tilt = [-5, 4, 3, -4, 5, -3, 4, -5, 3, -4, 5, -3];

export function StampMark({ s, i, press }: { s: Stamp; i: number; press?: boolean }) {
  const t = useT();
  const name = s.kind === 'move' ? t('st.move') : t(`st.${s.stage}` as CopyKey);
  if (s.day === null) return <li className="grid min-h-24 place-items-center rounded-xl border-2 border-dashed border-[#b9c7d3] p-2 text-center text-soft" style={{ rotate: `${tilt[i] / 2}deg` }}><span className="font-semibold">{name}</span></li>;
  const c = s.kind === 'move' ? '#52606D' : ink[s.stage] ?? '#0066AC';
  const place = s.kind === 'move' ? `${t(siteShort[s.from!])} → ${t(siteShort[s.site])}` : t(siteShort[s.site]);
  return (
    <motion.li className="grid min-h-24 place-items-center rounded-xl border-2 p-1 text-center" style={{ borderColor: c, color: c }}
      initial={press ? { scale: 1.7, opacity: 0, rotate: tilt[i] * 2 } : false} animate={{ scale: [press ? 1.7 : 1, 0.95, 1], opacity: 1, rotate: press ? [tilt[i] * 2, tilt[i] - 1.5, tilt[i]] : tilt[i] }} transition={{ duration: press ? 0.5 : 0, times: [0, 0.7, 1], delay: press ? 0.25 : 0 }}>
      {/* The worn edge makes the ink look slightly uneven without hurting legibility. */}
      <span className="grid h-full w-full place-items-center content-center rounded-lg border px-1.5 py-1 leading-tight" style={{ borderColor: c, borderStyle: 'solid', borderWidth: '1px 2px 1.5px 1px' }}>
        <span className="font-bold uppercase">{name}</span><span className="text-sm">{place}</span><span className="font-bold tabular-nums">{t('dayN', { n: s.day })}</span>
      </span>
    </motion.li>
  );
}

function Stamps() {
  const t = useT();
  const { id, events } = usePerson();
  const list = stamps(events, id === 'rina' ? [] : ['fileReady']);
  const last = list.filter((s) => s.day !== null).at(-1)?.id;
  return <div className="space-y-5"><p className="text-soft">{t('p.stampsIntro')}</p><ul className="grid grid-cols-2 gap-x-4 gap-y-5 px-1">{list.map((s, i) => <StampMark key={s.id} s={s} i={i % 12} press={s.id === last} />)}</ul></div>;
}

export function Passport() {
  const t = useT();
  const nav = useNavigate();
  const p = usePerson();
  const patch = useStore((s) => s.patch);
  const page = (pages as readonly string[]).includes(useParams().page ?? '') ? (useParams().page as Page) : 'status';
  const at = pages.indexOf(page);
  const dir = useRef(1);
  const touch = useRef<[number, number] | null>(null);
  const tabs = useRef<HTMLDivElement>(null);

  if (!p.view) return <Screen title="Precision Passport"><Empty title={t('p.noCase')} body={t('p.noCaseBody')} action={<LinkButton to="/app/mulai">{t('door.start')}</LinkButton>} /></Screen>;

  const go = (i: number, focus = false) => {
    if (i < 0 || i >= pages.length || i === at) return;
    dir.current = i > at ? 1 : -1;
    nav(`/app/passport/${pages[i]}`, { replace: true });
    if (focus) requestAnimationFrame(() => tabs.current?.querySelectorAll('button')[i]?.focus());
  };
  const next = nextStep(p);
  const body = { status: <Status />, diagnosis: <Diagnosis />, keputusan: <Decision />, biaya: <CostTable />, stempel: <Stamps /> }[page];
  const cover = !p.coverSeen;

  return (
    <Screen title="Precision Passport" footer={cover || next.to === `/app/passport/${page}` ? undefined : <LinkButton to={next.to}>{t(next.label)}</LinkButton>}>
      <div className="relative" style={{ perspective: 1400 }}>
        <div className={`rounded-2xl bg-brand-blue p-1.5 shadow-card ${cover ? 'invisible' : ''}`}>
          <div className="on-blue flex items-center gap-2 px-2.5 pt-1.5 pb-2.5 text-white"><UserRound aria-hidden className="size-5" /><span className="font-semibold">{owner[p.id]}</span><span className="ml-auto text-sm tabular-nums">{caseIds[p.id]}</span></div>
          <div className="overflow-hidden rounded-xl bg-white">
            <div ref={tabs} role="tablist" aria-label={t('p.pages')} className="flex justify-between border-b border-line px-1"
              onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.stopPropagation(); go(at + 1, true); } if (e.key === 'ArrowLeft') { e.stopPropagation(); go(at - 1, true); } }}>
              {pages.map((k, i) => <button key={k} type="button" role="tab" id={`tab-${k}`} aria-selected={i === at} aria-controls="passport-page" tabIndex={i === at ? 0 : -1} onClick={() => go(i)} className={`min-h-12 px-1.5 text-[0.8125rem] ${i === at ? 'font-bold text-brand-blue shadow-[inset_0_-3px_0_var(--color-brand-blue)]' : 'font-medium text-soft'}`}>{t(tabKey[k])}</button>)}
            </div>
            <div role="tabpanel" id="passport-page" aria-labelledby={`tab-${page}`} className="min-h-80 overflow-hidden"
              onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
              onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(dy)) go(at + (dx < 0 ? 1 : -1)); }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={page} className="fold p-4" initial={{ opacity: 0, rotateY: dir.current * 14 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: dir.current * -10 }} transition={{ duration: 0.2 }}>{body}</motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
        <AnimatePresence>
          {cover && (
            <motion.button type="button" onClick={() => patch(p.id, { coverSeen: true })} key="cover" exit={{ rotateY: -105, opacity: [1, 1, 0] }} transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
              className="on-blue fold absolute inset-0 flex min-h-96 flex-col items-center justify-center gap-4 rounded-2xl bg-brand-blue p-6 text-white shadow-frame">
              <svg viewBox="0 0 64 64" className="size-24" aria-hidden><circle cx="32" cy="32" r="28" fill="none" stroke="#fff" strokeWidth="2.5" /><circle cx="32" cy="32" r="20" fill="none" stroke="#7FD39F" strokeWidth="2.5" strokeDasharray="22 9.400" /><path d="M32 21v11l7 5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="text-2xl font-bold">Precision Passport</span><span className="text-lg">{owner[p.id]}<span className="block text-base tabular-nums">{caseIds[p.id]}</span></span>
              <span className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-brand-blue"><BookOpen aria-hidden className="size-5" />{t('p.tapOpen')}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      {!cover && <div className="flex justify-center"><SampleTag /></div>}
    </Screen>
  );
}
