import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { has } from '@/core/clock';
import { nextStep } from '@/core/nextStep';
import { usePerson, useStore } from '@/core/store';
import { useT } from '@/data/copy';
import { Button, Card, LinkButton, Rows } from '@/ui/kit';
import { Screen } from '@/ui/Screen';
import { useUI } from '@/ui/uiStore';

export function Questions() {
  const t = useT();
  const p = usePerson();
  const { id, questions, events } = p;
  const { patch, side } = useStore.getState();
  const say = useUI((s) => s.say);
  const [text, setText] = useState('');
  const full = questions.length >= 5;
  const second = questions.some((q) => q.text === t('q.i4'));
  const add = (v: string) => {
    if (!v.trim() || full || questions.some((q) => q.text === v)) return;
    patch(id, (s) => ({ questions: [...s.questions, { id: `q${Date.now()}`, text: v.trim(), done: false }] }));
    if (v === t('q.i4') && !has(events, 'secondOpinion')) side(id, 'secondOpinion', { reason: 'r.secondOpinion', by: 'patient', holderAfter: 'mayapada' });
    setText('');
  };
  const remove = (qid: string) => { const before = questions; patch(id, { questions: questions.filter((q) => q.id !== qid) }); say(t('q.removed'), () => patch(id, { questions: before })); };
  const next = nextStep(p);
  const ideas = [t('q.i1'), t('q.i2'), t('q.i3'), t('q.i4')].filter((i) => !questions.some((q) => q.text === i));
  return (
    <Screen title={t('q.title')} chapter={3} footer={questions.length > 0 && next.to !== '/app/pertanyaan' ? <LinkButton to={next.to}>{t(next.label)}</LinkButton> : undefined}>
      <div><h2 className="text-2xl font-bold">{t('q.lead')}</h2><p className="mt-1 text-soft">{t('q.body')}</p></div>
      {questions.length ? (
        <Rows>{questions.map((q) => (
          <div key={q.id} className="flex items-center gap-1">
            <label className="flex min-h-14 flex-1 items-center gap-3 py-2"><input type="checkbox" checked={q.done} onChange={() => patch(id, { questions: questions.map((x) => (x.id === q.id ? { ...x, done: !x.done } : x)) })} className="size-6 shrink-0 accent-[#00843F]" /><span className={q.done ? 'text-soft line-through' : ''}>{q.text}</span></label>
            <button type="button" onClick={() => remove(q.id)} aria-label={`${t('q.remove')}: ${q.text}`} className="grid size-11 shrink-0 place-items-center rounded-full text-soft hover:bg-paper"><Trash2 className="size-5" /></button>
          </div>))}</Rows>
      ) : <p className="text-soft">{t('q.empty')}</p>}
      {second && <Card tone="sky"><p>{t('q.second')}</p></Card>}
      {full ? <p className="text-soft">{t('q.full')}</p> : <>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(text); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={140} aria-label={t('q.ph')} placeholder={t('q.ph')} className="min-h-12 min-w-0 flex-1 rounded-xl bg-white px-4 ring-1 ring-[#8896a4] ring-inset placeholder:text-soft" />
          <Button type="submit" kind="blue" wide={false} disabled={!text.trim()}>{t('q.add')}</Button>
        </form>
        {ideas.length > 0 && <section><h3 className="mb-2 font-bold">{t('q.ideas')}</h3><div className="space-y-2">{ideas.map((i) => <button key={i} type="button" onClick={() => add(i)} className="flex min-h-12 w-full items-center gap-3 rounded-xl bg-white px-4 py-2 text-left hairline hover:bg-sky-tint"><Plus aria-hidden className="size-5 shrink-0 text-brand-blue" />{i}</button>)}</div></section>}
      </>}
    </Screen>
  );
}
