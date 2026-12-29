import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { append, derive, has, milestone } from './clock';
import { eventsUntil, nextScripted, sideEvent } from './scripts';
import type { Actor, CaseEvent, Holder, Payment, PersonId, Role, Site, Stage } from './types';
import type { CopyKey } from '@/data/copy';

export type ShareKey = 'clock' | 'cost' | 'messages' | 'results';
export type Who = 'rina' | 'nadia';
export interface Question { id: string; text: string; done: boolean }
export interface Message { id: string; from: 'me' | 'ayu' | 'nadia'; text: string; key?: CopyKey }
export interface Appointment { id: string; titleKey: CopyKey; doctor?: string; place: string; day: number; time: string }
export interface Slot { day: number; time: string }
export type CheckItem = 'papers' | 'transport' | 'companion' | 'bring' | 'contact';
export type MissReason = 'travel' | 'company' | 'cost' | 'unwell' | 'other';

export interface PersonState {
  events: CaseEvent[];
  payment: Payment;
  kenal: { step: number; answers: Record<string, string>; reminder: string | null };
  start: { step: number; whom: 'self' | 'other' | null; consent: boolean; finding: string[]; story: string; papers: 'yes' | 'none' | null; firstExam: string | null };
  docs: string[];
  coverSeen: boolean;
  questions: Question[];
  city: string;
  placeSeen: boolean;
  slot: Slot | null;
  checklist: Partial<Record<CheckItem, { done: boolean; who: Who }>>;
  companion: 'none' | 'accepted' | 'declined';
  missReason: MissReason | null;
  sharing: { active: boolean } & Record<ShareKey, boolean>;
  log: { day: number; key: CopyKey }[];
  messages: Message[];
  appointments: Appointment[];
  insuranceCard: boolean;
  heardFrom: string | null;
  circle: boolean;
}

export const freshPerson = (): PersonState => ({
  events: [], payment: 'insurance',
  kenal: { step: 0, answers: {}, reminder: null },
  start: { step: 0, whom: null, consent: false, finding: [], story: '', papers: null, firstExam: null },
  docs: [], coverSeen: false, questions: [], city: '', placeSeen: false, slot: null, checklist: {},
  companion: 'none', missReason: null,
  sharing: { active: false, clock: true, cost: true, messages: true, results: false },
  log: [], messages: [], appointments: [], insuranceCard: false, heardFrom: null, circle: false,
});

export interface Data {
  role: Role | null;
  lang: 'id' | 'en';
  largeText: boolean;
  offline: boolean;
  panelOpen: boolean;
  lastDemo: number | null;
  people: Record<PersonId, PersonState>;
}
const initial = (): Data => ({
  role: null, lang: 'id', largeText: false, offline: false, panelOpen: true, lastDemo: null,
  people: { maya: freshPerson(), rina: freshPerson(), siti: freshPerson() },
});

interface Actions {
  set: (patch: Partial<Data>) => void;
  patch: (p: PersonId, patch: Partial<PersonState> | ((s: PersonState) => Partial<PersonState>)) => void;
  /** Adds the next scripted event. With a stage, only if that stage is the next one. */
  step: (p: PersonId, only?: Stage) => boolean;
  /** Replays the sample story up to a stage, with the answers a person would have given by then. */
  jump: (p: PersonId, stage: Stage) => void;
  side: (p: PersonId, stage: Stage, patch: { reason: CopyKey; by: Actor; holderAfter?: Holder; site?: Site; day?: number }) => void;
  /** Ends a delay and gives the case back to the holder it had before. */
  resolve: (p: PersonId, by: Actor) => void;
  setPayment: (p: PersonId, payment: Payment) => void;
  bookSlot: (p: PersonId, slot: Slot) => void;
  enter: (role: Role) => void;
  reset: () => void;
}

/** Browsers may block storage. The app then simply forgets between visits. */
const memory = new Map<string, string>();
const safe: StateStorage = {
  getItem: (k) => { try { return localStorage.getItem(k); } catch { return memory.get(k) ?? null; } },
  setItem: (k, v) => { try { localStorage.setItem(k, v); } catch { memory.set(k, v); } },
  removeItem: (k) => { try { localStorage.removeItem(k); } catch { memory.delete(k); } },
};

export const sampleQuestions = (lang: 'id' | 'en') => (lang === 'id'
  ? ['Apa saja pilihan saya, dan apa bedanya?', 'Bagian mana yang bisa dilakukan dekat rumah?']
  : ['What are my options, and how do they differ?', 'Which parts can be done near home?']
).map((text, i): Question => ({ id: `q${i}`, text, done: false }));

