import { Building2, Check, Hospital, UserRound, Wallet, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CaseView } from '@/core/clock';
import type { Holder } from '@/core/types';
import { useT } from '@/data/copy';
import { holderLabel } from './labels';

export const holderIcon: Record<Holder, LucideIcon> = { patient: UserRound, partner: Hospital, mayapada: Building2, payer: Wallet };
const order: Holder[] = ['patient', 'partner', 'mayapada', 'payer'];

/** Each quarter of the ring belongs to one holder. The token travels to whoever holds the case now. */
export function ClockRing({ view, size = 132, tone = 'blue' }: { view: CaseView; size?: number; tone?: 'blue' | 'green' }) {
  const t = useT();
  const at = view.holder ? order.indexOf(view.holder) : -1;
  const Icon = view.holder ? holderIcon[view.holder] : Check;
  const main = view.completed || tone === 'green' ? 'var(--color-button-green)' : 'var(--color-brand-blue)';
  const r = 44;
  const arc = 2 * Math.PI * r;
  const token = size * 0.25;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${t('dayN', { n: view.day })}. ${t(holderLabel(view.holder))}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-[135deg]" aria-hidden>
        {view.completed
          ? <circle cx="50" cy="50" r={r} fill="none" stroke={main} strokeWidth="5" />
          : order.map((h, i) => (
              <circle key={h} cx="50" cy="50" r={r} fill="none" strokeWidth="5" strokeLinecap="round"
                stroke={i === at ? main : '#dbe5ee'} strokeDasharray={`${arc / 4 - 9} ${arc}`} strokeDashoffset={-(arc / 4) * i - 4.5}
                style={{ transition: 'stroke 450ms ease' }} />
            ))}
      </svg>
      {!view.completed && (
        <motion.div aria-hidden className="absolute inset-0" initial={false} animate={{ rotate: at * 90 }} transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}>
          <motion.span initial={false} animate={{ rotate: -at * 90 }} transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
            className="absolute left-1/2 grid place-items-center rounded-full border-[3px] border-white text-white" style={{ width: token, height: token, marginLeft: -token / 2, top: size * 0.06 - token / 2, background: main }}>
            <Icon style={{ width: token * 0.5, height: token * 0.5 }} strokeWidth={2.4} />
          </motion.span>
        </motion.div>
      )}
      <div className="absolute inset-0 grid place-items-center text-center" aria-hidden>
        <div>
          <span className="block leading-none text-soft" style={{ fontSize: size * 0.105 }}>{t('day')}</span>
          <span className="relative block overflow-hidden font-bold tabular-nums" style={{ fontSize: size * 0.31, lineHeight: 1.12, color: main, minWidth: size * 0.55 }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={view.day} className="block" initial={{ y: '90%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-90%', opacity: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>{view.day}</motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>
    </div>
  );
}
