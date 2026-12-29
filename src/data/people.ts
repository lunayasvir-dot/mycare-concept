import type { CopyKey } from './copy';
export const profile = { maya: { name: 'Maya', age: 34, city: 'Jakarta' }, rina: { name: 'Rina', age: 52, city: 'Bandar Lampung' }, siti: { name: 'Siti', age: 47, city: 'Bogor' } } as const;
/** Fictional doctors for the ordinary booking screens. */
export const doctors: { id: string; name: string; field: CopyKey; place: CopyKey }[] = [
  { id: 'budi', name: 'Dr Budi', field: 'x.sp1', place: 'siteJaksel' },
  { id: 'sari', name: 'Dr Sari', field: 'x.sp2', place: 'siteJaksel' },
  { id: 'hendra', name: 'Dr Hendra', field: 'x.sp3', place: 'siteBogor' },
  { id: 'dewi', name: 'Dr Dewi', field: 'x.sp4', place: 'siteBogor' },
  { id: 'andi', name: 'Dr Andi', field: 'x.sp5', place: 'siteJaksel' },
];
