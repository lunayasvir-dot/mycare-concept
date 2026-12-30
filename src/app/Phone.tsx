import { CalendarDays, FolderHeart, House, Route as RouteIcon, UserRound } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, Route, Routes, useNavigate, type Location } from 'react-router';
import { useT } from '@/data/copy';
import * as Everyday from '@/features/booking/Everyday';
import { Pendamping } from '@/features/companion/Pendamping';
import { Keluarga } from '@/features/family/Keluarga';
import { Lanjut } from '@/features/followup/Lanjut';
import { EmergencyBar, Home } from '@/features/home/Home';
import { Bmi, HealthTracker, Points } from '@/features/health/Health';
import { Kenal } from '@/features/learn/Kenal';
import { WhyTrust } from '@/features/learn/WhyTrust';
import { Berkas } from '@/features/passport/Berkas';
import { Passport } from '@/features/passport/Passport';
import { PatientBoard } from '@/features/passport/PatientBoard';
import { Questions } from '@/features/passport/Questions';
import { Biaya } from '@/features/plan/Biaya';
import { Jadwal } from '@/features/plan/Jadwal';
import { Lokasi } from '@/features/plan/Lokasi';
import { Persiapan } from '@/features/plan/Persiapan';
import { FirstExam } from '@/features/start/FirstExam';
import { Mulai } from '@/features/start/Mulai';
import { AturLagi } from '@/features/treatment/AturLagi';
import { Perawatan } from '@/features/treatment/Perawatan';
import { Row, Sheet, SheetHost } from '@/ui/kit';
import { AlertTriangle, CircleHelp, MessageCircle } from 'lucide-react';
import { useUI } from '@/ui/uiStore';
import { GlobalSheet, Toast } from './Overlays';

/** Full screen on a phone. On larger screens, a frame that shrinks on low laptop displays. */
export function Frame({ children, label, main }: { children: ReactNode; label?: string; main?: boolean }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  return (
    <div className="flex h-full min-h-0 w-full flex-col items-center md:w-auto">
      {label && <p className="mb-2 hidden font-semibold text-soft md:block">{label}</p>}
      <div className="h-full min-h-0 w-full md:h-[min(844px,100%)] md:w-[390px] md:rounded-[2.75rem] md:bg-ink md:p-2.5 md:shadow-frame">
        <div ref={setHost} className="relative h-full overflow-hidden bg-paper md:rounded-[2.2rem]">
          <SheetHost.Provider value={host}>{children}{main && <><GlobalSheet /><Toast /></>}</SheetHost.Provider>
        </div>
      </div>
    </div>
  );
}

const tabs = [['/app', House, 'navHome'], ['/app/janji', CalendarDays, 'navVisits'], ['/app/perjalanan', RouteIcon, 'navJourney'], ['/app/riwayat', FolderHeart, 'navHistory'], ['/app/profil', UserRound, 'navProfile']] as const;

function BottomNav() {
  const t = useT();
  return (
    <nav className="grid shrink-0 grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:pb-2">{tabs.map(([to, I, k]) => (
      <NavLink key={to} to={to} end={to === '/app'} className={({ isActive }) => `my-1 flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl text-xs leading-tight tracking-tight ${isActive ? 'bg-sky-tint font-bold text-brand-blue' : 'font-medium text-soft'}`}>
        {({ isActive }) => <><I aria-hidden className="size-6" fill={isActive ? 'currentColor' : 'none'} fillOpacity={0.22} />{t(k)}</>}
      </NavLink>))}</nav>
  );
}

function HelpSheet() {
  const t = useT();
  const nav = useNavigate();
  const { help, setHelp } = useUI();
  const go = (to: string) => () => { setHelp(false); nav(to); };
  return (
    <Sheet open={help} onClose={() => setHelp(false)} title={t('helpTitle')}>
      <div className="divide-y divide-line"><Row icon={MessageCircle} tone="green" title={t('helpAyu')} body={t('helpAyuBody')} onClick={go('/app/pesan')} /><Row icon={CircleHelp} title={t('helpAsk')} body={t('helpAskBody')} onClick={go('/app/tanya')} /><Row icon={AlertTriangle} tone="red" title={t('helpSign')} body={t('helpSignBody')} onClick={go('/app/tanda-bahaya')} /></div>
      <EmergencyBar />
    </Sheet>
  );
}

export function PatientPhone({ location }: { location: Location | string }) {
  const path = typeof location === 'string' ? location : location.pathname;
  const flow = path === '/app/kenal' || path === '/app/mulai';
  return (
    <div className="flex h-full flex-col">
      <main className="min-h-0 flex-1">
        <Routes location={location}>
          <Route path="/app">
            <Route index element={<Home />} />
            <Route path="perjalanan" element={<Everyday.Journey />} /><Route path="janji" element={<Everyday.Visits />} /><Route path="riwayat" element={<Everyday.History />} /><Route path="profil" element={<Everyday.Profile />} />
            <Route path="kenal" element={<Kenal />} /><Route path="kenapa-percaya" element={<WhyTrust />} /><Route path="mulai" element={<Mulai />} /><Route path="periksa-pertama" element={<FirstExam />} />
            <Route path="passport/:page?" element={<Passport />} /><Route path="berkas" element={<Berkas />} /><Route path="rapat-dokter" element={<PatientBoard />} /><Route path="pertanyaan" element={<Questions />} />
            <Route path="lokasi" element={<Lokasi />} /><Route path="biaya" element={<Biaya />} /><Route path="jadwal" element={<Jadwal />} /><Route path="persiapan" element={<Persiapan />} />
            <Route path="perawatan" element={<Perawatan />} /><Route path="atur-lagi" element={<AturLagi />} /><Route path="keluarga" element={<Keluarga />} /><Route path="pendamping" element={<Pendamping />} /><Route path="lanjut" element={<Lanjut />} />
            <Route path="dokter" element={<Everyday.Doctors />} /><Route path="buat-janji" element={<Everyday.Book />} /><Route path="layanan" element={<Everyday.Services />} /><Route path="layanan/mcu" element={<Everyday.Mcu />} /><Route path="artikel" element={<Everyday.Articles />} /><Route path="artikel/:id" element={<Everyday.Article />} />
            <Route path="kesehatan" element={<HealthTracker />} /><Route path="bmi" element={<Bmi />} /><Route path="poin" element={<Points />} />
            <Route path="pesan" element={<Everyday.Chat />} /><Route path="tanya" element={<Everyday.Faq />} /><Route path="tanda-bahaya" element={<Everyday.Danger />} />
            <Route path="*" element={<Everyday.NotFound />} />
          </Route>
        </Routes>
      </main>
      {!flow && <BottomNav />}
      <HelpSheet />
    </div>
  );
}
