import { ArrowRightLeft, Check } from 'lucide-react';
import { has } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { Avatar } from '@/ui/art';
import { Button, Card, Enter, LinkButton, SampleTag } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

export function Pendamping() {
  const t = useT();
  const p = usePerson();
  const { patch } = useStore.getState();
  const set = (companion: typeof p.companion) => patch(p.id, { companion });
  const passed = (p.companion !== 'accepted' ? [false, false, false, false, false] : [has(p.events, 'diagnosisConfirmed'), p.questions.length > 0, has(p.events, 'treatmentStarted'), has(p.events, 'stepRecovered'), has(p.events, 'completed')]);
  const next = nextStep(p);
  return (
    <Screen title={t('m.title')} chapter={5} footer={p.companion === 'none' ? <><Button onClick={() => set('accepted')}>{t('m.yes')}</Button><Button kind="quiet" onClick={() => set('declined')}>{t('m.no')}</Button></> : <LinkButton to={next.to}>{t(next.label)}</LinkButton>}>
      <Card tone="green" className="flex items-center gap-4 !p-5"><Avatar tone="green" hair="veil" size={76} /><div><h2 className="text-xl font-bold">{t('m.lina')}</h2><p className="mt-0.5">{t('m.linaB')}</p></div></Card>
      {p.companion !== 'none' && <Enter><Card><p className="font-medium">{t(p.companion === 'accepted' ? 'm.accepted' : 'm.declined')}</p><button type="button" onClick={() => set(p.companion === 'accepted' ? 'declined' : 'accepted')} className="mt-1 min-h-11 font-semibold text-brand-blue underline underline-offset-4">{t(p.companion === 'accepted' ? 'm.stop' : 'm.yes')}</button></Card></Enter>}
      <section><h3 className="mb-3 text-lg font-bold">{t('m.moments')}</h3><ol className="space-y-2.5">{passed.map((d, i) => <li key={i} className="flex items-center gap-3"><span className={`grid size-8 shrink-0 place-items-center rounded-full font-bold ${d ? 'bg-button-green text-white' : 'bg-white text-green-text ring-2 ring-button-green ring-inset'}`}>{d ? <Check aria-hidden className="size-4" strokeWidth={3} /> : i + 1}</span><span className="font-medium">{t(`m.m${i + 1}` as CopyKey)}</span></li>)}</ol></section>
      <p className="font-medium">{t('m.lim')}</p>
      <section><div className="mb-3 flex items-center justify-between"><h3 className="text-lg font-bold">{t('m.chat')}</h3><SampleTag /></div>
        <div className="space-y-3">
          <Bubble me text={t('m.c1')} name="Rina" /><Bubble text={t('m.c2')} name="Lina" />
          <p className="flex items-center justify-center gap-2 text-sm font-semibold text-brand-blue"><ArrowRightLeft aria-hidden className="size-4" />{t('m.passed')}</p>
          <Bubble text={t('m.c3')} name="Ayu" blue /><Bubble text={t('m.c4')} name="Lina" />
        </div></section>
    </Screen>
  );
}

export function Bubble({ text, name, me, blue }: { text: string; name: string; me?: boolean; blue?: boolean }) {
  return <div className={`flex flex-col ${me ? 'items-end' : 'items-start'}`}><span className="mb-0.5 px-1 text-sm text-soft">{name}</span><p className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${me ? 'rounded-br-md bg-brand-blue text-white' : blue ? 'rounded-bl-md bg-sky-tint' : 'rounded-bl-md bg-white hairline'}`}>{text}</p></div>;
}