/** What the person would already have filled in once a stage is reached. */
function filled(p: PersonId, events: CaseEvent[], lang: 'id' | 'en', payment: Payment): PersonState {
  const base = freshPerson();
  const at = (s: Stage) => has(events, s);
  const first = eventsUntil(p, 'treatmentStarted', payment).at(-1)!;
  return {
    ...base, events, payment,
    start: { ...base.start, step: at('opened') ? 4 : 0, whom: 'self', papers: p === 'rina' ? 'yes' : 'none', finding: ['lump'] },
    docs: at('papersSent') ? ['usg', 'lab', 'letter'] : [],
    coverSeen: events.length > 1,
    questions: at('board') ? sampleQuestions(lang) : [],
    city: p === 'rina' ? 'lampung' : p === 'siti' ? 'bogor' : 'bogor',
    placeSeen: at('costSeen'),
    slot: at('payerApproved') || at('treatmentStarted') ? { day: first.day, time: '09.00' } : null,
    checklist: at('treatmentStarted')
      ? { papers: { done: true, who: 'rina' }, transport: { done: true, who: 'nadia' }, companion: { done: true, who: 'nadia' }, bring: { done: true, who: 'rina' }, contact: { done: true, who: 'rina' } }
      : {},
    sharing: { ...base.sharing, active: p === 'rina' && at('costSeen') },
    companion: at('stepRecovered') ? 'accepted' : 'none',
    missReason: at('stepRecovered') ? 'company' : null,
    log: p === 'rina' && at('costSeen') ? [{ day: 15, key: 'log.invited' }, { day: 15, key: 'log.viewedClock' }] : [],
    insuranceCard: at('payerApproved'),
  };
}

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => {
      const patch: Actions['patch'] = (p, change) =>
        set((s) => {
          const cur = s.people[p];
          return { people: { ...s.people, [p]: { ...cur, ...(typeof change === 'function' ? change(cur) : change) } } };
        });
      const push = (p: PersonId, e: CaseEvent) => {
        const cur = get().people[p];
        const events = append(cur.events, e, cur.payment);
        if (events === cur.events) return false;
        patch(p, { events });
        return true;
      };
      return {
        ...initial(),
        set: (v) => set(v),
        patch,
        step: (p, only) => {
          const cur = get().people[p];
          let next = nextScripted(p, cur.events, cur.payment);
          if (!next || (only && next.stage !== only)) return false;
          if (next.stage === 'payerApproved' && cur.slot) next = { ...next, reason: 'r.dateSet' };
          if (next.stage === 'treatmentStarted' && cur.slot) next = { ...next, day: cur.slot.day };
          return push(p, next);
        },
        jump: (p, stage) => {
          const { people, lang } = get();
          const payment = people[p].payment;
          const target = payment === 'direct' && stage === 'payerApproved' ? 'costSeen' : stage;
          patch(p, filled(p, eventsUntil(p, target, payment), lang, payment));
        },
        side: (p, stage, v) => {
          const { events } = get().people[p];
          if (!events.length) return;
          push(p, sideEvent(events, stage, { ...v, day: v.day ?? events.at(-1)!.day }));
        },
        resolve: (p, by) => {
          const { events } = get().people[p];
          if (derive(events)?.stage !== 'delayed') return;
          const before = events.findLast((e) => e.stage !== 'delayed')!;
          push(p, sideEvent(events, 'resolved', { by, reason: before.reason, holderAfter: before.holderAfter }));
        },
        setPayment: (p, payment) => {
          // The route is fixed once the cost plan has been seen, so that the log stays true.
          if (has(get().people[p].events, 'costSeen')) return;
          patch(p, { payment });
        },
        bookSlot: (p, slot) => {
          patch(p, { slot });
          const { events, payment } = get().people[p];
          const v = derive(events);
          if (!v || !v.holder || !has(events, 'costSeen') || has(events, 'treatmentStarted')) return;
          const waiting = payment !== 'direct' && !has(events, 'payerApproved');
          push(p, sideEvent(events, 'slotBooked', { by: 'patient', reason: waiting ? 'r.slotHeld' : 'r.dateSet' }));
        },
        enter: (role) => {
          const { people, jump } = get();
          // These roles only make sense once Rina has a case.
          if (role === 'nadia' && !people.rina.sharing.active && !milestone(people.rina.events)) jump('rina', 'costSeen');
          if (role === 'ayu' && !people.rina.events.length) jump('rina', 'papersSent');
          if (role === 'doctor' && !people.rina.events.length) jump('rina', 'fileReady');
          set({ role });
        },
        reset: () => set({ ...initial(), lang: get().lang, largeText: get().largeText }),
      };
    },
    {
      name: 'mycare-concept', version: 1, storage: createJSONStorage(() => safe),
      partialize: ({ role, lang, largeText, offline, panelOpen, lastDemo, people }) => ({ role, lang, largeText, offline, panelOpen, lastDemo, people }),
    },
  ),
);

export const personOf = (role: Role | null): PersonId => (role === 'maya' || role === 'siti' ? role : 'rina');
export function usePerson() {
  const id = useStore((s) => personOf(s.role));
  const state = useStore((s) => s.people[id]);
  return { id, ...state, view: derive(state.events) };
}
