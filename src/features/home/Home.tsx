import { Bell, CalendarDays, Car, ChevronRight, HeartHandshake, Phone, Star, Users, WifiOff } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/brand/Logo';
import { dateOf, has } from '@/core/clock';
import { followUpDay, nextStep, nextVisit } from '@/core/nextStep';
import { usePerson } from '@/core/store';
import { useDate, useT, type CopyKey } from '@/data/copy';
import { ArticleCards } from '@/features/booking/Articles';
import { Dial, TrackerCard } from '@/features/health/Health';
import { DuoIcon, PassportArt, SproutArt } from '@/ui/art';
import { ClockRing } from '@/ui/ClockRing';
import { Card, Enter, LinkButton, Row, SampleTag } from '@/ui/kit';
import { holderLabel, siteKey } from '@/ui/labels';
import { useOnline } from '@/ui/useOnline';
import { useUI } from '@/ui/uiStore';

const names = { maya: 'Maya', rina: 'Ibu Rina', siti: 'Ibu Siti' };

function greeting(): CopyKey {
  const h = new Date().getHours();
  return h < 11 ? 'morning' : h < 15 ? 'noon' : h < 18 ? 'afternoon' : 'night';
}

function Header() {
  const t = useT();
  const { id, events } = usePerson();
  const open = useUI((s) => s.open);
  const list = [...events].reverse();
  const bell = () => open(t('home.bell'), list.length
    ? <ul className="divide-y divide-line">{list.map((e) => <li key={e.id} className="flex gap-3 py-3"><span className="w-16 shrink-0 text-sm font-semibold text-brand-blue">{t('dayN', { n: e.day })}</span><span>{t(`nt.${e.stage}`)}</span></li>)}</ul>
    : <p className="text-soft">{t('home.noBell')}</p>);
  return (
    <header className="on-blue relative shrink-0 overflow-hidden bg-app-blue px-5 pt-4 pb-14 text-white">
      <svg viewBox="0 0 390 170" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden><path d="M390 0v170H150C260 150 350 90 390 0Z" fill="#0066ac" opacity=".55" /></svg>
      <div className="relative flex items-center justify-between">
        <Logo name="mycare" />
        <button type="button" onClick={bell} aria-label={`${t('home.bell')} (${events.length})`} className="relative grid size-11 place-items-center rounded-full hover:bg-white/15">
          <Bell className="size-6" />{events.length > 0 && <span className="absolute top-2 right-2.5 size-2.5 rounded-full bg-white ring-2 ring-app-blue" />}
        </button>
      </div>
      <h1 tabIndex={-1} className="relative mt-4 text-2xl font-bold">{t(greeting())}, {names[id]}</h1>
    </header>
  );
}

function Doors() {
  const t = useT();
  const door = 'group flex min-h-32 items-center gap-4 rounded-2xl p-4 shadow-card transition-transform duration-200 hover:-rotate-[0.6deg] hover:-translate-y-0.5';
  return (
    <Card className="!p-4">
      <h2 className="mb-3 text-lg font-bold">{t('home.ask')}</h2>
      <div className="space-y-3">
        <Enter i={1}><Link to="/app/kenal" className={`${door} bg-green-tint`}><SproutArt /><span className="flex-1"><span className="block text-xl font-bold text-green-text">{t('door.know')}</span>{t('door.knowBody')}</span><ChevronRight aria-hidden className="text-green-text" /></Link></Enter>
        <Enter i={2}><Link to="/app/mulai" className={`${door} bg-sky-tint`}><PassportArt /><span className="flex-1"><span className="block text-xl font-bold text-brand-blue">{t('door.start')}</span>{t('door.startBody')}</span><ChevronRight aria-hidden className="text-brand-blue" /></Link></Enter>
      </div>
      <Row icon={HeartHandshake} title={t('home.why')} body={t('home.whyBody')} to="/app/kenapa-percaya" />
    </Card>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof Car; label: string; value: string }) {
  return <li className="flex items-center gap-3 py-2"><Icon aria-hidden className="size-5 shrink-0 text-brand-blue" /><span className="text-soft">{label}</span><span className="ml-auto text-right font-semibold">{value}</span></li>;
}

