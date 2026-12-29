import type { CopyKey } from '@/data/copy';
import { has, milestone } from './clock';
import type { PersonState } from './store';

export interface NextStep { label: CopyKey; to: string }

/** The single next action for a person. Home, the Passport and chapter endings all use this. */
export function nextStep(p: PersonState): NextStep {
  if (p.events.at(-1)?.reason === 'r.paperUnreadable') return { label: 'n.resend', to: '/app/berkas' };
  switch (milestone(p.events)) {
    case null: return { label: 'n.start', to: '/app/mulai' };
    case 'opened': return p.start.papers === 'none' && !p.start.firstExam ? { label: 'n.firstExam', to: '/app/periksa-pertama' } : { label: 'n.papers', to: '/app/berkas' };
    case 'papersSent': case 'testDay': return { label: 'n.seeCheck', to: '/app/berkas' };
    case 'fileReady': return p.questions.length ? { label: 'n.seeCheck', to: '/app/berkas' } : { label: 'n.questions', to: '/app/pertanyaan' };
    case 'diagnosisConfirmed': return { label: 'n.talk', to: '/app/berkas' };
    case 'resultDiscussed': return { label: 'n.board', to: '/app/rapat-dokter' };
    case 'board': return p.questions.length ? { label: 'n.sign', to: '/app/passport/keputusan' } : { label: 'n.questions', to: '/app/pertanyaan' };
    case 'planSigned': return p.placeSeen ? { label: 'n.cost', to: '/app/biaya' } : { label: 'n.place', to: '/app/lokasi' };
    case 'costSeen': case 'payerApproved': return p.slot ? { label: 'n.checklist', to: '/app/persiapan' } : { label: 'n.slot', to: '/app/jadwal' };
    case 'stepMissed': return { label: 'n.rearrange', to: '/app/atur-lagi' };
    case 'completed': return { label: 'n.followup', to: '/app/lanjut' };
    default: return has(p.events, 'treatmentStarted') ? { label: 'n.visits', to: '/app/perawatan' } : { label: 'n.start', to: '/app/mulai' };
  }
}

export interface Visit { n: number; day: number; state: 'done' | 'missed' | 'next' | 'later' }
/** Sample visits. A missed visit gets its new date only after it is rebooked. */
export function visits(p: PersonState, person: string): Visit[] {
  const first = p.events.find((e) => e.stage === 'treatmentStarted')?.day ?? p.slot?.day ?? 31;
  const plan = person === 'rina' ? [first, 52, 88, 130, 170] : [first, 60, 95, 130, 158];
  const day = p.events.at(-1)?.day ?? 0;
  const missed = p.events.at(-1)?.stage === 'stepMissed' || (has(p.events, 'stepMissed') && !has(p.events, 'stepRecovered'));
  if (person === 'rina' && has(p.events, 'stepRecovered')) plan[1] = rebookedDay;
  const started = has(p.events, 'treatmentStarted');
  let found = false;
  return plan.map((d, i): Visit => {
    if (missed && i === 1) { found = true; return { n: 2, day: d, state: 'missed' }; }
    if (started && d <= day) return { n: i + 1, day: d, state: 'done' };
    if (!found) { found = true; return { n: i + 1, day: d, state: 'next' }; }
    return { n: i + 1, day: d, state: 'later' };
  });
}
export const nextVisit = (p: PersonState, person: string) => visits(p, person).find((v) => v.state === 'next' || v.state === 'missed') ?? null;
/** The new date after a missed visit. */
export const rebookedDay = 57;
/** The first follow-up check after the plan is completed. */
export const followUpDay = 290;
