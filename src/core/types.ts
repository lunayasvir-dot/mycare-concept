import type { CopyKey } from '@/data/copy';

export type Holder = 'patient' | 'partner' | 'mayapada' | 'payer';

export type Stage =
  | 'opened' | 'papersSent' | 'fileReady' | 'testDay' | 'diagnosisConfirmed' | 'resultDiscussed'
  | 'board' | 'planSigned' | 'costSeen' | 'payerApproved' | 'slotBooked' | 'treatmentStarted'
  | 'stepMissed' | 'stepRecovered' | 'completed'
  // Things that can happen at any moment without moving the plan forward.
  | 'delayed' | 'resolved' | 'hospitalChanged' | 'secondOpinion';

export type Site = 'lampung' | 'bogor' | 'jaksel' | 'online' | 'chosen';
export type Actor = 'patient' | 'ayu' | 'ai' | 'partnerDoctor' | 'drBudi' | 'payer' | 'team' | 'family';

export interface CaseEvent {
  id: string;
  caseId: string;
  day: number;
  stage: Stage;
  /** null only when the journey is completed. */
  holderAfter: Holder | null;
  /** Copy key for one sentence that explains the wait. */
  reason: CopyKey;
  site: Site;
  by: Actor;
}

export type Payment = 'jkn' | 'jknPlus' | 'insurance' | 'direct';
export type PersonId = 'maya' | 'rina' | 'siti';
export type Role = PersonId | 'nadia' | 'ayu' | 'doctor';
export type Chapter = 1 | 2 | 3 | 4 | 5 | 6;
export type Status = 'ok' | 'waiting' | 'urgent' | 'done';
