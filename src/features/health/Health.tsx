import { ChevronRight, Flame, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { usePerson, useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Card, Note, SampleTag } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

const useNumber = () => { const lang = useStore((s) => s.lang); return (n: number) => n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB'); };
const today = { steps: 7654, km: 6.5, minutes: 45, heart: 98, kcal: 3025 };

function StepRing({ size = 200, small }: { size?: number; small?: boolean }) {
  const t = useT();
  const n = useNumber();
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r="44" fill="none" stroke="var(--color-tracker-tint)" strokeWidth="8" />
        <motion.circle cx="50" cy="50" r="44" fill="none" stroke="var(--color-tracker)" strokeWidth="8" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 0.55 }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center leading-tight"><span className={small ? 'text-xs text-soft' : 'text-soft'}>{t('p.today')}</span><span className={`font-bold tabular-nums ${small ? 'text-xl' : 'text-4xl'}`}>{n(today.steps)}</span><span className={small ? 'text-xs text-soft' : 'text-soft'}>{t('p.steps')}</span></p>
    </div>
  );
}
const Figure = ({ label, value, unit, red }: { label: string; value: string; unit?: string; red?: boolean }) => (
  <p className="leading-tight"><span className={`block text-sm font-semibold ${red ? 'text-[#b23330]' : 'text-brand-blue'}`}>{label}</span><span className="text-lg font-bold tabular-nums">{value}</span>{unit && <span className="ml-0.5 text-sm text-soft">{unit}</span>}</p>
);

/** The activity card on the home screen. */
export function TrackerCard() {
  const t = useT();
  const n = useNumber();
  return (
    <Link to="/app/kesehatan" className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-card hairline hover:bg-paper">
      <StepRing size={112} small />
      <span className="flex min-w-0 flex-1 flex-wrap gap-x-5 gap-y-2"><Figure label={t('p.dist')} value={n(today.km)} unit="km" /><Figure label={t('p.heart')} value={n(today.heart)} unit="bpm" red />
        <span className="flex w-full items-center gap-1.5"><Flame aria-hidden className="size-5 text-amber" /><span className="font-bold tabular-nums">{n(today.kcal)}</span><span className="text-sm text-soft">kcal</span></span></span>
      <ChevronRight aria-hidden className="size-5 shrink-0 text-[#8896a4]" />
    </Link>
  );
}

const week = { steps: [3100, 1900, 3700, 5400, 4600, 5600, 7654], kcal: [2700, 2850, 2600, 2900, 2500, 2450, 3025] };
function Week({ k, color, text }: { k: 'steps' | 'kcal'; color: string; text: string }) {
  const t = useT();
  const n = useNumber();
  const lang = useStore((s) => s.lang);
  const label = t(k === 'steps' ? 'p.steps' : 'p.cal');
  const max = Math.max(...week[k]);
  return (
    <Card className="flex items-end gap-4">
      <div className="min-w-0 flex-1"><h2 className="font-bold">{label}</h2><p className="text-sm text-soft">{t('p.week')}</p><p className={`mt-3 text-2xl font-bold tabular-nums ${text}`}>{n(week[k][6])}</p><p className="text-sm text-soft">{t('p.today')}</p></div>
      <div role="img" aria-label={t('p.chart', { what: label, n: n(week[k][6]) })} className="flex h-28 items-end gap-2.5">{week[k].map((v, i) => (
        <span key={i} className="flex w-3 flex-col items-center gap-1"><motion.span className="w-2 origin-bottom rounded-full" style={{ height: (v / max) * 84, background: color }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.35, delay: i * 0.04 }} /><span className="text-xs text-soft">{(lang === 'id' ? 'MSSRKJS' : 'SMTWTFS')[i]}</span></span>))}</div>
    </Card>
  );
}

export function HealthTracker() {
  const t = useT();
  const n = useNumber();
  const { view } = usePerson();
  return (
    <Screen title={t('p.title')} kicker={<></>}>
      <div className="flex flex-col items-center gap-4 pt-1"><StepRing /><div className="flex gap-12 text-center"><Figure label={t('p.dist')} value={n(today.km)} unit="km" /><Figure label={t('p.move')} value={n(today.minutes)} /></div></div>
      {view && <Card tone="sky"><p>{t('p.calm')}</p></Card>}
      <Week k="steps" color="var(--color-tracker)" text="text-brand-blue" />
      <Week k="kcal" color="#e98a87" text="text-[#b23330]" />
      <div className="grid grid-cols-2 gap-3"><Card><Figure label={t('p.heart')} value={n(today.heart)} unit="bpm" red /></Card><Card><Figure label={t('home.sleep')} value={t('home.hours')} /></Card></div>
      <SampleTag />
    </Screen>
  );
}

