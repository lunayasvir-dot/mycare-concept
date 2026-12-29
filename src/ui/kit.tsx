import { Check, ChevronRight, Info, X, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { createContext, useContext, useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { useT, type CopyKey } from '@/data/copy';
import { useUI } from './uiStore';

const look = {
  primary: 'bg-button-green text-white hover:bg-green-text',
  blue: 'bg-brand-blue text-white hover:bg-[#00558f]',
  secondary: 'bg-white text-brand-blue ring-1 ring-inset ring-[#b9d3e6] hover:bg-sky-tint',
  quiet: 'text-brand-blue hover:bg-sky-tint',
  danger: 'bg-white text-[#b23330] ring-1 ring-inset ring-[#e6b5b3] hover:bg-[#fdf2f2]',
};
const base = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-center text-base leading-snug font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98]';
type Look = keyof typeof look;

export function Button({ kind = 'primary', wide = true, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kind?: Look; wide?: boolean }) {
  return <button type="button" {...p} className={`${base} ${look[kind]} ${wide ? 'w-full' : ''} disabled:bg-[#e4e7eb] disabled:text-soft disabled:ring-0 ${className}`} />;
}
export function LinkButton({ to, kind = 'primary', wide = true, className = '', children, onClick }: { to: string; kind?: Look; wide?: boolean; className?: string; children: ReactNode; onClick?: () => void }) {
  return <Link to={to} onClick={onClick} className={`${base} ${look[kind]} ${wide ? 'w-full' : ''} ${className}`}>{children}</Link>;
}

export function Card({ children, className = '', tone = 'white' }: { children: ReactNode; className?: string; tone?: 'white' | 'sky' | 'green' | 'amber' | 'grey' }) {
  const t = { white: 'bg-white hairline shadow-card', sky: 'bg-sky-tint', green: 'bg-green-tint', amber: 'bg-amber-tint', grey: 'bg-[#eef2f6]' }[tone];
  return <div className={`rounded-2xl p-4 ${t} ${className}`}>{children}</div>;
}

export function Tag({ children, tone = 'grey' }: { children: ReactNode; tone?: 'grey' | 'blue' | 'green' | 'amber' | 'red' }) {
  const t = { grey: 'bg-[#eef2f6] text-soft', blue: 'bg-sky-tint text-[#00558f]', green: 'bg-green-tint text-[#006b35]', amber: 'bg-amber text-ink', red: 'bg-emergency text-white' }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm leading-5 font-medium ${t}`}>{children}</span>;
}
export const SampleTag = () => <Tag>{useT()('sample')}</Tag>;

export function Note({ k }: { k: CopyKey }) {
  return <p className="flex items-start gap-1.5 text-sm text-soft"><Info aria-hidden className="mt-0.5 size-4 shrink-0" />{useT()(k)}</p>;
}

/** A medical word that explains itself when tapped. */
export function Term({ k, children }: { k: 'board' | 'passport' | 'navigator' | 'pathology' | 'payer'; children?: ReactNode }) {
  const t = useT();
  const open = useUI((s) => s.open);
  return (
    <button type="button" onClick={() => open(t(`term.${k}`), <p>{t(`term.${k}Body`)}</p>)}
      className="relative inline font-[inherit] text-inherit underline decoration-app-blue decoration-dotted decoration-2 underline-offset-4 before:absolute before:-inset-x-1 before:-inset-y-2.5">
      {children ?? t(`term.${k}`)}
    </button>
  );
}

export function Row({ icon: Icon, title, body, to, onClick, end, tone = 'blue' }: { icon?: LucideIcon; title: ReactNode; body?: ReactNode; to?: string; onClick?: () => void; end?: ReactNode; tone?: 'blue' | 'green' | 'red' }) {
  const c = { blue: 'bg-sky-tint text-brand-blue', green: 'bg-green-tint text-green-text', red: 'bg-[#fbe9e8] text-[#b23330]' }[tone];
  const inner = (
    <>
      {Icon && <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${c}`}><Icon aria-hidden className="size-[1.375rem]" /></span>}
      <span className="min-w-0 flex-1 text-left">
        <span className="block font-semibold">{title}</span>
        {body && <span className="block text-[0.9375rem] leading-snug text-soft">{body}</span>}
      </span>
      {end ?? ((to || onClick) && <ChevronRight aria-hidden className="size-5 shrink-0 text-[#8896a4]" />)}
    </>
  );
  const cls = 'flex min-h-14 w-full items-center gap-3 py-2.5';
  if (to) return <Link to={to} className={cls}>{inner}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}
