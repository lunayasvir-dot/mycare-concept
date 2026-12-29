import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { derive, has } from '@/core/clock';
import { nextScripted, script } from '@/core/scripts';
import { personOf, useStore } from '@/core/store';
import type { Role, Stage } from '@/core/types';
import { useT, type CopyKey } from '@/data/copy';
import { LangSwitch, useReset } from '@/features/booking/Everyday';
import { holderIcon } from '@/ui/ClockRing';
import { Button } from '@/ui/kit';
import { holderLabel } from '@/ui/labels';

export const roleHome: Record<Role, string> = { maya: '/app', rina: '/app', siti: '/app', nadia: '/nadia', ayu: '/meja', doctor: '/rapat' };
export const roleName: Record<Role, string> = { maya: 'Maya', rina: 'Rina', siti: 'Siti', nadia: 'Nadia', ayu: 'Ayu', doctor: 'Dr Budi' };

/** Opens each "something went wrong" moment in the right state. */
export function useTrouble() {
  const nav = useNavigate();
  return (k: 'paper' | 'late' | 'partner' | 'hospital' | 'second' | 'stop' | 'offline' | 'sign') => {
    const s = useStore.getState();
    const rina = (stage: Stage) => { s.jump('rina', stage); s.patch('rina', { coverSeen: true }); s.set({ role: 'rina' }); };
    if (k === 'paper') { rina('papersSent'); s.side('rina', 'delayed', { reason: 'r.paperUnreadable', by: 'ayu', holderAfter: 'patient' }); nav('/app/berkas'); }
    if (k === 'late') { rina('costSeen'); s.side('rina', 'delayed', { reason: 'r.approvalLate', by: 'ayu', day: 25 }); nav('/app/biaya'); }
    if (k === 'partner') { rina('fileReady'); s.side('rina', 'delayed', { reason: 'r.partnerLate', by: 'ayu', holderAfter: 'mayapada', day: 9 }); nav('/app/passport/status'); }
    if (k === 'hospital') { rina('planSigned'); nav('/app/lokasi'); }
    if (k === 'second') { rina('board'); nav('/app/pertanyaan'); }
    if (k === 'stop') { rina('costSeen'); nav('/app/keluarga'); }
    if (k === 'offline') { if (!s.offline && !has(s.people.rina.events, 'treatmentStarted')) rina('treatmentStarted'); s.set({ offline: !s.offline, role: personOf(s.role) }); nav('/app'); }
    if (k === 'sign') { s.set({ role: personOf(s.role) }); nav('/app/tanda-bahaya'); }
  };
}

const jumps: [Stage, CopyKey][] = [['opened', 'ch2'], ['fileReady', 'ch3'], ['planSigned', 'ch4'], ['treatmentStarted', 'ch5'], ['completed', 'ch6']];

export function PanelContent() {
  const t = useT();
  const nav = useNavigate();
  const { role, people, enter, step, jump, offline, lastDemo } = useStore();
  const [play, setPlay] = useState(false);
  const trouble = useTrouble();
  const reset = useReset();
  const person = personOf(role);
  const { events, payment } = people[person];
  const view = derive(events);
  const next = nextScripted(person, events, payment);
  useEffect(() => { if (!next) setPlay(false); }, [next]);
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => useStore.getState().step(person), 2600);
    return () => clearInterval(id);
  }, [play, person]);
  const Icon = view?.holder ? holderIcon[view.holder] : null;
  const h = 'mb-2 text-sm font-semibold text-soft';
  const chip = 'min-h-11 rounded-lg px-3 text-[0.9375rem] font-medium';
  return (
    <div className="space-y-6 text-[0.9375rem]">
      {lastDemo && <Button kind="secondary" onClick={() => nav(`/demo/${lastDemo}`)}>{t('pn.tour')}</Button>}
      <section><h3 className={h}>{t('pn.role')}</h3><div className="grid grid-cols-3 gap-1.5">{(Object.keys(roleHome) as Role[]).map((r) => <button key={r} type="button" aria-pressed={role === r} onClick={() => { enter(r); nav(roleHome[r]); }} className={`${chip} ${role === r ? 'bg-brand-blue text-white' : 'bg-[#eef2f6] hover:bg-sky-tint'}`}>{roleName[r]}</button>)}</div></section>
      <section data-testid="panel-clock"><h3 className={h}>{t('simTime')}, {t('pn.case', { who: roleName[person] })}</h3>
        {view ? <div className="rounded-xl bg-paper p-3 hairline"><p className="text-2xl font-bold text-brand-blue tabular-nums">{t('dayN', { n: view.day })}</p><p className="flex items-center gap-1.5 font-semibold" data-testid="panel-holder">{Icon && <Icon aria-hidden className="size-4" />}{t(holderLabel(view.holder))}</p><p className="mt-0.5 text-soft">{t(view.reason)}</p></div> : <p>{t('pn.noCase')}</p>}
        <div className="mt-2 grid grid-cols-2 gap-1.5"><Button kind="secondary" className="!px-2 !text-[0.9375rem]" disabled={!next} onClick={() => step(person)} data-testid="panel-next"><SkipForward aria-hidden className="size-4 shrink-0" />{t('pn.next')}</Button><Button kind="secondary" className="!px-2 !text-[0.9375rem]" disabled={!next} onClick={() => setPlay(!play)}>{play ? <Pause aria-hidden className="size-4 shrink-0" /> : <Play aria-hidden className="size-4 shrink-0" />}{t(play ? 'pn.pause' : 'pn.play')}</Button></div>
        <p className="mt-2 text-sm text-soft">{t('simWaitNote')}</p></section>
      <section><h3 className={h}>{t('pn.jump')}</h3><div className="flex flex-wrap gap-1.5">{jumps.map(([st, k]) => { const target = script(person).some((e) => e.stage === st) ? st : 'diagnosisConfirmed'; return <button key={k} type="button" onClick={() => jump(person, target)} className={`${chip} bg-[#eef2f6] hover:bg-sky-tint`}>{t(k)}</button>; })}</div></section>
      <section><h3 className={h}>{t('pn.trouble')}</h3><div className="flex flex-wrap gap-1.5">{(['paper', 'late', 'partner', 'hospital', 'second', 'stop', 'offline', 'sign'] as const).map((k) => <button key={k} type="button" onClick={() => trouble(k)} className={`${chip} bg-[#eef2f6] text-left hover:bg-sky-tint`}>{t(k === 'offline' && offline ? 'tr.online' : `tr.${k}`)}</button>)}</div></section>
      <div className="flex items-center justify-between gap-2"><LangSwitch /><button type="button" onClick={reset} className="flex min-h-11 items-center gap-2 px-2 font-semibold text-[#b23330]"><RotateCcw aria-hidden className="size-4" />{t('pn.reset')}</button></div>
    </div>
  );
}
