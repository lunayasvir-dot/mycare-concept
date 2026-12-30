import { BedDouble, Building2, CalendarPlus, Check, ChevronDown, CreditCard, FileText, FlaskConical, HeartPulse, History as HistoryIcon, House, Languages, Lock, LogOut, Pill, RotateCcw, Search, Send, Star, Stethoscope, Users, Video } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { dateOf, has, resultOpen } from '@/core/clock';
import { followUpDay, nextStep, visits } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import type { Payment } from '@/core/types';
import { articles } from '@/data/articles';
import { useDate, useT, type CopyKey } from '@/data/copy';
import { doctors, profile } from '@/data/people';
import { ArticleCards } from './Articles';
import { Bubble } from '@/features/companion/Pendamping';
import { EmergencyBar } from '@/features/home/Home';
import { Empty } from '@/features/passport/Passport';
import { Button, Card, Choice, LinkButton, Note, Row, Rows, SampleTag, Sheet, Switch, useOutside } from '@/ui/kit';
import { HospitalArt, SceneArt } from '@/ui/art';
import { siteKey } from '@/ui/labels';
import { Screen } from '@/ui/Screen';
import { useUI } from '@/ui/uiStore';

export function Doctors() {
  const t = useT();
  const [q, setQ] = useState('');
  const list = doctors.filter((d) => `${d.name} ${t(d.field)}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Screen title={t('x.docTitle')}>
      <label className="flex min-h-12 items-center gap-3 rounded-xl bg-white px-4 ring-1 ring-[#8896a4] ring-inset focus-within:ring-2 focus-within:ring-brand-blue"><Search aria-hidden className="size-5 text-soft" /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('x.search')} placeholder={t('x.search')} className="min-h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-soft" /></label>
      {list.length ? <Rows>{list.map((d) => <Row key={d.id} icon={Stethoscope} title={d.name} body={`${t(d.field)}, ${t(d.place)}`} to={`/app/buat-janji?dokter=${d.id}`} />)}</Rows> : <p className="text-soft">{t('x.noDoc')}</p>}
      <SampleTag />
    </Screen>
  );
}

const packs = ['x.mcu1', 'x.mcu2'] as const;
const slots = [[1, '09.00'], [2, '10.30'], [3, '14.00']] as const;
/** The clinic is closed on Sundays, so those days move to Monday or later. */
const openDays = (today: number) => slots.map(([d]) => today + d + ([0, 1, 2].some((k) => k < d && (today + k + 1) % 7 === 6) ? 1 : 0));
export function Book() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const patch = useStore((s) => s.patch);
  const [params] = useSearchParams();
  const pack = packs.find((x) => x === params.get('paket'));
  const place: CopyKey = params.get('rs') === 'siteBogor' ? 'siteBogor' : 'siteJaksel';
  const [doc, setDoc] = useState(params.get('dokter') ?? '');
  const [when, setWhen] = useState('');
  const [saved, setSaved] = useState(false);
  const today = p.view?.day ?? 0;
  const days = openDays(today);
  const save = () => {
    const d = doctors.find((x) => x.id === doc);
    const time = slots[Number(when)][1];
    patch(p.id, (s) => ({ appointments: [...s.appointments, { id: `a${Date.now()}`, titleKey: pack ?? 'x.consult', doctor: pack ? undefined : d!.name, place: t(pack ? place : d!.place), day: days[Number(when)], time }] }));
    setSaved(true);
  };
  if (saved) return <Screen title={t('x.bookTitle')} footer={<LinkButton to="/app/janji">{t('x.toVisits')}</LinkButton>}><Card tone="green"><h2 className="text-xl font-bold text-green-text">{t('x.booked')}</h2></Card></Screen>;
  return (
    <Screen title={t('x.bookTitle')} footer={<Button disabled={!(pack || doc) || !when} onClick={save}>{t('x.book')}</Button>}>
      {pack ? <Card tone="sky"><p className="text-lg font-bold">{t(pack)}</p><p>{t(place)}</p></Card> : <fieldset className="space-y-2.5"><legend className="mb-3 text-lg font-bold">{t('x.withWho')}</legend>{doctors.map((d) => <Choice key={d.id} name="doc" label={d.name} body={t(d.field)} checked={doc === d.id} onChange={() => setDoc(d.id)} />)}</fieldset>}
      <fieldset className="space-y-2.5"><legend className="mb-3 text-lg font-bold">{t('x.whenQ')}</legend>{slots.map(([, h], i) => <Choice key={i} name="when" label={`${date(dateOf(days[i]), true)}, ${h}`} checked={when === String(i)} onChange={() => setWhen(String(i))} />)}</fieldset>
    </Screen>
  );
}

export function Visits() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const patch = useStore((s) => s.patch);
  const say = useUI((s) => s.say);
  const day = p.view?.day ?? 0;
  const treat = p.view?.completed ? [{ id: 'follow', title: t('x.follow'), day: followUpDay, time: '09.00', place: t(siteKey[p.view.site]), own: false }]
    : p.slot || has(p.events, 'treatmentStarted') ? visits(p, p.id).filter((v) => v.state !== 'done').map((v) => ({ id: `v${v.n}`, title: `${t('x.careVisit')} ${v.n}`, day: v.day, time: p.slot?.time ?? '09.00', place: t(siteKey[p.id === 'rina' ? 'lampung' : 'jaksel']), own: false })) : [];
  const list = [...treat, ...p.appointments.filter((a) => a.day >= day).map((a) => ({ id: a.id, title: a.doctor ? `${t(a.titleKey)}, ${a.doctor}` : t(a.titleKey), day: a.day, time: a.time, place: a.place, own: true }))].sort((a, b) => a.day - b.day);
  const cancel = (id: string) => { const before = p.appointments; patch(p.id, { appointments: before.filter((a) => a.id !== id) }); say(t('x.cancelled'), () => patch(p.id, { appointments: before })); };
  return (
    <Screen title={t('navVisits')} back={false} footer={<LinkButton kind={list.length ? 'secondary' : 'primary'} to="/app/buat-janji"><CalendarPlus aria-hidden className="size-5" />{t('x.newVisit')}</LinkButton>}>
      {!list.length && !p.kenal.reminder && <Empty title={t('x.visitsEmpty')} body={t('x.visitsEmptyB')} />}
      {p.kenal.reminder && <Card tone="green"><p className="font-semibold">{t('x.reminder')}</p><p>{t(p.kenal.reminder as CopyKey)}</p></Card>}
      {list.length > 0 && <h2 className="text-lg font-bold">{t('x.upcoming')}</h2>}
      <ul className="space-y-3">{list.map((v) => <li key={v.id}><Card className="flex items-start gap-4"><span className="grid w-16 shrink-0 place-items-center rounded-xl bg-sky-tint py-2 text-center leading-tight font-bold text-brand-blue">{date(dateOf(v.day))}</span><span className="min-w-0 flex-1"><span className="block font-semibold">{v.title}</span><span className="block text-soft">{v.time}, {v.place}</span>{v.own && <button type="button" onClick={() => cancel(v.id)} className="min-h-11 font-semibold text-[#b23330]">{t('cancel')}</button>}</span></Card></li>)}</ul>
      {treat.length > 0 && <SampleTag />}
    </Screen>
  );
}

export function History() {
  const t = useT();
  const date = useDate();
  const p = usePerson();
  const nav = useNavigate();
  const patch = useStore((s) => s.patch);
  const open = useUI((s) => s.open);
  const lab = (k: 'x.labA' | 'x.labB') => () => open(t(k), <p>{t('x.labBody')}</p>);
  const stored = <span className="mt-0.5 flex items-center gap-1 text-sm font-medium text-green-text"><Check aria-hidden className="size-4" />{t('x.stored')}</span>;
  const missing = () => { const id = Date.now(); patch(p.id, (s) => ({ messages: [...s.messages, { id: `m${id}`, from: 'me' as const, text: t('x.keepMsg') }, { id: `r${id}`, from: 'ayu' as const, text: t('x.keepReply') }].slice(-40) })); nav('/app/pesan'); };
  const waiting = has(p.events, 'diagnosisConfirmed') && !resultOpen(p.events);
  return (
    <Screen title={t('x.hist')} back={false}>
      {p.docs.length > 0 && <section><h2 className="mb-2 text-lg font-bold">{t('x.docs')}</h2><Rows>{p.docs.map((d) => <Row key={d} icon={waiting ? Lock : FileText} title={t(`d.${d}` as CopyKey)} body={waiting ? t('x.hidden') : undefined} to="/app/passport/diagnosis" />)}</Rows></section>}
      <section><div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">{t('x.labs')}</h2><SampleTag /></div><Rows><Row icon={FlaskConical} title={t('x.labA')} body={<>{date(new Date(2026, 10, 12), true)}{stored}</>} onClick={lab('x.labA')} /><Row icon={FlaskConical} title={t('x.labB')} body={<>{date(new Date(2026, 7, 20), true)}{stored}</>} onClick={lab('x.labB')} /></Rows></section>
      <Card tone="green"><p className="flex items-center gap-2 font-bold text-green-text"><HistoryIcon aria-hidden className="size-5" />{t('x.keepT')}</p><p className="mt-1">{t('x.keepB')}</p><button type="button" onClick={missing} className="min-h-11 text-left font-semibold text-green-text underline underline-offset-4">{t('x.keepAsk')}</button></Card>
      <section><h2 className="mb-2 text-lg font-bold">{t('x.past')}</h2>{p.events.length ? <ol className="divide-y divide-line">{[...p.events].reverse().map((e) => <li key={e.id} className="flex gap-3 py-3"><span className="w-16 shrink-0 font-semibold text-brand-blue">{t('dayN', { n: e.day })}</span>{t(`nt.${e.stage}`)}</li>)}</ol> : <p className="text-soft">{t('x.noPast')}</p>}</section>
    </Screen>
  );
}

export function Services() {
  const t = useT();
  const outside = useOutside();
  return <Screen title={t('x.svcTitle')}><Rows>{([[House, 'x.home'], [Pill, 'x.pharm'], [Video, 'x.tele'], [BedDouble, 'x.room']] as const).map(([I, k]) => <Row key={k} icon={I} title={t(k)} onClick={() => outside()} />)}<Row icon={HeartPulse} title={t('svc.mcu')} to="/app/layanan/mcu" /></Rows></Screen>;
}
export function Mcu() {
  const t = useT();
  const [site, setSite] = useState<'siteJaksel' | 'siteBogor'>('siteJaksel');
  const [pick, setPick] = useState(false);
  return (
    <Screen title={t('svc.mcu')} kicker={<></>}>
      <Card className="flex items-center gap-4"><HospitalArt /><div className="min-w-0 flex-1"><p className="leading-snug font-bold">{t(site)}</p><button type="button" onClick={() => setPick(true)} className="mt-2.5 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg px-2 text-sm leading-tight font-semibold text-brand-blue ring-1 ring-brand-blue ring-inset hover:bg-sky-tint">{t('x.changeHosp')}<ChevronDown aria-hidden className="size-4 shrink-0" /></button></div></Card>
      <section><h2 className="mb-3 font-semibold text-soft">{t('x.viaApp')}</h2>
        <ul className="grid grid-cols-2 gap-3">{packs.map((k, i) => <li key={k} className="flex flex-col overflow-hidden rounded-xl bg-white shadow-card hairline"><SceneArt name={i ? 'man' : 'visit'} className="block h-28 w-full" /><div className="flex flex-1 flex-col p-3"><p className="leading-snug font-bold">{t(k)}</p><p className="mt-1 mb-3 text-sm text-soft">{t('x.price')}</p><Link to={`/app/buat-janji?paket=${k}&rs=${site}`} aria-label={`${t('x.bookShort')} ${t(k)}`} className="mt-auto flex min-h-11 items-center justify-center gap-2 rounded-lg bg-button-green font-semibold text-white hover:bg-green-text">{t('x.bookShort')}<CalendarPlus aria-hidden className="size-4" /></Link></div></li>)}</ul></section>
      <Sheet open={pick} onClose={() => setPick(false)} title={t('x.changeHosp')}>{(['siteJaksel', 'siteBogor'] as const).map((k) => <Choice key={k} name="mcu-site" label={t(k)} checked={site === k} onChange={() => { setSite(k); setPick(false); }} />)}</Sheet>
    </Screen>
  );
}
export const Articles = () => <Screen title={useT()('home.articles')}><ArticleCards list /></Screen>;
export function Article() {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const a = articles.find((x) => x.id === useParams().id);
  if (!a) return <NotFound />;
  return <Screen title={t('home.articles')}><SceneArt name={a.art} className="block h-44 w-full rounded-xl" /><h2 className="text-2xl font-bold">{a.title[lang]}</h2>{a.body[lang].map((x) => <p key={x} className="text-lg leading-relaxed">{x}</p>)}<Note k="reviewNote" /></Screen>;
}
export function NotFound() {
  const t = useT();
  return <Screen title={t('notFound')} footer={<LinkButton to="/app">{t('home')}</LinkButton>}><p>{t('notFoundBody')}</p></Screen>;
}

export function Profile() {
  const t = useT();
  const nav = useNavigate();
  const p = usePerson();
  const { largeText, set, setPayment } = useStore();
  const open = useUI((s) => s.open);
  const [pay, setPay] = useState(false);
  const who = profile[p.id];
  const locked = has(p.events, 'costSeen');
  return (
    <Screen title={t('x.profile')} back={false}>
      <div><h2 className="text-2xl font-bold">{who.name}</h2><p className="text-soft">{t('x.age', { n: who.age, city: who.city })}</p></div>
      <Rows>
        <Row icon={Users} tone="green" title={t('x.family')} body={t('x.familyB')} to="/app/keluarga" />
        <Row icon={CreditCard} title={t('x.pay')} body={t(`c.${p.payment}`)} onClick={() => setPay(true)} />
        <Row icon={Building2} title={t('x.hospital')} body={p.view && p.view.site !== 'online' ? t(siteKey[p.view.site]) : undefined} to="/app/lokasi" />
        <Row icon={Star} title={t('pt.title')} body={t('pt.body')} to="/app/poin" />
        <Row icon={Lock} title={t('x.privacy')} body={t('x.privacyB')} onClick={() => open(t('x.privacy'), <p>{t('x.privacyFull')}</p>)} />
      </Rows>
      <Rows><div className="flex min-h-14 items-center gap-3 py-2"><Languages aria-hidden className="size-6 text-brand-blue" /><span className="flex-1 font-semibold">{t('x.lang')}</span><LangSwitch /></div><Switch label={t('x.large')} body={t('x.largeB')} on={largeText} onChange={(v) => set({ largeText: v })} /></Rows>
      <Rows><Row icon={LogOut} title={t('x.role')} body={t('x.roleB')} onClick={() => nav('/')} /><ResetRow /></Rows>
      <Sheet open={pay} onClose={() => setPay(false)} title={t('x.pay')}><p className="text-soft">{t(locked ? 'c.locked' : 'x.payB')}</p>{(locked ? [p.payment] : (['jkn', 'jknPlus', 'insurance', 'direct'] as Payment[])).map((k) => <Choice key={k} name="method" label={t(`c.${k}`)} body={k === 'jknPlus' ? t('c.confirm') : undefined} checked={p.payment === k} onChange={() => setPayment(p.id, k)} />)}</Sheet>
    </Screen>
  );
}
export function LangSwitch({ dark }: { dark?: boolean }) {
  const t = useT();
  const { lang, set } = useStore();
  return <div role="group" aria-label={t('x.lang')} className={`flex rounded-full p-0.5 ${dark ? 'bg-white/15' : 'bg-[#eef2f6]'}`}>{(['id', 'en'] as const).map((l) => <button key={l} type="button" lang={l} aria-pressed={lang === l} aria-label={l === 'id' ? 'ID, Bahasa Indonesia' : 'EN, English'} onClick={() => set({ lang: l })} className={`min-h-11 min-w-12 rounded-full px-3 font-semibold ${lang === l ? 'bg-white text-brand-blue shadow-sm' : 'text-soft'}`}>{l.toUpperCase()}</button>)}</div>;
}
function ResetRow() {
  const t = useT();
  return <Row icon={RotateCcw} title={t('pn.reset')} body={t('x.roleB')} onClick={useReset()} />;
}
export function useReset() {
  const t = useT();
  const nav = useNavigate();
  const { open, close, say } = useUI.getState();
  return () => open(t('pn.reset'), <><p>{t('pn.resetAsk')}</p><Button kind="danger" onClick={() => { useStore.getState().reset(); close(); say(t('pn.resetDone')); nav('/'); }}>{t('pn.reset')}</Button><Button kind="quiet" onClick={close}>{t('cancel')}</Button></>);
}

const medical = /obat|dosis|mual|nyeri|sakit|demam|medicine|dose|pain|sick|fever/i;
export function Chat() {
  const t = useT();
  const p = usePerson();
  const patch = useStore((s) => s.patch);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ block: 'nearest' }), [p.messages.length]);
  const send = (v: string, reply?: string) => {
    if (!v.trim()) return;
    const id = Date.now();
    patch(p.id, (s) => ({ messages: [...s.messages, { id: `m${id}`, from: 'me' as const, text: v.trim() }, { id: `r${id}`, from: 'ayu' as const, text: reply ?? t(medical.test(v) ? 'x.replyMed' : 'x.reply') }].slice(-40) }));
    setText('');
  };
  const holder = p.view ? t('x.replyWho', { who: t(p.view.holder ? (`holder${p.view.holder[0].toUpperCase()}${p.view.holder.slice(1)}` as CopyKey) : 'holderNone'), why: t(p.view.reason) }) : t('x.reply');
  return (
    <Screen title={t('x.chatTitle')} footer={<form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}><input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} aria-label={t('x.chatPh')} placeholder={t('x.chatPh')} className="min-h-12 min-w-0 flex-1 rounded-xl bg-paper px-4 ring-1 ring-[#8896a4] ring-inset placeholder:text-soft" /><button type="submit" disabled={!text.trim()} aria-label={t('x.send')} className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-blue text-white disabled:bg-[#e4e7eb] disabled:text-soft"><Send className="size-5" /></button></form>}>
      <div className="space-y-3" aria-live="polite"><Bubble blue name="Ayu" text={t('x.hello')} />{p.messages.map((m) => <Bubble key={m.id} me={m.from === 'me'} blue={m.from === 'ayu'} name={m.from === 'me' ? t('holderYou') : m.from === 'ayu' ? 'Ayu' : 'Nadia'} text={m.key ? t(m.key) : m.text} />)}<div ref={end} /></div>
      <div className="flex flex-wrap gap-2">{([['x.qr1', holder], ['x.qr2', t('x.replyCome')], ['x.qr3', t('x.replyPapers')]] as const).map(([k, r]) => <button key={k} type="button" onClick={() => send(t(k), r)} className="min-h-11 rounded-full bg-white px-4 text-left font-medium text-brand-blue hairline hover:bg-sky-tint">{t(k)}</button>)}</div>
      <Note k="x.canned" />
    </Screen>
  );
}

export function Faq() {
  const t = useT();
  return <Screen title={t('x.askTitle')} footer={<LinkButton kind="secondary" to="/app/pesan">{t('helpAyu')}</LinkButton>}><div className="space-y-3">{([1, 2, 3] as const).map((n) => <details key={n} className="rounded-2xl bg-white px-4 hairline"><summary className="flex min-h-14 cursor-pointer items-center py-2 font-semibold">{t(`x.fq${n}`)}</summary><p className="pb-4">{t(`x.fa${n}`)}</p></details>)}</div></Screen>;
}

export function Danger() {
  const t = useT();
  return (
    <Screen title={t('x.sign')} footer={<Link to="/app/pesan" className="flex min-h-12 items-center justify-center font-semibold text-brand-blue underline underline-offset-4">{t('x.notUrgent')}</Link>}>
      <h2 className="text-2xl font-bold">{t('x.signLead')}</h2><EmergencyBar />
      <ol className="space-y-4">{(['x.sign1', 'x.sign2', 'x.sign3'] as const).map((k, i) => <li key={k} className="flex gap-4 text-lg"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-white font-bold text-[#b23330] ring-2 ring-emergency ring-inset">{i + 1}</span><span>{t(k)}</span></li>)}</ol>
      <Note k="reviewNote" />
    </Screen>
  );
}

export function Journey() {
  const t = useT();
  const p = usePerson();
  const now = p.view?.chapter ?? 0;
  const next = nextStep(p);
  return (
    <Screen title={t('j.title')} back={false} footer={p.view ? <LinkButton to={next.to}>{t(next.label)}</LinkButton> : <><LinkButton to="/app/mulai">{t('door.start')}</LinkButton><LinkButton kind="secondary" to="/app/kenal">{t('door.know')}</LinkButton></>}>
      {!p.view && <p className="text-lg">{t('j.intro')}</p>}
      <ol>{([1, 2, 3, 4, 5, 6] as const).map((c) => {
        const state = c < now ? 'done' : c === now ? 'now' : 'later';
        return (
          <li key={c} className="relative flex gap-4 pb-5 last:pb-0">
            {c < 6 && <span aria-hidden className={`absolute top-10 bottom-0 left-[1.1875rem] w-0.5 ${state === 'done' ? 'bg-button-green' : 'bg-[#d3dde6]'}`} />}
            <span className={`relative grid size-10 shrink-0 place-items-center rounded-full font-bold ${state === 'done' ? 'bg-button-green text-white' : state === 'now' ? 'bg-brand-blue text-white' : 'bg-white text-soft ring-2 ring-[#d3dde6] ring-inset'}`}>{c}</span>
            <div className={`min-w-0 flex-1 ${state === 'now' ? '-mt-2 rounded-2xl bg-sky-tint p-4' : 'pt-1.5'}`}>
              <p className="flex items-baseline justify-between gap-2"><span className="text-lg font-bold">{t(`ch${c}`)}</span><span className={`text-sm font-medium ${state === 'done' ? 'text-green-text' : state === 'now' ? 'text-brand-blue' : 'text-soft'}`}>{p.view ? t(state === 'done' ? 'j.done' : state === 'now' ? 'j.now' : 'j.later') : ''}</span></p>
              {state !== 'done' && <><p className="font-medium">{t(`chq${c}`)}</p><p className="mt-0.5 text-soft">{t(`j.e${c}`)}</p></>}
              {state === 'now' && p.view && <p className="mt-2 font-semibold">{t('dayN', { n: p.view.day })}. {t(p.view.reason)}</p>}
            </div>
          </li>);
      })}</ol>
      {p.view && <LinkButton kind="secondary" to="/app/passport/status">{t('home.openPassport')}</LinkButton>}
    </Screen>
  );
}
