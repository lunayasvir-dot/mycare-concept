import { Building2, Flower2, HeartHandshake, Stethoscope, Trophy, UsersRound } from 'lucide-react';
import { useT } from '@/data/copy';
import { Avatar } from '@/ui/art';
import { Card, LinkButton, Row, Rows, Tag } from '@/ui/kit';
import { Screen } from '@/ui/Screen';

export function WhyTrust() {
  const t = useT();
  return (
    <Screen title={t('w.title')} chapter={1} footer={<LinkButton to="/app/kenal">{t('door.know')}</LinkButton>}>
      <h2 className="text-2xl font-bold text-brand-blue">{t('promise')}</h2>
      <Card tone="sky"><h3 className="text-lg font-bold">{t('w.clock')}</h3><p className="mt-1">{t('w.clockBody')}</p></Card>
      <section><h3 className="mb-2 text-lg font-bold">{t('w.team')}</h3>
        <Rows>
          <Row title={t('w.nav')} body={t('w.navBody')} end={<Avatar tone="green" size={44} />} />
          <Row icon={Stethoscope} title={t('w.doc')} body={t('w.docBody')} />
          <Row icon={HeartHandshake} tone="green" title={t('w.comp')} body={t('w.compBody')} />
        </Rows></section>
      <section><h3 className="text-lg font-bold">{t('w.voices')}</h3><p className="mt-1 mb-3">{t('w.voicesBody')}</p>
        <ul className="grid grid-cols-2 gap-3">
          {([[HeartHandshake, 'w.v1'], [Flower2, 'w.v2'], [Trophy, 'w.v3'], [Building2, 'w.v4']] as const).map(([I, k]) => <li key={k}><Card className="h-full"><I aria-hidden className="mb-2 size-6 text-green-text" /><p className="font-semibold">{t(k)}</p></Card></li>)}
        </ul></section>
      <section><h3 className="mb-2 text-lg font-bold">{t('w.results')}</h3>
        <Rows>{(['w.r1', 'w.r2', 'w.r3'] as const).map((k) => <Row key={k} icon={UsersRound} title={t(k)} body={t('w.empty')} end={<Tag>–</Tag>} />)}</Rows></section>
    </Screen>
  );
}
