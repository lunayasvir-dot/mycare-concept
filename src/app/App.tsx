import { PanelRightClose, SlidersHorizontal } from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Navigate, useLocation, useNavigate, type Location } from 'react-router';
import { usePerson, useStore } from '@/core/store';
import { useT } from '@/data/copy';
import { Board } from '@/features/board/Board';
import { DemoBar } from '@/features/demo/DemoBar';
import { demoSteps } from '@/features/demo/steps';
import { NadiaPhone } from '@/features/family/Nadia';
import { Desk } from '@/features/navigator/Desk';
import { Sheet } from '@/ui/kit';
import { useUI } from '@/ui/uiStore';
import { GlobalSheet, Toast } from './Overlays';
import { PanelContent } from './Panel';
import { Frame, PatientPhone } from './Phone';
import { RolePicker } from './RolePicker';

function useWide(px: number) {
  const q = `(min-width: ${px}px)`;
  return useSyncExternalStore((cb) => { const m = matchMedia(q); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); }, () => matchMedia(q).matches);
}

/** A soft pulse travels from Rina's phone to Nadia's whenever a switch changes. */
function SyncLine() {
  const { sharing } = usePerson();
  const key = JSON.stringify(sharing);
  const [first] = useState(key);
  return (
    <svg viewBox="0 0 64 24" className="w-12 shrink-0 self-center xl:w-16" aria-hidden><path d="M4 12h56" stroke="#7fa6c2" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 6" />
      {key !== first && <motion.circle key={key} cy="12" r="5" fill="#00843F" initial={{ cx: 4, opacity: 0 }} animate={{ cx: 60, opacity: [0, 1, 1, 0] }} transition={{ duration: 0.6, ease: 'easeInOut' }} />}</svg>
  );
}

function Stage({ location, demo }: { location: Location | string; demo?: number }) {
  const t = useT();
  const path = typeof location === 'string' ? location : location.pathname;
  const { panelOpen, set } = useStore();
  const wide = useWide(768);
  const roomy = useWide(1180);
  const [mobilePanel, setMobilePanel] = useState(false);
  const desk = path === '/meja' || path === '/rapat';
  const pair = path === '/app/keluarga' && roomy;
  const canPanel = !demo && path !== '/';
  const inline = wide && !desk;
  const showPanel = canPanel && inline && panelOpen;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-8 shrink-0 items-center justify-center gap-3 bg-white px-3 text-center text-[0.8125rem] leading-tight text-ink shadow-[0_1px_0_var(--color-line)]">
        <p className="py-1">{t('concept')}</p>
        {canPanel && !showPanel && <button type="button" onClick={() => (inline ? set({ panelOpen: true }) : setMobilePanel(true))} aria-label={t('pn.open')} className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 font-semibold text-brand-blue hover:bg-sky-tint"><SlidersHorizontal aria-hidden className="size-4" />{t('pn.demo')}</button>}
      </div>
      <div className="flex min-h-0 flex-1">
        {desk ? <main className="min-w-0 flex-1 overflow-y-auto" key={path}>{path === '/meja' ? <Desk /> : <Board key={demo ?? 'free'} auto={demo === 4} />}</main> : path === '/' ? <div className="min-w-0 flex-1 overflow-y-auto"><RolePicker /></div> : (
          <div className={`flex min-w-0 flex-1 justify-center gap-3 xl:gap-6 ${wide ? 'p-4' : ''}`}>
            {path === '/nadia' ? <Frame main><main className="h-full"><NadiaPhone /></main></Frame> : <Frame main label={pair ? t('f.rinaPhone') : undefined}><PatientPhone location={location} /></Frame>}
            {pair && <><SyncLine /><Frame label={t('f.nadiaPhone')}><NadiaPhone /></Frame></>}
          </div>
        )}
        {showPanel && <aside aria-label={t('pn.title')} className="w-72 shrink-0 overflow-y-auto border-l border-line bg-white p-4 xl:w-80 xl:p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{t('pn.title')}</h2><button type="button" onClick={() => set({ panelOpen: false })} aria-label={t('pn.close')} className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-paper"><PanelRightClose className="size-5" /></button></div><PanelContent /></aside>}
      </div>
      {(desk || path === '/') && <><GlobalSheet /><Toast /></>}
      {canPanel && !inline && <Sheet open={mobilePanel} onClose={() => setMobilePanel(false)} title={t('pn.title')}><PanelContent /></Sheet>}
    </div>
  );
}

function Demo({ n }: { n: number }) {
  const nav = useNavigate();
  const step = demoSteps[n - 1];
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState('');
  const [auto, setAuto] = useState(() => sessionStorageSafe() === '1');
  const [path, setPath] = useState(step.path);
  const id = `${n}-${run}`;
  const go = useCallback((k: number) => { if (k >= 1 && k <= 10) nav(`/demo/${k}`); }, [nav]);
  const exit = useCallback(() => nav(path), [nav, path]);

  useEffect(() => {
    useUI.getState().close();
    const s = useStore.getState();
    step.setup(s);
    s.set({ role: step.role, lastDemo: n });
    setPath(step.path);
    setReady(id);
    const timers = step.beats.map((b) => setTimeout(() => { b.run?.(useStore.getState()); if (b.path) setPath(b.path); }, b.at));
    return () => timers.forEach(clearTimeout);
  }, [step, n, id]);

  useEffect(() => {
    sessionStorageSafe(auto ? '1' : '0');
    if (!auto) return;
    if (n === 10) { const x = setTimeout(() => setAuto(false), step.length); return () => clearTimeout(x); }
    const x = setTimeout(() => go(n + 1), step.length);
    return () => clearTimeout(x);
  }, [auto, n, step, go, id]);

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight') go(n + 1);
      if (e.key === 'ArrowLeft') go(n - 1);
      if (e.key === 'Escape') exit();
    };
    addEventListener('keydown', keys);
    return () => removeEventListener('keydown', keys);
  }, [n, go, exit]);

  return <div className="flex h-full flex-col"><div className="min-h-0 flex-1">{ready === id && <Stage key={id} location={path} demo={n} />}</div><DemoBar n={n} auto={auto} setAuto={setAuto} go={go} replay={() => setRun(run + 1)} exit={exit} /></div>;
}
function sessionStorageSafe(v?: string) {
  try { if (v !== undefined) sessionStorage.setItem('mycare-auto', v); return sessionStorage.getItem('mycare-auto'); } catch { return null; }
}

const pages = /^\/(app(\/.*)?|nadia|meja|rapat)?$/;

export function App() {
  const location = useLocation();
  const { lang, largeText, role, enter } = useStore();
  const path = location.pathname.replace(/(.)\/$/, '$1');
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dataset.large = String(largeText); }, [lang, largeText]);
  // A direct link picks the person that belongs to the page.
  const want = path === '/nadia' ? 'nadia' : path === '/meja' ? 'ayu' : path === '/rapat' ? 'doctor' : path.startsWith('/app') && (!role || !['maya', 'rina', 'siti'].includes(role)) ? 'rina' : null;
  useEffect(() => { if (want && role !== want) enter(want); }, [want, role, enter]);
  const demo = path.match(/^\/demo\/(\d+)$/);
  const n = demo ? Number(demo[1]) : 0;
  return (
    <MotionConfig reducedMotion="user">
      {demo ? (n >= 1 && n <= 10 ? <Demo n={n} /> : <Navigate to="/demo/1" replace />) : pages.test(path) ? <Stage location={{ ...location, pathname: path }} /> : <Navigate to={path === '/demo' ? '/demo/1' : '/'} replace />}
    </MotionConfig>
  );
}