function Today() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const view = p.view!;
  const next = nextStep(p);
  if (view.completed) {
    return (
      <Card className="!p-5">
        <p className="text-soft">{t('home.nextCheck')}</p>
        <p className="mt-0.5 text-2xl font-bold text-green-text">{date(dateOf(followUpDay), true)}</p>
        <p className="mt-2 mb-4">{t('home.doneBody')}</p>
        <LinkButton to="/app/lanjut">{t('home.toFollow')}</LinkButton>
      </Card>
    );
  }
  const missed = view.stage === 'stepMissed';
  const treating = has(p.events, 'treatmentStarted') && !missed;
  const visit = nextVisit(p, p.id);
  const helper = p.checklist.companion?.who === 'nadia' ? 'Nadia' : p.companion === 'accepted' ? 'Lina' : null;
  return (
    <Card className="!p-5">
      {missed && <div className="mb-4"><h2 className="text-xl font-bold">{t('home.missed')}</h2><p className="mt-1 text-soft">{t('home.missedBody')}</p></div>}
      <Link to="/app/passport/status" className="flex items-center gap-4" data-testid="today">
        <ClockRing view={view} size={124} />
        <span className="min-w-0">
          <span className="block text-[0.9375rem] text-soft">{t('heldBy')}</span>
          <span className="block text-xl leading-tight font-bold" data-testid="holder">{t(holderLabel(view.holder, true))}</span>
          <span className="mt-1.5 block leading-snug">{t(view.reason)}</span>
        </span>
      </Link>
      {treating && visit && (
        <ul className="mt-4 divide-y divide-line border-t border-line pt-1">
          <Fact icon={CalendarDays} label={t('home.visit')} value={date(dateOf(visit.day))} />
          <Fact icon={Car} label={t('home.transport')} value={p.checklist.transport?.done ? t('home.car') : t('home.unset')} />
          <Fact icon={Users} label={t('home.with')} value={(has(p.events, 'stepRecovered') && p.companion === 'accepted' ? 'Lina' : helper) ?? t('home.unset')} />
        </ul>
      )}
      <div className="mt-4"><LinkButton to={next.to}>{t(next.label)}</LinkButton></div>
    </Card>
  );
}

function Offline() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const v = nextVisit(p, p.id);
  return (
    <Card tone="amber">
      <p className="flex items-center gap-2 font-bold"><WifiOff aria-hidden className="size-5" />{t('home.offline')}</p>
      <p className="mt-1">{t('home.offlineBody')}</p>
      {p.view && <p className="mt-3 font-semibold">{(p.slot || has(p.events, 'treatmentStarted')) && v ? `${date(dateOf(v.day), true)}, ${p.slot?.time ?? '09.00'}. ` : ''}{t(siteKey[p.view.site === 'online' ? 'lampung' : p.view.site])}</p>}
    </Card>
  );
}

export function EmergencyBar({ docked }: { docked?: boolean }) {
  const t = useT();
  const open = useUI((s) => s.open);
  return (
    <button type="button" onClick={() => open(t('emergency'), <><p>{t('emergencyBody')}</p><p className="text-2xl font-bold">150990</p></>)} className={`on-blue flex min-h-13 w-full items-center gap-2.5 bg-emergency px-5 font-semibold text-white hover:bg-[#b23330] ${docked ? 'shrink-0 rounded-t-2xl focus-visible:-outline-offset-4' : 'rounded-xl'}`}>
      <Phone aria-hidden className="size-5" /><span className="flex-1 text-left">{t('emergency')}</span><ChevronRight aria-hidden className="size-5" />
    </button>
  );
}

const shortcuts = [['mcu', '/app/layanan/mcu'], ['doctor', '/app/dokter'], ['book', '/app/buat-janji'], ['more', '/app/layanan']] as const;

export function Home() {
  const t = useT();
  const { view } = usePerson();
  const online = useOnline();
  useEffect(() => { document.title = `${t('home')} · MyCare`; });
  return (
    <div className="flex h-full flex-col bg-paper">
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto focus-visible:-outline-offset-3" tabIndex={0} role="region" aria-label={t('home')}>
        <Header />
        <div className="relative -mt-9 space-y-6 px-4 pb-8">
          <section aria-label={t('home.services')} className="grid grid-cols-4 gap-1 rounded-xl bg-white px-2 py-4 shadow-card hairline">
            {shortcuts.map(([k, to]) => (
              <Link key={k} to={to} className="flex flex-col items-center gap-1.5 rounded-lg text-center text-[0.8125rem] leading-tight font-medium hover:text-brand-blue">
                <span className="grid size-13 place-items-center rounded-full bg-sky-tint"><DuoIcon name={k} /></span>{t(`svc.${k}`)}
              </Link>
            ))}
          </section>
          {!online && <Offline />}
          <Enter>{view ? <Today /> : <Doors />}</Enter>
          <section>
            <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{t('home.articles')}</h2><Link to="/app/artikel" className="flex min-h-11 shrink-0 items-center font-semibold text-brand-blue">{t('x.seeAll')}</Link></div>
            <ArticleCards />
          </section>
          <section className="space-y-3">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{t('home.personal')}</h2><SampleTag /></div>
            <TrackerCard />
            <Link to="/app/bmi" className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-card hairline hover:bg-paper"><Dial value={22.7} /><span className="min-w-0 flex-1"><span className="block font-bold">{t('bmi.title')}</span><span className="block text-[0.9375rem] leading-snug text-soft">{t('b.body')}</span></span></Link>
            {!view && <Card className="!py-1"><Row icon={Star} title={t('pt.title')} body={t('pt.body')} to="/app/poin" /></Card>}
          </section>
        </div>
      </div>
      <EmergencyBar docked />
    </div>
  );
}
