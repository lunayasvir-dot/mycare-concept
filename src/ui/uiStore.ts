import type { ReactNode } from 'react';
import { create } from 'zustand';

interface SheetContent { title: string; body: ReactNode }
interface Toast { id: number; text: string; undo?: () => void }
interface UI {
  sheet: SheetContent | null;
  toast: Toast | null;
  help: boolean;
  open: (title: string, body: ReactNode) => void;
  say: (text: string, undo?: () => void) => void;
  setHelp: (v: boolean) => void;
  close: () => void;
  clearToast: () => void;
}
export const useUI = create<UI>((set) => ({
  sheet: null, toast: null, help: false,
  open: (title, body) => set({ sheet: { title, body }, help: false }),
  say: (text, undo) => set({ toast: { id: Date.now(), text, undo } }),
  setHelp: (help) => set({ help }),
  close: () => set({ sheet: null }),
  clearToast: () => set({ toast: null }),
}));
