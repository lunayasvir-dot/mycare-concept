import { AnimatePresence, motion } from 'motion/react';
import { useContext, useEffect } from 'react';
import { useT } from '@/data/copy';
import { Sheet, SheetHost } from '@/ui/kit';
import { useUI } from '@/ui/uiStore';

export function GlobalSheet() {
  const { sheet, close } = useUI();
  return <Sheet open={!!sheet} onClose={close} title={sheet?.title ?? ''}>{sheet?.body}</Sheet>;
}

export function Toast() {
  const t = useT();
  const inPhone = useContext(SheetHost);
  const { toast, clearToast } = useUI();
  useEffect(() => { if (!toast) return; const id = setTimeout(clearToast, toast.undo ? 7000 : 3500); return () => clearTimeout(id); }, [toast, clearToast]);
  return (
    <div aria-live="polite" className={`pointer-events-none ${inPhone ? 'absolute inset-x-4 bottom-24' : 'fixed inset-x-4 bottom-8'} z-40 flex justify-center`}>
      <AnimatePresence>{toast && <motion.div key={toast.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="on-blue pointer-events-auto flex min-h-12 items-center gap-4 rounded-xl bg-ink px-4 py-2 text-white">{toast.text}{toast.undo && <button type="button" onClick={() => { toast.undo?.(); clearToast(); }} className="min-h-11 font-bold text-[#a8d4f2] underline underline-offset-4">{t('undo')}</button>}</motion.div>}</AnimatePresence>
    </div>
  );
}
