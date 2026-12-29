import { Car, Check, CreditCard, HeartOff, Lock, MessageCircle, Wallet } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { dateOf, derive, has, resultOpen } from '@/core/clock';
import { nextVisit } from '@/core/nextStep';
import { useStore } from '@/core/store';
import { useDate, useT } from '@/data/copy';
import { ClockRing } from '@/ui/ClockRing';
import { Card, Row, Rows, SampleTag } from '@/ui/kit';
import { holderLabel } from '@/ui/labels';
import { useUI } from '@/ui/uiStore';

const Fade = ({ children }: { children: ReactNode }) => <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>{children}</motion.div>;

/** Nadia's own phone. It reads Rina's events, limited to what Rina allows at this moment. */
export function NadiaPhone() {
  const t = useT();
  const date = useDate();
  const rina = useStore((s) => s.people.rina);
  const patch = useStore((s) => s.patch);
  const say = useUI((s) => s.say);
  const { sharing } = rina;
  const view = derive(rina.events);
  const on = sharing.active && view;
  const visit = nextVisit(rina, 'rina');
  const took = rina.checklist.transport?.who === 'nadia' && rina.checklist.transport.done;
  const arrange = () => patch('rina', { checklist: { ...rina.checklist, transport: { done: true, who: 'nadia' }, companion: { done: true, who: 'nadia' } } });
  const costKey = rina.payment === 'direct' ? 'c.directOk' : has(rina.events, 'payerApproved') ? 'c.approved' : view?.reason === 'r.approvalLate' ? 'c.late' : has(rina.events, 'costSeen') ? 'c.waiting' : 'c.none';
  const ok = <span className="grid size-8 place-items-center rounded-full bg-button-green text-white"><Check aria-hidden className="size-5" /></span>;
  return (
    <div className="flex h-full flex-col" data-testid="nadia">
      <header className="on-blue shrink-0 bg-green-text px-5 pt-5 pb-5 text-white"><p>Nadia</p><h1 tabIndex={-1} className="text-2xl font-bold">{t('nd.title')}</h1></header>
      <div className="min-h-0 flex-1 overflow-y-auto bg-paper p-5 focus-visible:-outline-offset-3" tabIndex={0} role="region" aria-label={t('nd.title')}>
        {!on ? <div className="py-14 text-center"><HeartOff aria-hidden className="mx-auto mb-4 size-10 text-soft" /><h2 className="text-xl font-bold">{t('nd.none')}</h2><p className="mt-2 text-soft">{t('nd.noneB')}</p></div> : (
          <div className="space-y-5"><AnimatePresence mode="popLayout" initial={false}>
            {sharing.clock ? <Fade key="clock"><Card className="flex items-center gap-4"><ClockRing view={view} size={112} tone="green" /><div><p className="text-soft">{t('heldBy')}</p><p className="text-xl font-bold" data-testid="nadia-holder">{view.holder === 'patient' ? t('nd.askMom') : t(holderLabel(view.holder))}</p><p className="mt-1 leading-snug">{t(view.reason)}</p></div></Card></Fade> : <Fade key="noclock"><Card tone="grey"><p>{t('nd.clockOff')}</p></Card></Fade>}
            {sharing.results ? <Fade key="results"><Card tone="green"><h2 className="font-bold text-green-text">{t('nd.results')}</h2><p className="mt-1" data-testid="nadia-results">{t(resultOpen(rina.events) ? 'nd.resultsOn' : 'nd.resultsWait')}</p>{resultOpen(rina.events) && <p className="mt-2">{t('p.resultBody')}</p>}</Card></Fade>
              : <Fade key="lock"><Card tone="grey"><p className="flex gap-3"><Lock aria-hidden className="size-5 shrink-0" />{t('nd.private')}</p></Card></Fade>}
            <Fade key="tasks"><h2 className="mb-2 text-lg font-bold">{t('nd.today')}</h2>
              <Rows>
                {sharing.cost && <Row icon={CreditCard} tone="green" title={t(rina.insuranceCard ? 'nd.cardDone' : 'nd.card')} onClick={rina.insuranceCard ? undefined : () => patch('rina', { insuranceCard: true })} end={rina.insuranceCard ? ok : undefined} />}
                {sharing.clock && !view.completed && <Row icon={Car} tone="green" title={t('nd.visit')} body={took ? t('nd.took') : visit && (rina.slot || has(rina.events, 'treatmentStarted')) ? date(dateOf(visit.day), true) : t('nd.visitB')} onClick={took ? undefined : arrange} end={took ? ok : undefined} />}
                {sharing.messages && <Row icon={MessageCircle} tone="green" title={t('nd.msg')} onClick={() => { patch('rina', (s) => ({ messages: [...s.messages, { id: `n${Date.now()}`, from: 'nadia', text: '', key: 'nd.sample' }] })); say(t('nd.msgOn')); }} />}
              </Rows></Fade>
            {sharing.cost && <Fade key="cost"><Card><p className="flex items-center gap-2 font-bold"><Wallet aria-hidden className="size-5 text-green-text" />{t('nd.cost')}</p><p className="mt-1">{t(costKey)}</p></Card></Fade>}
          </AnimatePresence><SampleTag /></div>)}
      </div>
    </div>
  );
}
