import type { CopyKey } from './copy';

/** Straight-line figures used in the prototype. The 80 km limit is a team proposal. */
export const NEAR_KM = 80;
type Pos = [lon: number, lat: number];
export interface City { id: string; name: string; at: Pos; km: number; partner: boolean; capable: Pos }
export const jaksel: Pos = [106.79, -6.29];
export const cities: City[] = [
  { id: 'bogor', name: 'Bogor', at: [106.8, -6.6], km: 37, partner: false, capable: [106.8, -6.6] },
  { id: 'sukabumi', name: 'Sukabumi', at: [106.93, -6.92], km: 72, partner: false, capable: [106.93, -6.92] },
  { id: 'lampung', name: 'Bandar Lampung', at: [105.26, -5.43], km: 195, partner: true, capable: [105.26, -5.43] },
  { id: 'semarang', name: 'Semarang', at: [110.42, -6.99], km: 251, partner: false, capable: [110.75, -7.35] },
  { id: 'palembang', name: 'Palembang', at: [104.76, -2.98], km: 414, partner: false, capable: [104.4, -3.35] },
];
export type PlaceResult = 'network' | 'partner' | 'capable';
export const suggest = (c: Pick<City, 'km' | 'partner'>): PlaceResult => (c.km <= NEAR_KM ? 'network' : c.partner ? 'partner' : 'capable');
export const placeKey: Record<PlaceResult, CopyKey> = { network: 'l.network', partner: 'l.partner', capable: 'l.capable' };

export const java: Pos[] = [[105.1, -6.8], [105.75, -6.4], [105.9, -5.9], [106.1, -5.9], [106.7, -6.1], [107, -5.95], [107.6, -6.2], [108.3, -6.25], [108.55, -6.7], [109.1, -6.85], [110.4, -6.92], [110.7, -6.4], [111, -6.4], [111.3, -6.65], [112, -6.9], [112.6, -6.9], [112.8, -7.3], [113, -7.7], [114.4, -7.8], [114.4, -8.7], [113.2, -8.3], [112, -8.3], [110.4, -8.1], [109.3, -7.75], [108.5, -7.8], [107.6, -7.6], [106.5, -7.4], [106.4, -6.95], [105.4, -6.85]];
export const sumatra: Pos[] = [[100, -1.5], [101.2, -3], [102.25, -3.8], [103.3, -4.9], [104, -5.6], [104.6, -5.9], [104.9, -5.7], [105.25, -5.48], [105.7, -5.9], [105.85, -5.3], [105.8, -4.2], [106, -3.1], [105, -2.4], [104.5, -1.8], [104, -1], [100, -1]];
