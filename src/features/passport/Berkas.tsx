import { ArrowRight, Check, CloudOff, FileText, FolderOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { has, resultOpen } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Button, Card, Choice, LinkButton, Note } from '@/ui/kit';
import { Screen, SimNext } from '@/ui/Screen';
import { useUI } from '@/ui/uiStore';
import { DocState } from './Passport';

const all = ['usg', 'lab', 'letter'];
const folder: Record<string, CopyKey> = { usg: 'd.fUsg', lab: 'd.fLab', letter: 'd.fLetter' };

function Steps({ at }: { at: number }) {
  const t = useT();
  return (
    <div className="@container"><ol className="grid grid-cols-4 gap-1">{(['d.s1', 'd.s2', 'd.s3', 'd.s4'] as const).map((k, i) => (
      <li key={k} aria-current={i === at ? 'step' : undefined} className={`text-center text-[min(0.875rem,3.9cqw)] ${i <= at ? 'font-semibold text-ink' : 'text-soft'}`}>
        <span className={`mx-auto mb-1 grid size-8 place-items-center rounded-full font-bold ${i < at ? 'bg-button-green text-white' : i === at ? 'bg-brand-blue text-white' : 'bg-[#e4ebf1] text-soft'}`}>{i < at ? <Check aria-hidden className="size-4" strokeWidth={3} /> : i + 1}</span>{t(k)}
      </li>))}</ol></div>
  );
}

/** Papers slide into their folders. A tick is drawn only after a person has checked them. */
function Folders({ docs, checked }: { docs: string[]; checked: boolean }) {
  const t = useT();
  const [still, setStill] = useState(false);
  return (
    <div className="@container"><ul className="grid grid-cols-3 gap-2" onClick={() => setStill(true)}>{docs.map((d, i) => (
      <li key={d} className="relative rounded-xl bg-sky-tint px-1 pt-12 pb-2.5 text-center text-[min(0.875rem,4.4cqw)] font-semibold">
        <motion.span key={String(still)} initial={still ? false : { x: (1 - i) * 90, y: -46, rotate: (i - 1) * 9, opacity: 0 }} animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }} transition={{ duration: 0.55, delay: 0.15 + i * 0.22, ease: 'easeOut' }} className="absolute top-2.5 left-1/2 -ml-3.5"><FileText aria-hidden className="size-7 fill-white text-brand-blue" /></motion.span>
        <FolderOpen aria-hidden className="mx-auto mb-1 size-5 text-soft" />{t(folder[d])}
        {checked && <svg viewBox="0 0 24 24" className="absolute top-1.5 right-1.5 size-6" aria-hidden><circle cx="12" cy="12" r="11" fill="#00843F" /><motion.path d="m7 12.5 3.500 3.500L17 9" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.1 + i * 0.12 }} /></svg>}
      </li>))}</ul></div>
  );
}

function Fields({ checked, confirmed }: { checked: boolean; confirmed: boolean }) {
  const t = useT();
  return (
    <Card>
      <div className="mb-1 flex items-center justify-between gap-2"><h3 className="font-bold">{t('d.usg')}</h3><DocState stage={confirmed ? 'confirmed' : checked ? 'checked' : 'ai'} /></div>
      <dl className="divide-y divide-line">
        <div className="py-2.5"><dt className="text-[0.9375rem] text-soft">{t('d.field1')}</dt><dd className="font-semibold">{t('d.field1v')}</dd></div>
        <div className={`-mx-2 rounded-lg px-2 py-2.5 ${checked ? 'bg-green-tint' : ''}`} data-testid="ai-field"><dt className="text-[0.9375rem] text-soft">{t('d.field2')}</dt>
          <dd className="flex flex-wrap items-center gap-2 font-semibold">{checked ? <><s className="font-normal text-soft">{t('d.right')}</s><ArrowRight aria-hidden className="size-4" /><motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>{t('d.left')}</motion.span><span className="ml-auto text-sm text-green-text">{t('d.fixed')}</span></> : t('d.right')}</dd></div>
        <div className="py-2.5"><dt className="text-[0.9375rem] text-soft">{t('d.field3')}</dt><dd className="font-semibold">{t('d.field3v')}</dd></div>
      </dl>
    </Card>
  );
}