/** Half-circle dial. The needle shows the number and nothing else: no verdict about the person. */
export function Dial({ value, className = 'w-28' }: { value: number; className?: string }) {
  const turn = ((Math.min(40, Math.max(15, value)) - 15) / 25) * 180 - 90;
  const arc = (a: number, b: number) => { const p = (d: number) => { const r = ((d - 180) * Math.PI) / 180; return `${60 + 46 * Math.cos(r)} ${60 + 46 * Math.sin(r)}`; }; return `M${p(a)}A46 46 0 0 1 ${p(b)}`; };
  return (
    <svg viewBox="0 0 120 68" className={`shrink-0 ${className}`} aria-hidden>
      {['#a5d99b', '#6fbf73', '#ffd27a', '#ffb347', '#f59331'].map((c, i) => <path key={c} d={arc(i * 36 + 1.5, (i + 1) * 36 - 1.5)} fill="none" stroke={c} strokeWidth="18" />)}
      <motion.g initial={false} animate={{ rotate: turn }} transition={{ duration: 0.5, ease: 'easeOut' }} style={{ originX: '60px', originY: '60px', transformBox: 'view-box' }}><path d="M57.500 60 60 26l2.500 34Z" fill="#52606d" /></motion.g>
      <circle cx="60" cy="60" r="5" fill="#52606d" />
    </svg>
  );
}

export function Bmi() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const [h, setH] = useState('160');
  const [w, setW] = useState('58');
  const H = Number(h), W = Number(w);
  const ok = H >= 100 && H <= 220 && W >= 30 && W <= 200;
  const value = ok ? W / (H / 100) ** 2 : 0;
  const field = (label: string, v: string, set: (x: string) => void) => (
    <label className="block font-semibold">{label}<input inputMode="numeric" maxLength={3} value={v} onChange={(e) => set(e.target.value.replace(/\D/g, ''))} className="mt-1.5 block min-h-12 w-full rounded-xl bg-white px-4 text-lg font-normal tabular-nums ring-1 ring-[#8896a4] ring-inset" /></label>
  );
  return (
    <Screen title={t('bmi.title')} kicker={<></>}>
      <p className="text-soft">{t('b.body')}</p>
      <div className="grid grid-cols-2 items-end gap-3">{field(t('b.h'), h, setH)}{field(t('b.w'), w, setW)}</div>
      <Card className="flex flex-col items-center !py-6" ><Dial value={ok ? value : 15} className="w-52" /><div aria-live="polite" className="text-center">{ok ? <><p className="mt-3 text-soft">{t('b.yours')}</p><p className="text-4xl font-bold tabular-nums">{value.toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}</p></> : <p className="mt-3">{t('b.err')}</p>}</div></Card>
      <Note k="b.note" /><Note k="b.kept" />
    </Screen>
  );
}

const points: [CopyKey, number, string][] = [['pt.mcu', 116410, '18/11/2026'], ['pt.ref', 15000, '02/10/2026'], ['pt.new', 25000, '14/09/2026']];
export function Points() {
  const t = useT();
  const n = useNumber();
  return (
    <Screen title={t('pt.title')} kicker={<></>}>
      <div className="on-blue rounded-xl bg-brand-blue px-4 py-7 text-center text-white"><p className="flex items-center justify-center gap-2.5 text-4xl font-semibold tabular-nums"><span className="grid size-8 place-items-center rounded-full bg-amber"><Star aria-hidden className="size-5 fill-white" /></span>{n(points.reduce((a, p) => a + p[1], 0))}</p><p className="mt-1">{t('pt.title')}</p></div>
      <ul className="space-y-3">{points.map(([k, v, d]) => <li key={k}><Card className="flex items-center gap-3"><span className="min-w-0 flex-1"><span className="block font-semibold">{t(k)}</span><span className="block text-sm text-soft">{d}</span></span><span className="font-bold text-green-text tabular-nums">+{n(v)}</span></Card></li>)}</ul>
      <Note k="pt.note" /><SampleTag />
    </Screen>
  );
}
