import type { CaseEvent, Chapter, Holder, Payment, Site, Stage, Status } from './types';
import type { CopyKey } from '@/data/copy';

/** Everything a screen may show about a case. Always computed from the event list. */
export interface CaseView {
  day: number;
  holder: Holder | null;
  reason: CopyKey;
  stage: Stage;
  site: Site;
  completed: boolean;
  chapter: Chapter;
  status: Status;
  last: CaseEvent;
}

const doctors = new Set(['partnerDoctor', 'drBudi']);
const sideStages = new Set<Stage>(['delayed', 'resolved', 'hospitalChanged', 'secondOpinion', 'slotBooked']);

export const has = (events: CaseEvent[], stage: Stage) => events.some((e) => e.stage === stage);

/** The last event that moved the plan forward, ignoring side events. */
export function milestone(events: CaseEvent[]): Stage | null {
  for (let i = events.length - 1; i >= 0; i--) if (!sideStages.has(events[i].stage)) return events[i].stage;
  return null;
}

export type Refusal = 'notOpened' | 'alreadyOpened' | 'completed' | 'needsDoctor' | 'needsCost' | 'needsPayer' | 'needsHolder';

export function refusal(events: CaseEvent[], next: Pick<CaseEvent, 'stage' | 'by' | 'holderAfter'>, payment: Payment): Refusal | null {
  if (next.stage === 'opened') return events.length ? 'alreadyOpened' : null;
  if (!events.length) return 'notOpened';
  if (has(events, 'completed')) return 'completed';
  if (next.stage === 'diagnosisConfirmed' && !doctors.has(next.by)) return 'needsDoctor';
  if (next.stage === 'treatmentStarted') {
    if (!has(events, 'costSeen')) return 'needsCost';
    if (payment !== 'direct' && !has(events, 'payerApproved')) return 'needsPayer';
  }
  if (next.stage !== 'completed' && next.holderAfter === null) return 'needsHolder';
  return null;
}

/** Adds an event, or returns the same list when a rule refuses it. The day can only move forward. */
export function append(events: CaseEvent[], next: CaseEvent, payment: Payment): CaseEvent[] {
  if (refusal(events, next, payment)) return events;
  const lastDay = events.at(-1)?.day ?? 0;
  return [...events, { ...next, day: Math.max(lastDay, next.day) }];
}

function chapterOf(events: CaseEvent[]): Chapter {
  if (has(events, 'completed')) return 6;
  if (has(events, 'treatmentStarted')) return 5;
  if (has(events, 'planSigned')) return 4;
  return 3;
}

function statusOf(events: CaseEvent[], last: CaseEvent): Status {
  if (last.stage === 'completed') return 'done';
  if (last.stage === 'stepMissed') return 'urgent';
  if (last.stage === 'delayed' || last.holderAfter === 'payer') return 'waiting';
  return events.length ? 'ok' : 'waiting';
}

export function derive(events: CaseEvent[]): CaseView | null {
  const last = events.at(-1);
  if (!last) return null;
  return {
    day: last.day,
    holder: last.holderAfter,
    reason: last.reason,
    stage: last.stage,
    site: last.site,
    completed: last.stage === 'completed',
    chapter: chapterOf(events),
    status: statusOf(events, last),
    last,
  };
}

/** The test result stays closed until a doctor has talked about it with the patient. */
export const resultOpen = (events: CaseEvent[]) => has(events, 'resultDiscussed');

export interface Stamp {
  id: string;
  kind: 'stage' | 'move';
  stage: Stage;
  from?: Site;
  site: Site;
  day: number | null;
}

const stampStages: Stage[] = ['opened', 'fileReady', 'diagnosisConfirmed', 'board', 'planSigned', 'treatmentStarted', 'completed'];

/** One stamp for each handover, one for each move between hospitals, and outlines for those still to come. */
export function stamps(events: CaseEvent[], skip: Stage[] = []): Stamp[] {
  const out: Stamp[] = [];
  let place: Site | null = null;
  for (const e of events) {
    if (e.site !== 'online') {
      if (place && place !== e.site) out.push({ id: `move-${e.id}`, kind: 'move', stage: e.stage, from: place, site: e.site, day: e.day });
      place = e.site;
    }
    if (stampStages.includes(e.stage)) out.push({ id: e.id, kind: 'stage', stage: e.stage, site: e.site, day: e.day });
  }
  for (const stage of stampStages) {
    if (!skip.includes(stage) && !has(events, stage)) out.push({ id: `todo-${stage}`, kind: 'stage', stage, site: place ?? 'lampung', day: null });
  }
  return out;
}

/** Day 0 is Monday 4 January 2027 in the sample data. */
export function dateOf(day: number): Date {
  return new Date(2027, 0, 4 + day);
}
