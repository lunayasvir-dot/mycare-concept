import { append, has } from './clock';
import type { Actor, CaseEvent, Holder, Payment, PersonId, Site, Stage } from './types';
import type { CopyKey } from '@/data/copy';

export const caseIds: Record<PersonId, string> = { rina: 'MYP-ONC-0001', siti: 'MYP-ONC-0002', maya: 'MYP-ONC-0006' };

type Row = [day: number, stage: Stage, holder: Holder | null, reason: CopyKey, site: Site, by: Actor];

const rina: Row[] = [
  [0, 'opened', 'patient', 'r.waitPapers', 'lampung', 'patient'],
  [2, 'papersSent', 'mayapada', 'r.ayuChecks', 'lampung', 'patient'],
  [5, 'fileReady', 'partner', 'r.partnerReviews', 'lampung', 'ayu'],
  [8, 'diagnosisConfirmed', 'mayapada', 'r.inLine', 'lampung', 'partnerDoctor'],
  [8, 'resultDiscussed', 'mayapada', 'r.inLine', 'lampung', 'partnerDoctor'],
  [12, 'board', 'partner', 'r.explainOptions', 'online', 'drBudi'],
  [14, 'planSigned', 'mayapada', 'r.costPrepared', 'lampung', 'partnerDoctor'],
  [15, 'costSeen', 'payer', 'r.approvalPending', 'lampung', 'patient'],
  [24, 'payerApproved', 'partner', 'r.dateBeingSet', 'lampung', 'payer'],
  [31, 'treatmentStarted', 'partner', 'r.underWay', 'lampung', 'partnerDoctor'],
  [52, 'stepMissed', 'mayapada', 'r.ayuCalls', 'lampung', 'team'],
  [53, 'stepRecovered', 'partner', 'r.nextVisitSet', 'lampung', 'ayu'],
  [200, 'completed', null, 'r.completed', 'lampung', 'partnerDoctor'],
];

const siti: Row[] = [
  [0, 'opened', 'mayapada', 'r.testDayPrepared', 'bogor', 'patient'],
  [7, 'testDay', 'mayapada', 'r.resultsReviewed', 'jaksel', 'team'],
  [9, 'diagnosisConfirmed', 'mayapada', 'r.inLine', 'bogor', 'drBudi'],
  [9, 'resultDiscussed', 'mayapada', 'r.inLine', 'bogor', 'drBudi'],
  [12, 'board', 'mayapada', 'r.explainOptions', 'online', 'drBudi'],
  [14, 'planSigned', 'mayapada', 'r.costPrepared', 'bogor', 'drBudi'],
  [15, 'costSeen', 'payer', 'r.approvalPending', 'bogor', 'patient'],
  [22, 'payerApproved', 'mayapada', 'r.dateBeingSet', 'bogor', 'payer'],
  [32, 'treatmentStarted', 'mayapada', 'r.underWay', 'jaksel', 'drBudi'],
  [180, 'completed', null, 'r.completed', 'bogor', 'drBudi'],
];

const maya: Row[] = siti.map((r) => [r[0], r[1], r[2], r[3], r[4] === 'online' ? 'online' : 'jaksel', r[5]]);
const rows: Record<PersonId, Row[]> = { rina, siti, maya };

export function script(person: PersonId, payment: Payment = 'insurance'): CaseEvent[] {
  const caseId = caseIds[person];
  const events = rows[person].map(([day, stage, holderAfter, reason, site, by]): CaseEvent => ({
    id: `${person}-${stage}`, caseId, day, stage, holderAfter, reason, site, by,
  }));
  if (payment !== 'direct') return events;
  // Paying directly has no approval step, so nobody waits for a payer.
  const setter = person === 'rina' ? 'partner' : 'mayapada';
  return events
    .filter((e) => e.stage !== 'payerApproved')
    .map((e) => (e.stage === 'costSeen' ? { ...e, holderAfter: setter, reason: 'r.dateBeingSet' } : e));
}

/** The next scripted event that has not happened yet. */
export function nextScripted(person: PersonId, events: CaseEvent[], payment: Payment): CaseEvent | null {
  const list = script(person, payment);
  let at = -1;
  list.forEach((e, i) => { if (has(events, e.stage)) at = i; });
  return list[at + 1] ?? null;
}

/** Builds the event list up to and including a stage. */
export function eventsUntil(person: PersonId, stage: Stage, payment: Payment = 'insurance'): CaseEvent[] {
  const out: CaseEvent[] = [];
  for (const e of script(person, payment)) {
    out.push(e);
    if (e.stage === stage) break;
  }
  return out;
}

export function sideEvent(events: CaseEvent[], stage: Stage, patch: Partial<CaseEvent> & { reason: CopyKey; by: Actor }): CaseEvent {
  const last = events[events.length - 1];
  return { ...last, id: `${stage}-${events.length}`, stage, ...patch };
}

export const appendAll = (events: CaseEvent[], more: CaseEvent[], payment: Payment) =>
  more.reduce((list, e) => append(list, e, payment), events);

/** Three more sample cases, so that the desk looks like an ordinary day. */
function sample(caseId: string, base: Row[]): CaseEvent[] {
  return base.map(([day, stage, holderAfter, reason, site, by], i) => ({ id: `${caseId}-${i}`, caseId, day, stage, holderAfter, reason, site, by }));
}
export const sampleCases: { caseId: string; events: CaseEvent[] }[] = [
  { caseId: 'MYP-ONC-0003', events: sample('MYP-ONC-0003', [
    [0, 'opened', 'patient', 'r.waitPapers', 'lampung', 'patient'],
    [11, 'papersSent', 'mayapada', 'r.ayuChecks', 'lampung', 'patient'],
    [20, 'delayed', 'partner', 'r.scanMissing', 'lampung', 'ayu'],
  ]) },
  { caseId: 'MYP-ONC-0004', events: sample('MYP-ONC-0004', [
    ...siti.slice(0, 9),
    [64, 'stepMissed', 'mayapada', 'r.ayuCalls', 'jaksel', 'team'],
  ]) },
  { caseId: 'MYP-ONC-0005', events: sample('MYP-ONC-0005', rina.slice(0, 8).map((r) => [r[0] + (r[0] ? 4 : 0), r[1], r[2], r[3], r[4], r[5]] as Row)) },
];
