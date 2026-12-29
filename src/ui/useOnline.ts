import { useSyncExternalStore } from 'react';
import { useStore } from '@/core/store';

const listen = (cb: () => void) => { addEventListener('online', cb); addEventListener('offline', cb); return () => { removeEventListener('online', cb); removeEventListener('offline', cb); }; };
export function useOnline() {
  const real = useSyncExternalStore(listen, () => navigator.onLine);
  return !useStore((s) => s.offline) && real;
}
