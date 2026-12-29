import { describe, expect, it } from 'vitest';
import { append, derive, has, refusal, resultOpen, stamps } from './clock';
import { nextStep, visits } from './nextStep';
import { eventsUntil, nextScripted, sampleCases, script, sideEvent } from './scripts';
import { freshPerson, useStore } from './store';
import type { CaseEvent, PersonId } from './types';

const replay = (p: PersonId, payment: 'insurance' | 'direct' = 'insurance') => {
  let list: CaseEvent[] = [];
  for (let e = nextScripted(p, list, payment); e; e = nextScripted(p, list, payment)) list = append(list, e, payment);
  return list;
};

describe('scripts', () => {
  it('follows Rina’s table', () => {
    const table = [[0, 'patient'], [2, 'mayapada'], [5, 'partner'], [8, 'mayapada'], [12, 'partner'], [14, 'mayapada'], [15, 'payer'], [24, 'partner'], [31, 'partner'], [52, 'mayapada'], [53, 'partner'], [200, null]];
    expect(replay('rina').filter((e) => e.stage !== 'resultDiscussed').map((e) => [e.day, e.holderAfter])).toEqual(table);
  });
  it('follows Siti’s days and stamps every move between hospitals', () => {
    const list = replay('siti');
    expect(list.filter((e) => e.stage !== 'resultDiscussed').map((e) => e.day)).toEqual([0, 7, 9, 12, 14, 15, 22, 32, 180]);
    expect(stamps(list).filter((s) => s.kind === 'move').map((s) => [s.from, s.site])).toEqual([['bogor', 'jaksel'], ['jaksel', 'bogor'], ['bogor', 'jaksel'], ['jaksel', 'bogor']]);
  });
  it.each(['rina', 'siti', 'maya'] as const)('%s always has one holder and a reason, and days never go back', (p) => {
    const list = replay(p);
    list.forEach((_, i) => {
      const v = derive(list.slice(0, i + 1))!;
      expect(v.completed ? v.holder === null : v.holder !== null).toBe(true);
      expect(v.reason).toBeTruthy();
      if (i) expect(list[i].day).toBeGreaterThanOrEqual(list[i - 1].day);
    });
  });
  it('sample cases have a holder', () => sampleCases.forEach((c) => expect(derive(c.events)!.holder).toBeTruthy()));
});

describe('rules', () => {
  const start = script('rina').find((e) => e.stage === 'treatmentStarted')!;
  it('moves an earlier day up to today', () => {
    const list = append(eventsUntil('rina', 'board'), sideEvent(eventsUntil('rina', 'board'), 'delayed', { reason: 'r.partnerLate', by: 'ayu', day: 3 }), 'insurance');
    expect(list.at(-1)!.day).toBe(12);
  });
  it('lets only a doctor confirm a diagnosis', () => {
    const list = eventsUntil('rina', 'fileReady');
    const e = script('rina').find((x) => x.stage === 'diagnosisConfirmed')!;
    for (const by of ['ai', 'ayu', 'patient', 'family'] as const) expect(append(list, { ...e, by }, 'insurance')).toBe(list);
    expect(has(append(list, e, 'insurance'), 'diagnosisConfirmed')).toBe(true);
  });
  it('blocks treatment until cost is seen and the payer approves', () => {
    expect(refusal(eventsUntil('rina', 'planSigned'), start, 'insurance')).toBe('needsCost');
    expect(refusal(eventsUntil('rina', 'planSigned'), start, 'direct')).toBe('needsCost');
    expect(refusal(eventsUntil('rina', 'costSeen'), start, 'insurance')).toBe('needsPayer');
    expect(refusal(eventsUntil('rina', 'costSeen'), start, 'direct')).toBeNull();
    expect(refusal(eventsUntil('rina', 'payerApproved'), start, 'insurance')).toBeNull();
  });
  it('never waits for a payer when the patient pays directly', () => expect(replay('rina', 'direct').some((e) => e.holderAfter === 'payer')).toBe(false));
  it('keeps the result closed until the doctor has talked', () => {
    expect(resultOpen(eventsUntil('rina', 'diagnosisConfirmed'))).toBe(false);
    expect(resultOpen(eventsUntil('rina', 'resultDiscussed'))).toBe(true);
  });
  it('accepts nothing after completion', () => expect(refusal(replay('rina'), start, 'insurance')).toBe('completed'));
});

describe('store', () => {
  it('returns the case to the earlier holder after a delay', () => {
    const s = useStore.getState();
    s.jump('rina', 'fileReady');
    s.side('rina', 'delayed', { reason: 'r.partnerLate', by: 'ayu', holderAfter: 'mayapada' });
    expect(derive(useStore.getState().people.rina.events)!.holder).toBe('mayapada');
    s.resolve('rina', 'ayu');
    expect(derive(useStore.getState().people.rina.events)).toMatchObject({ holder: 'partner', reason: 'r.partnerReviews' });
  });
  it('explains the wait after a slot is booked', () => {
    const s = useStore.getState();
    s.jump('rina', 'costSeen');
    s.bookSlot('rina', { day: 32, time: '11.00' });
    expect(derive(useStore.getState().people.rina.events)).toMatchObject({ holder: 'payer', reason: 'r.slotHeld' });
    s.step('rina'); s.step('rina');
    expect(derive(useStore.getState().people.rina.events)).toMatchObject({ day: 32, stage: 'treatmentStarted' });
  });
  it('always offers a next step and shares nothing by default', () => {
    for (const e of script('rina')) expect(nextStep({ ...freshPerson(), events: eventsUntil('rina', e.stage) }).to).toMatch(/^\/app/);
    expect(freshPerson().sharing).toMatchObject({ active: false, results: false });
    expect(visits({ ...freshPerson(), events: eventsUntil('rina', 'stepMissed') }, 'rina')[1].state).toBe('missed');
  });
});
