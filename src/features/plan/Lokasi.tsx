import { motion } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { has } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import { cities, jaksel, java, placeKey, suggest, sumatra, type City } from '@/data/places';
import { useT, type CopyKey } from '@/data/copy';
import { Button, Card, Note, Sheet, Tag } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

const W = 350, H = 250, KM = 111;

export function CareMap({ city }: { city: City }) {
  const t = useT();
  const res = suggest(city);
  const dest = res === 'network' ? jaksel : city.capable;
  const mid: [number, number] = res === 'network' ? [(city.at[0] + dest[0]) / 2, (city.at[1] + dest[1]) / 2] : city.at;
  // The view always fits the 80 km circle and, for the partner city, the hub in Jakarta.
  const showHub = res !== 'capable';
  const centre: [number, number] = city.id === 'lampung' ? [(city.at[0] + jaksel[0]) / 2, (city.at[1] + jaksel[1]) / 2] : mid;
  const span = city.id === 'lampung' ? 330 : 250;
  const k = W / span;
  const px = ([lon, lat]: [number, number]): [number, number] => [W / 2 + (lon - centre[0]) * KM * k, H / 2 - (lat - centre[1]) * KM * k];
  const land = (pts: [number, number][]) => `M${pts.map((p) => px(p).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
  const [hx, hy] = px(city.at);
  const [dx, dy] = res === 'partner' ? [hx + 34, hy - 30] : px(dest);
  const [jx, jy] = px(jaksel);
  const bend = `M${hx} ${hy}Q${(hx + dx) / 2 + (hy - dy) * 0.35} ${(hy + dy) / 2 - 12} ${dx} ${dy}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full rounded-2xl bg-[#d9ebf7]" role="img" aria-label={t('l.map', { city: city.name })} key={city.id}>
      <g fill="#fff" stroke="#c5d9e6" strokeWidth="1.5" strokeLinejoin="round"><path d={land(java)} /><path d={land(sumatra)} /></g>
      <motion.circle cx={hx} cy={hy} r={80 * k} fill="#0079CA" fillOpacity=".1" stroke="#0079CA" strokeWidth="1.5" strokeOpacity=".55" style={{ transformOrigin: `${hx}px ${hy}px`, transformBox: 'view-box' }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }} />
      {showHub && res === 'partner' && <><path d={`M${jx} ${jy}L${dx} ${dy}`} stroke="#8896A4" strokeWidth="1.5" strokeDasharray="2 5" /><circle cx={jx} cy={jy} r="5" fill="#fff" stroke="#0066AC" strokeWidth="2.5" /><text x={jx - 8} y={jy + 20} textAnchor="middle" fontSize="13" fill="#1F2933">Jakarta Selatan</text></>}
      <mask id={`m-${city.id}`}><motion.path d={bend} fill="none" stroke="#fff" strokeWidth="8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, delay: 0.45, ease: 'easeInOut' }} /></mask>
      <path d={bend} fill="none" stroke="#00843F" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" mask={`url(#m-${city.id})`} />
      <circle cx={hx} cy={hy} r="7" fill="#0066AC" stroke="#fff" strokeWidth="2.5" /><text x={hx} y={hy + 23} textAnchor="middle" fontSize="13" fontWeight="600" fill="#1F2933">{city.name}</text>
      <motion.g initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.25 }}><circle cx={dx} cy={dy} r="13" fill="#00843F" stroke="#fff" strokeWidth="2.5" /><path d={`M${dx} ${dy - 5.5}v11M${dx - 5.5} ${dy}h11`} stroke="#fff" strokeWidth="3" strokeLinecap="round" /></motion.g>
    </svg>
  );
}

export function Lokasi() {
  const t = useT();
  const nav = useNavigate();
  const p = usePerson();
  const { patch, side } = useStore.getState();
  const [ask, setAsk] = useState(false);
  const city = cities.find((c) => c.id === (p.city || (p.id === 'rina' ? 'lampung' : 'bogor')))!;
  const res = suggest(city);
  const planned = has(p.events, 'planSigned');
  const moved = has(p.events, 'hospitalChanged');
  const go = () => { patch(p.id, { placeSeen: true }); nav(planned ? nextStep({ ...p, placeSeen: true }).to : p.view ? nextStep(p).to : '/app/mulai'); };
  return (
    <Screen title={t('l.title')} chapter={4} footer={<Button onClick={go}>{t(planned ? nextStep({ ...p, placeSeen: true }).label : p.view ? nextStep(p).label : 'door.start')}</Button>}>
      <fieldset><legend className="mb-2 font-semibold">{t('l.home')}</legend>
        <div className="flex flex-wrap gap-2">{cities.map((c) => (
          <label key={c.id} className={`flex min-h-11 items-center rounded-full px-4 font-medium has-focus-visible:outline-3 has-focus-visible:outline-app-blue ${c.id === city.id ? 'bg-brand-blue text-white' : 'bg-white hairline hover:bg-sky-tint'}`}><input type="radio" name="city" className="sr-only" checked={c.id === city.id} onChange={() => patch(p.id, { city: c.id })} />{c.name}</label>))}</div></fieldset>
      <div><CareMap city={city} /><p className="mt-1.5 text-sm text-soft">{t('l.circle')}</p></div>
      <div aria-live="polite" data-testid="place"><h2 className="text-2xl font-bold text-green-text">{t(placeKey[res])}</h2><p className="mt-1.5">{t(`l.${res}Why` as CopyKey, { city: city.name, km: city.km })}</p><p className="mt-2"><Tag>{t('l.straight')}: ± {city.km} km</Tag></p></div>
      {moved && <Card tone="sky"><p>{t('l.changed')}</p></Card>}
      <div className="space-y-1.5"><Note k="l.n1" /><Note k="l.n2" /></div>
      {p.view && !moved && !p.view.completed && <Button kind="secondary" onClick={() => setAsk(true)}>{t('l.change')}</Button>}
      <Sheet open={ask} onClose={() => setAsk(false)} title={t('l.changeAsk')}><p>{t('l.changeBody')}</p>
        <Button onClick={() => { side(p.id, 'hospitalChanged', { reason: 'r.changing', by: 'patient', holderAfter: 'mayapada', site: 'chosen' }); setAsk(false); }}>{t('l.changeYes')}</Button><Button kind="quiet" onClick={() => setAsk(false)}>{t('cancel')}</Button></Sheet>
    </Screen>
  );
}
