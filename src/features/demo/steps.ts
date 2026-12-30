import { eventsUntil } from '@/core/scripts';
import { freshPerson, useStore } from '@/core/store';
import type { Chapter, Role } from '@/core/types';

type Store = ReturnType<typeof useStore.getState>;
export interface Beat { at: number; run?: (s: Store) => void; path?: string }
export interface DemoStep { chapter: Chapter; role: Role; path: string; setup: (s: Store) => void; beats: Beat[]; length: number }

const clean = (s: Store) => { s.patch('rina', freshPerson()); s.patch('maya', freshPerson()); s.set({ offline: false }); };
const answer = (step: number, answers: Record<string, string>) => (s: Store) => s.patch('maya', (m) => ({ kenal: { ...m.kenal, step, answers } }));
const a1 = { q1: 'b', q2: 'c' }, a3 = { ...a1, q3: 'b' }, a4 = { ...a3, q4: 'c' }, a5 = { ...a4, q5: 'b' };
const start = (v: Partial<Store['people']['rina']['start']>) => (s: Store) => s.patch('rina', (r) => ({ start: { ...r.start, ...v } }));

/** Ten short scenes. Each one first builds its own state, so any link can be opened directly. */
export const demoSteps: DemoStep[] = [
  { role: 'maya', path: '/app', chapter: 1, length: 20000, setup: clean, beats: [
    { at: 3200, path: '/app/kenal' }, { at: 4800, run: answer(0, a1) }, { at: 6300, run: answer(2, a1) }, { at: 8000, run: answer(2, a3) }, { at: 9200, run: answer(3, a3) }, { at: 10600, run: answer(3, a4) }, { at: 11800, run: answer(4, a4) }, { at: 13000, run: answer(4, a5) }, { at: 14200, run: answer(5, a5) },
    { at: 17200, run: (s) => s.patch('maya', (m) => ({ kenal: { ...m.kenal, reminder: 'k.r1' } })) },
  ] },
  { role: 'rina', path: '/app/mulai', chapter: 2, length: 18000, setup: clean, beats: [
    { at: 1600, run: start({ whom: 'self' }) }, { at: 2800, run: start({ step: 1 }) }, { at: 4300, run: start({ finding: ['lump'], papers: 'yes' }) }, { at: 6200, run: start({ step: 2 }) },
    { at: 10000, run: (s) => s.step('rina', 'opened') }, { at: 13500, path: '/app/passport/status' }, { at: 14700, run: (s) => s.patch('rina', { coverSeen: true }) },
  ] },
  { role: 'rina', path: '/app/berkas', chapter: 3, length: 18000, setup: (s) => { clean(s); s.jump('rina', 'opened'); s.patch('rina', { docs: ['usg', 'lab', 'letter'] }); }, beats: [
    { at: 2500, run: (s) => s.step('rina', 'papersSent') }, { at: 7500, run: (s) => s.step('rina', 'fileReady') }, { at: 12500, run: (s) => s.step('rina', 'diagnosisConfirmed') },
  ] },
  { role: 'doctor', path: '/rapat', chapter: 3, length: 18000, setup: (s) => { clean(s); s.jump('rina', 'resultDiscussed'); }, beats: [{ at: 14500, run: (s) => s.step('rina', 'board') }] },
  { role: 'rina', path: '/app/lokasi', chapter: 4, length: 15000, setup: (s) => { clean(s); s.jump('rina', 'planSigned'); s.patch('rina', { city: 'bogor' }); }, beats: [{ at: 4500, run: (s) => s.patch('rina', { city: 'lampung' }) }] },
  { role: 'rina', path: '/app/biaya', chapter: 4, length: 17000, setup: (s) => { clean(s); s.jump('rina', 'planSigned'); s.patch('rina', { placeSeen: true }); }, beats: [{ at: 7000, run: (s) => s.step('rina', 'costSeen') }, { at: 12500, run: (s) => s.step('rina', 'payerApproved') }] },
  { role: 'rina', path: '/app/keluarga', chapter: 5, length: 18000, setup: (s) => { clean(s); s.jump('rina', 'costSeen'); s.patch('rina', { slot: null }); }, beats: [
    { at: 4500, run: (s) => s.patch('rina', (r) => ({ sharing: { ...r.sharing, results: true }, log: [{ day: 15, key: 'log.results' }, ...r.log] })) },
    { at: 9500, run: (s) => s.patch('rina', (r) => ({ sharing: { ...r.sharing, results: false }, log: [{ day: 15, key: 'log.results' }, ...r.log] })) },
    { at: 13500, run: (s) => s.step('rina', 'payerApproved') },
  ] },
  { role: 'rina', path: '/app', chapter: 5, length: 18000, setup: (s) => { clean(s); s.jump('rina', 'stepMissed'); }, beats: [
    { at: 5000, path: '/app/atur-lagi' }, { at: 7500, run: (s) => s.patch('rina', { missReason: 'company' }) }, { at: 12500, run: (s) => { s.patch('rina', { companion: 'accepted' }); s.step('rina', 'stepRecovered'); } },
  ] },
  { role: 'ayu', path: '/meja', chapter: 5, length: 17000, setup: (s) => { clean(s); s.jump('rina', 'stepRecovered'); }, beats: [] },
  { role: 'rina', path: '/app/lanjut', chapter: 6, length: 20000, setup: (s) => { clean(s); s.jump('rina', 'completed'); }, beats: [{ at: 8000, path: '/app/riwayat' }, { at: 14000, path: '/app' }] },
];
/** The scene that opens each of the six parts. */
export const sceneOf = (c: Chapter) => demoSteps.findIndex((s) => s.chapter === c) + 1;

/** Sanity helper for tests: scenes only use stages that exist in the script. */
export const scriptStages = eventsUntil('rina', 'completed').map((e) => e.stage);
