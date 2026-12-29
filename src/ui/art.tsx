/** Simple drawings in the two brand colours. */
const b = { fill: 'none', stroke: '#0066AC', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const g = { ...b, stroke: '#00A733' } as const;

const icons = {
  mcu: <><path {...b} d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect {...b} x="8" y="3" width="8" height="4" rx="1" /><path {...g} d="M7 14h2.5l1.5-3 2.5 5 1.3-2H17" /></>,
  doctor: <><circle {...b} cx="10" cy="7" r="4" /><path {...b} d="M3 21v-1a6 6 0 0 1 6-6h2" /><circle {...g} cx="17" cy="16" r="3" /><path {...g} d="m19.3 18.3 2.2 2.2" /></>,
  book: <><rect {...b} x="3" y="5" width="18" height="16" rx="2" /><path {...b} d="M3 10h18M8 3v4M16 3v4" /><path {...g} d="M12 13v5M9.5 15.5h5" /></>,
  more: <><rect {...b} x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect {...g} x="13.5" y="4" width="6.5" height="6.5" rx="3.25" /><rect {...b} x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect {...b} x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>,
};
export const DuoIcon = ({ name, className = 'size-7' }: { name: keyof typeof icons; className?: string }) => <svg viewBox="0 0 24 24" className={className} aria-hidden>{icons[name]}</svg>;

export const SproutArt = () => (
  <svg viewBox="0 0 96 96" className="size-20" aria-hidden>
    <circle cx="48" cy="48" r="44" fill="#fff" />
    <path d="M22 70h52" stroke="#0066AC" strokeWidth="3" strokeLinecap="round" />
    <path d="M48 70V42" stroke="#00843F" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M48 50c0-13-9-20-22-20 0 13 9 20 22 20Z" fill="#CFEEDC" stroke="#00843F" strokeWidth="3" strokeLinejoin="round" />
    <path d="M48 42c0-11 8-18 20-18 0 12-8 18-20 18Z" fill="#E6F6ED" stroke="#00843F" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);
export const PassportArt = () => (
  <svg viewBox="0 0 96 96" className="size-20" aria-hidden>
    <circle cx="48" cy="48" r="44" fill="#fff" />
    <rect x="30" y="22" width="40" height="54" rx="5" fill="#CFE6F7" />
    <rect x="26" y="20" width="40" height="54" rx="5" fill="#0066AC" />
    <circle cx="46" cy="42" r="10" fill="none" stroke="#fff" strokeWidth="3" />
    <path d="M46 36.500v6l4 2.500" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M37 62h18" stroke="#7FD39F" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
export const CupsArt = () => (
  <svg viewBox="0 0 160 96" className="h-24 w-40" aria-hidden>
    <path d="M16 82h128" stroke="#0066AC" strokeWidth="3" strokeLinecap="round" />
    <path d="M36 48h34v18a16 16 0 0 1-16 16h-2a16 16 0 0 1-16-16Z" fill="#E3F2FD" stroke="#0066AC" strokeWidth="3" strokeLinejoin="round" />
    <path d="M36 54h-4a7 7 0 0 0 0 14h4" fill="none" stroke="#0066AC" strokeWidth="3" />
    <path d="M90 52h32v15a15 15 0 0 1-15 15h-2a15 15 0 0 1-15-15Z" fill="#E6F6ED" stroke="#00843F" strokeWidth="3" strokeLinejoin="round" />
    <path d="M122 57h3a6 6 0 0 1 0 13h-3" fill="none" stroke="#00843F" strokeWidth="3" />
    <path d="M47 38c-3-5 3-7 0-13M59 38c-3-5 3-7 0-13M106 42c-3-5 3-7 0-13" fill="none" stroke="#9DB7CB" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const tones = { blue: ['#E3F2FD', '#0066AC'], green: ['#E6F6ED', '#00843F'], amber: ['#FDF3E3', '#8A5510'] } as const;
/** A plain figure instead of a photo. */
export function Avatar({ tone = 'blue', size = 48, hair = 'long' }: { tone?: keyof typeof tones; size?: number; hair?: 'long' | 'short' | 'veil' }) {
  const [bg, fg] = tones[tone];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0 rounded-full" aria-hidden>
      <rect width="48" height="48" fill={bg} />
            {hair === 'veil' && <path d="M24 7c-8 0-12 6-12 13 0 8 3 14 6 17h12c3-3 6-9 6-17 0-7-4-13-12-13Z" fill={fg} opacity=".75" />}
      {hair === 'long' && <path d="M24 8c-8 0-11 6-11 12v13h22V20c0-6-3-12-11-12Z" fill={fg} opacity=".6" />}
      <path d="M20.500 26h7v9h-7Z" fill="#EBC3A2" />
      <path d="M8 48c1-10 6-14 12.500-15 1 2 6 2 7 0C34 34 39 38 40 48Z" fill={fg} />
      <circle cx="24" cy="21" r="8" fill="#F3D2B5" />
      {hair === 'short' && <path d="M15.500 20c0-7 4-10 8.500-10s8.500 3 8.500 10c-2-4-5-5-8.500-5s-6.500 1-8.500 5Z" fill={fg} />}
      {hair !== 'short' && <path d="M16 19c1-5 4-7 8-7s7 2 8 7c-3-1-5-3-6-4-2 2-6 4-10 4Z" fill={fg} />}
    </svg>
  );
}
