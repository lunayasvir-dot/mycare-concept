import { Check, MessageCircle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router';
import { usePerson, useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Avatar } from '@/ui/art';
import { ClockRing } from '@/ui/ClockRing';
import { Button, Card, Choice, LinkButton, Note, ProgressLine, Term } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

const findings = ['lump', 'told', 'diag', 'ask'];

export function AyuCard() {
  const t = useT();
  return <div className="flex items-center gap-4"><Avatar tone="green" size={72} /><div><p className="text-xl font-bold">Ayu</p><p>{t('s.role')}</p><p className="mt-0.5 flex items-center gap-1.5 text-green-text"><MessageCircle aria-hidden className="size-4" />{t('s.reply')}</p></div></div>;
}

function Points({ title, items, good }: { title: string; items: CopyKey[]; good: boolean }) {
  const t = useT();
  const I = good ? Check : X;
  return <div><h3 className="mb-1.5 font-bold">{title}</h3><ul className="space-y-1.5">{items.map((k) => <li key={k} className="flex gap-2"><I aria-hidden className={`mt-0.5 size-5 shrink-0 ${good ? 'text-green-text' : 'text-soft'}`} />{t(k)}</li>)}</ul></div>;
}

export function Mulai() {
  const t = useT();
  const nav = useNavigate();
  const { id, start, kenal, events, view } = usePerson();
  const patch = useStore((s) => s.patch);
  const open = useStore((s) => s.step);
  const opened = events.length > 0;
  const step = opened ? 3 : Math.min(start.step, 2);
  const put = (v: Partial<typeof start>) => patch(id, { start: { ...start, ...v } });
  const ready = [start.whom === 'self' || (start.whom === 'other' && start.consent), (start.finding.length > 0 || start.story.trim() !== '') && !!start.papers, true][step];

  if (opened && view) {
    const none = start.papers === 'none';
    return (
      <Screen title={t('s.title')} chapter={2} onBack={() => nav('/app')} footer={<><LinkButton to={none ? '/app/periksa-pertama' : '/app/berkas'}>{t(none ? 'n.firstExam' : 'n.papers')}</LinkButton><LinkButton kind="quiet" to="/app/passport/status">{t('s.see')}</LinkButton></>}>
        <ProgressLine at={4} of={4} />
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }} className="flex flex-col items-center gap-3 py-2 text-center">
          <ClockRing view={view} size={148} /><h2 className="text-2xl font-bold">{t('s.opened')}</h2><p className="text-soft">{t('promise')}</p>
        </motion.div>
        <Card><h3 className="mb-3 text-lg font-bold">{t('s.whatNext')}</h3>
          <ol className="space-y-4">{([[none ? 's.w1b' : 's.w1', 's.w1t'], ['s.w2', 's.w2t'], ['s.w3', 's.w3t']] as [CopyKey, CopyKey][]).map(([a, b], i) => <li key={a} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-sky-tint font-bold text-brand-blue">{i + 1}</span><span><span className="block font-semibold">{t(a)}</span><span className="text-soft">{t(b)}</span></span></li>)}</ol></Card>
        <Note k="target" />
      </Screen>
    );
  }
  const next = () => (step < 2 ? put({ step: step + 1 }) : open(id, 'opened'));
  return (
    <Screen title={t('s.title')} chapter={2} onBack={step > 0 ? () => put({ step: step - 1 }) : undefined} footer={<Button disabled={!ready} onClick={next}>{t(step === 2 ? 's.open' : 'next')}</Button>}>
      <ProgressLine at={step + 1} of={4} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} className="space-y-5" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
          {step === 0 && <>
            <h2 className="text-2xl font-bold">{t('s.q1')}</h2>
            <div className="space-y-3">
              <Choice name="whom" label={t('s.self')} checked={start.whom === 'self'} onChange={() => put({ whom: 'self' })} />
              <Choice name="whom" label={t('s.other')} checked={start.whom === 'other'} onChange={() => put({ whom: 'other' })} />
            </div>
            {start.whom === 'other' && <div className="space-y-2"><p className="text-soft">{t('s.consentWhy')}</p><Choice type="checkbox" name="consent" label={t('s.consent')} checked={start.consent} onChange={() => put({ consent: !start.consent })} /></div>}
          </>}
          {step === 1 && <>
            <div><h2 className="text-2xl font-bold">{t('s.q2')}</h2>{kenal.answers.q1 && kenal.answers.q1 !== 'b' && <p className="mt-1 text-green-text">{t('s.carried')}</p>}</div>
            <div className="space-y-3">{findings.map((f) => <Choice key={f} type="checkbox" name="finding" label={t(`s.f.${f}` as CopyKey)} checked={start.finding.includes(f)} onChange={() => put({ finding: start.finding.includes(f) ? start.finding.filter((x) => x !== f) : [...start.finding, f] })} />)}</div>
            <label className="block"><span className="mb-1.5 block font-semibold">{t('s.story')} <span className="font-normal text-soft">({t('optional')})</span></span>
              <textarea rows={3} value={start.story} maxLength={300} onChange={(e) => put({ story: e.target.value })} placeholder={t('s.storyPh')} className="w-full rounded-xl bg-white p-3 ring-1 ring-[#8896a4] ring-inset placeholder:text-soft" /></label>
            <fieldset className="space-y-3"><legend className="mb-3 text-lg font-bold">{t('s.papersQ')}</legend>
              <Choice name="papers" label={t('s.papersYes')} checked={start.papers === 'yes'} onChange={() => put({ papers: 'yes' })} />
              <Choice name="papers" label={t('s.papersNo')} body={t('s.papersNoBody')} checked={start.papers === 'none'} onChange={() => put({ papers: 'none' })} /></fieldset>
          </>}
          {step === 2 && <>
            <h2 className="text-2xl font-bold">{t('s.q3')}</h2>
            <Card className="space-y-5 !p-5"><AyuCard /><Points good title={t('s.can')} items={['s.can1', 's.can2', 's.can3']} /><Points good={false} title={t('s.cannot')} items={['s.cannot1', 's.cannot2']} /></Card>
            <p className="text-soft"><Term k="navigator" /> · <Term k="passport" /></p>
          </>}
          <Note k={step === 2 ? 'target' : 's.saved'} />
        </motion.div>
      </AnimatePresence>
    </Screen>
  );
}