export const Rows = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <Card className={`divide-y divide-line !py-1 ${className}`}>{children}</Card>
);

export function Choice({ label, body, checked, onChange, type = 'radio', name }: { label: ReactNode; body?: ReactNode; checked: boolean; onChange: () => void; type?: 'radio' | 'checkbox'; name: string }) {
  return (
    <label className={`flex min-h-14 items-center gap-3 rounded-2xl px-4 py-3 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-app-blue ${checked ? 'bg-sky-tint ring-2 ring-brand-blue ring-inset' : 'bg-white ring-1 ring-line ring-inset hover:bg-paper'}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        {body && <span className="block text-[0.9375rem] leading-snug text-soft">{body}</span>}
      </span>
      <span aria-hidden className={`grid size-6 shrink-0 place-items-center ${type === 'radio' ? 'rounded-full' : 'rounded-md'} ${checked ? 'bg-brand-blue text-white' : 'ring-1 ring-[#8896a4] ring-inset'}`}>
        {checked && <Check className="size-4" strokeWidth={3} />}
      </span>
    </label>
  );
}

export function Switch({ label, body, on, onChange }: { label: string; body: string; on: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <span id={id} className="block font-semibold">{label}</span>
        <span className="block text-[0.9375rem] leading-snug text-soft">{body}</span>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} onClick={() => onChange(!on)} className="grid h-11 w-14 shrink-0 place-items-center rounded-full">
        <span className={`relative block h-8 w-14 rounded-full transition-colors ${on ? 'bg-button-green' : 'bg-[#8896a4]'}`}>
          <span className={`absolute top-1 left-1 grid size-6 place-items-center rounded-full bg-white transition-transform ${on ? 'translate-x-6' : ''}`}>
            {on ? <Check className="size-4 text-green-text" strokeWidth={3} /> : <X className="size-3.5 text-soft" strokeWidth={3} />}
          </span>
        </span>
      </button>
    </div>
  );
}

export function ProgressLine({ at, of }: { at: number; of: number }) {
  return (
    <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={of} aria-valuenow={at} aria-label={`${at}/${of}`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#dbe5ee]">
          <motion.span initial={false} animate={{ scaleX: i < at ? 1 : 0 }} transition={{ duration: 0.25 }} className="block h-full origin-left rounded-full bg-action-green" />
        </span>
      ))}
    </div>
  );
}

/** Sheets open inside the phone frame, or over the whole page on wide layouts. */
export const SheetHost = createContext<HTMLElement | null>(null);

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const host = useContext(SheetHost);
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    return () => before?.focus?.();
  }, [open]);
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    if (e.key.startsWith('Arrow')) e.stopPropagation();
    if (e.key !== 'Tab' || !box.current) return;
    const all = [...box.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,textarea,select')];
    const first = all[0], last = all.at(-1);
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  };
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={`${host ? 'absolute' : 'fixed'} inset-0 z-50 flex items-end justify-center ${host ? '' : 'md:items-center'}`} onKeyDown={keys}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="absolute inset-0 bg-ink/45" onClick={onClose} />
          <motion.div ref={box} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}
            className={`relative max-h-[85%] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 outline-none ${host ? '' : 'md:rounded-3xl'}`}>
            <div className="mb-3 flex items-start gap-3">
              <h2 id={titleId} className="flex-1 pt-1.5 text-xl font-bold">{title}</h2>
              <button type="button" onClick={onClose} aria-label={t('close')} className="-mt-0.5 -mr-1.5 grid size-11 place-items-center rounded-full hover:bg-paper"><X className="size-5" /></button>
            </div>
            <div className="space-y-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    host ?? document.body,
  );
}

/** Opens the standard "this is only a demo" explanation. */
export function useOutside() {
  const t = useT();
  const open = useUI((s) => s.open);
  return (body?: CopyKey) => open(t(body ? 'simTitle' : 'outside'), <p>{t(body ?? 'outsideBody')}</p>);
}

/** Items enter one after another, once. */
export const Enter = ({ i = 0, children, className }: { i?: number; children: ReactNode; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: i * 0.06, ease: 'easeOut' }}>{children}</motion.div>
);
