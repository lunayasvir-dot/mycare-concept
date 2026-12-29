import { Bell, Share2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { usePerson, useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Button, Card, Choice, Enter, Note, ProgressLine, Sheet, useOutside } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

const questions = ['q1', 'q2', 'q3', 'q4', 'q5'] as const;
const opts = ['a', 'b', 'c'] as const;

export function tipsFor(a: Record<string, string>): string[] {
  const change = a.q1 === 'a' || a.q1 === 'c';
  const out: string[] = [];
  if (change) out.push('change');
  if (a.q3 === 'a') out.push('family');
  if (!change && a.q4 !== 'a') out.push('check');
  if (a.q5 !== 'a' && out.length < 3) out.push('move');
  if (out.length < 2) out.push('know');
  if (out.length < 2) out.push('check');
  return out.slice(0, 3);
}

export function Kenal() {
  const t = useT();
  const nav = useNavigate();
  const { id, kenal, start, events } = usePerson();
  const patch = useStore((s) => s.patch);
  const outside = useOutside();
  const [remind, setRemind] = useState(false);
  const { step, answers } = kenal;
  const go = (n: number) => patch(id, { kenal: { ...kenal, step: n } });
  const change = answers.q1 === 'a' || answers.q1 === 'c';
  const last = step >= questions.length;

  const toCare = () => {
    if (change && !start.finding.length) patch(id, { start: { ...start, finding: ['lump'] } });
    nav(events.length ? '/app/berkas' : '/app/mulai');
  };
  const back = step > 0 ? () => go(step - 1) : undefined;

  if (last) {
    return (
      <Screen title={t('door.know')} chapter={1} onBack={back} footer={change
        ? <><Button onClick={toCare}>{t('door.start')}</Button><Button kind="quiet" onClick={() => outside('k.shareBody')}><Share2 aria-hidden className="size-5" />{t('k.share')}</Button></>
        : <><Button onClick={() => setRemind(true)}><Bell aria-hidden className="size-5" />{t('k.remind')}</Button><Button kind="secondary" onClick={() => outside('k.shareBody')}><Share2 aria-hidden className="size-5" />{t('k.share')}</Button></>}>
        <div><h2 className="text-2xl font-bold">{t('k.tipsTitle')}</h2><p className="mt-1 text-soft">{t('k.tipsIntro')}</p></div>
        {kenal.reminder && <Card tone="green"><p className="font-semibold text-green-text">{t('k.reminded', { when: t(kenal.reminder as CopyKey) })}</p><p>{t('k.remindedBody')}</p></Card>}
        {tipsFor(answers).map((k, i) => <Enter key={k} i={i}><Card><h3 className="text-lg font-bold">{t(`k.t.${k}` as CopyKey)}</h3><p className="mt-1">{t(`k.t.${k}Body` as CopyKey)}</p></Card></Enter>)}
        {change && <p className="font-medium">{t('k.actChange')}</p>}
        <Note k="reviewNote" />
        <Button kind="quiet" onClick={() => patch(id, { kenal: { step: 0, answers: {}, reminder: kenal.reminder } })}>{t('k.again')}</Button>
        <Sheet open={remind} onClose={() => setRemind(false)} title={t('k.remindTitle')}>
          {(['k.r1', 'k.r2', 'k.r3'] as const).map((k) => <Button key={k} kind="secondary" onClick={() => { patch(id, { kenal: { ...kenal, reminder: k } }); setRemind(false); }}>{t(k)}</Button>)}
        </Sheet>
      </Screen>
    );
  }
  const q = questions[step];
  return (
    <Screen title={t('door.know')} chapter={1} onBack={back} footer={<Button disabled={!answers[q]} onClick={() => go(step === 0 && answers.q1 === 'b' ? 2 : step + 1)}>{step === 4 ? t('k.seeTips') : t('next')}</Button>}>
      <ProgressLine at={step + 1} of={5} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.fieldset key={q} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
          <p className="text-soft">{t('k.count', { n: step + 1 })}</p>
          <legend className="contents"><span className="mt-1 mb-5 block text-2xl leading-snug font-bold">{t(`k.${q}`)}</span></legend>
          <div className="space-y-3">
            {opts.map((o) => <Choice key={o} name={q} label={t(`k.${q}${o}`)} checked={answers[q] === o} onChange={() => patch(id, { kenal: { ...kenal, answers: { ...answers, [q]: o, ...(q === 'q1' && o === 'b' ? { q2: 'c' } : {}) } } })} />)}
          </div>
        </motion.fieldset>
      </AnimatePresence>
      <Note k="k.private" />
    </Screen>
  );
}
