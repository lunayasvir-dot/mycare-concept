import { ArrowLeft, FastForward, LifeBuoy } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { nextScripted } from '@/core/scripts';
import { usePerson, useStore } from '@/core/store';
import { useT, type CopyKey } from '@/data/copy';
import { holderIcon } from './ClockRing';
import { chapterKey, holderLabel } from './labels';
import { useUI } from './uiStore';

/** Where am I, what day is it, who is responsible. Shown on every care screen. */
function CaseLine({ chapter }: { chapter?: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const t = useT();
  const { view } = usePerson();
  if (!view) return chapter ? <p className="px-5 pb-2 text-sm font-medium text-soft">{chapter}. {t(chapterKey(chapter))}</p> : null;
  const Icon = view.holder ? holderIcon[view.holder] : null;
  return (
    <Link to="/app/passport/status" className="flex min-h-11 items-center gap-2 border-t border-line bg-paper px-5 text-sm" data-testid="case-line">
      {chapter && <span className="font-semibold text-brand-blue">{chapter}. {t(chapterKey(chapter))}</span>}
      <span className="ml-auto font-medium tabular-nums">{t('dayN', { n: view.day })}</span>
      <span className="flex items-center gap-1 text-soft">{Icon && <Icon aria-hidden className="size-4" />}{view.holder ? t('heldShort', { who: t(holderLabel(view.holder, true)) }) : t('holderNone')}</span>
    </Link>
  );
}

export function Screen({ title, chapter, children, footer, back = true, onBack, kicker }: {
  title: string; chapter?: 1 | 2 | 3 | 4 | 5 | 6; children: ReactNode; footer?: ReactNode; back?: boolean; onBack?: () => void; kicker?: ReactNode;
}) {
  const t = useT();
  const nav = useNavigate();
  const setHelp = useUI((s) => s.setHelp);
  const h = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.title = `${title} · MyCare`;
    h.current?.focus({ preventScroll: true });
    body.current?.scrollTo(0, 0);
  }, [title]);
  const goBack = onBack ?? (() => (window.history.state?.idx > 0 ? nav(-1) : nav('/app')));
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="shrink-0 bg-white shadow-[0_1px_0_var(--color-line)]">
        <div className="flex min-h-14 items-center gap-1 px-2.5">
          <span className="flex w-16 shrink-0">{back && <button type="button" onClick={goBack} aria-label={t('back')} className="grid size-11 place-items-center rounded-full hover:bg-sky-tint"><ArrowLeft className="size-6" /></button>}</span>
          <h1 ref={h} tabIndex={-1} className="min-w-0 flex-1 py-2 text-center text-lg leading-tight font-bold">{title}</h1>
          <button type="button" onClick={() => setHelp(true)} className="flex min-h-11 w-16 shrink-0 flex-col items-center justify-center rounded-lg text-[0.6875rem] leading-tight font-semibold text-brand-blue hover:bg-sky-tint"><LifeBuoy aria-hidden className="size-5" />{t('help')}</button>
        </div>
        {kicker ?? <CaseLine chapter={chapter} />}
      </header>
      <div ref={body} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-paper px-5 pt-5 pb-8 focus-visible:-outline-offset-3" tabIndex={0} role="region" aria-label={title}><div className="space-y-5">{children}</div></div>
      {footer && <div className="shrink-0 space-y-2 border-t border-line bg-white px-5 py-3">{footer}</div>}
    </div>
  );
}

/** Speeds the story up while someone else is working. Dashed, so it never looks like part of the app. */
export function SimNext({ k, onStep }: { k: CopyKey; onStep?: () => void }) {
  const t = useT();
  const { id, events, payment } = usePerson();
  const step = useStore((s) => s.step);
  const next = nextScripted(id, events, payment);
  if (!next) return null;
  return (
    <button type="button" data-testid="sim-next" onClick={() => { step(id); onStep?.(); }}
      className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-dashed border-[#a9bccb] bg-white px-4 py-2.5 text-left hover:bg-paper">
      <FastForward aria-hidden className="size-5 shrink-0 text-soft" />
      <span className="min-w-0 flex-1"><span className="block text-sm text-soft">{t('simTime')}: {t('simSkip', { n: Math.max(next.day, events.at(-1)?.day ?? 0) })}</span><span className="block font-medium">{t(k)}</span></span>
    </button>
  );
}