export function Berkas() {
  const t = useT();
  const p = usePerson();
  const { id, docs, events, view } = p;
  const patch = useStore((s) => s.patch);
  const step = useStore((s) => s.step);
  const resolve = useStore((s) => s.resolve);
  const say = useUI((s) => s.say);
  if (!view) return <Screen title={t('d.title')} chapter={3}><p>{t('p.noCaseBody')}</p><LinkButton to="/app/mulai">{t('door.start')}</LinkButton></Screen>;

  if (view.reason === 'r.paperUnreadable') {
    return (
      <Screen title={t('d.title')} chapter={3} footer={<><Button onClick={() => { resolve(id, 'patient'); say(t('saved')); }}>{t('d.resend')}</Button><LinkButton kind="secondary" to="/app/pesan">{t('d.askAyu')}</LinkButton></>}>
        <Card tone="amber" className="!p-5"><CloudOff aria-hidden className="mb-3 size-8" /><h2 className="text-xl font-bold">{t('d.badTitle')}</h2><p className="mt-2">{t('d.badBody')}</p></Card>
      </Screen>
    );
  }
  const hub = id !== 'rina';
  const sent = has(events, 'papersSent') || has(events, 'testDay');
  const confirmed = has(events, 'diagnosisConfirmed');
  const checked = has(events, 'fileReady') || (hub && confirmed);
  const talked = resultOpen(events);
  const next = nextStep(p);

  if (!sent) {
    if (hub) return <Screen title={t('d.title')} chapter={3}><Steps at={0} /><Card tone="sky" className="!p-5"><h2 className="text-xl font-bold">{t('d.testTitle')}</h2><p className="mt-1">{t('d.testBody')}</p></Card><SimNext k="d.simTest" onStep={() => patch(id, { docs: ['usg', 'lab'] })} /></Screen>;
    const toggle = (d: string) => patch(id, { docs: docs.includes(d) ? docs.filter((x) => x !== d) : all.filter((x) => x === d || docs.includes(x)) });
    return (
      <Screen title={t('d.title')} chapter={3} footer={<><Button disabled={!docs.length} onClick={() => step(id, 'papersSent')}>{t('d.send', { n: docs.length })}</Button><LinkButton kind="quiet" to="/app/periksa-pertama">{t('d.none')}</LinkButton></>}>
        <Steps at={0} />
        <div><h2 className="text-2xl font-bold">{t('d.pick')}</h2><p className="mt-1 text-soft">{t('d.pickBody')}</p></div>
        <div className="space-y-3">{all.map((d) => <Choice key={d} type="checkbox" name="docs" label={t(`d.${d}` as CopyKey)} checked={docs.includes(d)} onChange={() => toggle(d)} />)}</div>
      </Screen>
    );
  }
  const text: CopyKey = talked ? 'd.confirmed' : confirmed ? 'p.doctorFirstBody' : checked ? 'd.checked' : 'd.drafting';
  return (
    <Screen title={t('d.title')} chapter={3} footer={talked || (checked && !confirmed) ? <LinkButton to={next.to === '/app/berkas' ? '/app/pertanyaan' : next.to}>{t(next.to === '/app/berkas' ? 'n.questions' : next.label)}</LinkButton> : undefined}>
      <Steps at={confirmed ? 4 : checked ? 3 : 1} />
      {confirmed && !talked ? <Card tone="sky" className="!p-5"><h2 className="text-xl font-bold">{t('p.doctorFirst')}</h2><p className="mt-1">{t(text)}</p></Card> : <p className="text-lg">{t(text)}</p>}
      <Folders docs={docs.length ? docs : ['usg', 'lab']} checked={checked} />
      <Fields checked={checked} confirmed={confirmed} />
      {talked && <Card tone="green"><h3 className="font-bold text-green-text">{t('p.result')}</h3><p className="mt-1">{t('p.resultBody')}</p></Card>}
      {checked && !confirmed && <p className="text-soft">{t('d.waiting')}</p>}
      {!checked && !confirmed && !hub && <SimNext k="d.simCheck" />}
      {((checked && !confirmed) || (hub && !confirmed)) && <SimNext k="d.simConfirm" />}
      {confirmed && !talked && <SimNext k="d.simTalk" />}
      <Note k="reviewNote" />
    </Screen>
  );
}
