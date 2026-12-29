import type { CopyKey } from '@/data/copy';
import type { Actor, Holder, Site, Status, Chapter } from '@/core/types';

export const holderKey: Record<Holder, CopyKey> = { patient: 'holderPatient', partner: 'holderPartner', mayapada: 'holderMayapada', payer: 'holderPayer' };
export const holderLabel = (h: Holder | null, own = false): CopyKey => (h === null ? 'holderNone' : own && h === 'patient' ? 'holderYou' : holderKey[h]);
export const siteKey: Record<Site, CopyKey> = { lampung: 'siteLampung', bogor: 'siteBogor', jaksel: 'siteJaksel', online: 'siteOnline', chosen: 'siteChosen' };
export const siteShort: Record<Site, CopyKey> = { lampung: 'shortLampung', bogor: 'shortBogor', jaksel: 'shortJaksel', online: 'shortOnline', chosen: 'shortChosen' };
export const actorKey: Record<Actor, CopyKey> = { patient: 'byPatient', ayu: 'byAyu', ai: 'byAi', partnerDoctor: 'byPartnerDoctor', drBudi: 'byDrBudi', payer: 'byPayer', team: 'byTeam', family: 'byFamily' };
export const chapterKey = (c: Chapter) => `ch${c}` as CopyKey;
export const chapterQuestion = (c: Chapter) => `chq${c}` as CopyKey;
export const statusKey: Record<Status, CopyKey> = { ok: 'st.ok', waiting: 'st.waiting', urgent: 'st.urgent', done: 'st.done' };
