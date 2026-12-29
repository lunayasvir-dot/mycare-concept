import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { usePerson, useStore, type ShareKey } from '@/core/store';
import { useT } from '@/data/copy';
import { Avatar } from '@/ui/art';
import { Button, Card, LinkButton, Rows, Sheet, Switch } from '@/ui/kit';
import { nextStep } from '@/core/nextStep';
import { Screen } from '@/ui/Screen';

const keys: ShareKey[] = ['clock', 'cost', 'messages', 'results'];

export function Keluarga() {
  const t = useT();
  const p = usePerson();
  const { patch } = useStore.getState();
  const [ask, setAsk] = useState(false);
  const { sharing, log } = p;
  const day = p.view?.day ?? 0;
  const next = nextStep(p);
  const write = (key: (typeof log)[number]['key']) => [{ day, key }, ...log].slice(0, 12);
  if (p.id !== 'rina') return <Screen title={t('f.title')} chapter={5}><p>{t('outsideBody')}</p></Screen>;
  if (!sharing.active) {
    return (
      <Screen title={t('f.title')} chapter={5} footer={<Button onClick={() => patch('rina', { sharing: { ...sharing, active: true, results: false }, log: write('log.invited') })}><UserPlus aria-hidden className="size-5" />{t('f.invite')}</Button>}>
        <h2 className="text-2xl font-bold">{t('f.lead')}</h2><Card tone="green" className="flex items-center gap-4"><Avatar tone="green" size={64} /><p>{t('f.inviteB')}</p></Card>
        {log.length > 0 && <Log log={log} />}
      </Screen>
    );
  }
  return (
    <Screen title={t('f.title')} chapter={5} footer={<LinkButton to={next.to}>{t(next.label)}</LinkButton>}>
      <Card tone="green" className="flex items-center gap-4"><Avatar tone="green" size={56} /><div><h2 className="text-lg font-bold">{t('f.nadia')}</h2><p>{t('f.own')}</p></div></Card>
      <p>{t('f.lead')}</p>
      <Rows>{keys.map((k) => <Switch key={k} label={t(`f.${k}`)} body={t(`f.${k}B`)} on={sharing[k]} onChange={(v) => patch('rina', { sharing: { ...sharing, [k]: v }, log: write(`log.${k}`) })} />)}</Rows>
      <Card tone="grey" className="@container"><h3 className="mb-2 font-bold">{t('f.sees')}</h3><ul className="grid gap-1.5 @xs:grid-cols-2">{keys.map((k) => <li key={k} className={`flex items-center gap-2 ${sharing[k] ? '' : 'text-soft line-through'}`}>{sharing[k] ? <Eye aria-hidden className="size-4 shrink-0 text-green-text" /> : <EyeOff aria-hidden className="size-4 shrink-0" />}{t(`f.${k}`)}</li>)}</ul></Card>
      <Button kind="danger" onClick={() => setAsk(true)}>{t('f.stop')}</Button>
      <Log log={log} />
      <Sheet open={ask} onClose={() => setAsk(false)} title={t('f.stopAsk')}><p>{t('f.stopB')}</p><Button kind="danger" onClick={() => { patch('rina', { sharing: { ...sharing, active: false }, log: write('log.stopped') }); setAsk(false); }}>{t('f.stop')}</Button><Button kind="quiet" onClick={() => setAsk(false)}>{t('cancel')}</Button></Sheet>
    </Screen>
  );
}

function Log({ log }: { log: { day: number; key: Parameters<ReturnType<typeof useT>>[0] }[] }) {
  const t = useT();
  return <section><h3 className="mb-1 font-bold">{t('f.log')}</h3>{log.length ? <ul className="divide-y divide-line">{log.map((l, i) => <li key={i} className="flex gap-3 py-2.5"><span className="w-16 shrink-0 text-soft">{t('dayN', { n: l.day })}</span>{t(l.key)}</li>)}</ul> : <p className="text-soft">{t('f.logEmpty')}</p>}</section>;
}
