/** Filled two-tone icons and simple drawings in the two brand colours. */
const B = '#0066AC', G = '#00A733';
const icons = {
  mcu: <><path d="M5 3v5.500a4.500 4.500 0 0 0 9 0V3" fill="none" stroke={B} strokeWidth="2.400" strokeLinecap="round" /><path d="M9.500 13v2.500a5 5 0 0 0 10 0V13" fill="none" stroke={G} strokeWidth="2.400" strokeLinecap="round" /><circle cx="19.500" cy="10.500" r="2.800" fill={G} /></>,
  doctor: <><path d="M12 2.500c-4 0-5.500 2.700-5.500 6V13h11V8.500c0-3.300-1.500-6-5.500-6Z" fill={B} /><circle cx="12" cy="9" r="3.600" fill="#fff" /><path d="M3.500 21.500c0-4.500 3.500-7 8.500-7s8.500 2.500 8.500 7Z" fill={G} /><path d="m9.500 14.700 2.500 3.300 2.500-3.300Z" fill="#fff" /></>,
  book: <><path d="M3 9.500h18V19a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 19Z" fill={B} /><path d="M5.500 4h13A2.500 2.500 0 0 1 21 6.500V8H3V6.500A2.500 2.500 0 0 1 5.500 4Z" fill={G} /><path d="M7.500 2v4M16.500 2v4" stroke={G} strokeWidth="2.200" strokeLinecap="round" /><path d="M7 13h2.500M11 13h2.500M15 13h2.500M7 17h2.500M11 17h2.500" stroke="#fff" strokeWidth="2" /></>,
  more: <><path d="M2.500 6.500a4 4 0 0 1 8.500 0V11H6.500a4 4 0 0 1-4-4.500Z" fill={G} /><rect x="13" y="2.500" width="8.500" height="8.500" rx="3" fill={B} /><rect x="2.500" y="13" width="8.500" height="8.500" rx="3" fill={B} /><rect x="13" y="13" width="8.500" height="8.500" rx="4.250" fill={B} /></>,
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

/** Pictures for the article cards. Drawings, so nobody is mistaken for a real patient. */
const scenes = {
  body: <><circle cx="150" cy="22" r="30" fill="#fff" opacity=".6" /><path d="M66 100c2-24 14-32 34-34 20 2 32 10 34 34Z" fill="#00843F" /><path d="M93 54h14v14c0 5-14 5-14 0Z" fill="#EBC3A2" /><path d="M100 16c-18 0-23 12-23 26 0 12 3 20 6 26h34c3-6 6-14 6-26 0-14-5-26-23-26Z" fill="#0066AC" /><path d="M92 58h16v12c0 5-16 5-16 0Z" fill="#EBC3A2" /><circle cx="100" cy="44" r="16" fill="#F3D2B5" /><path d="M84 41c2-12 9-15 16-15s14 3 16 15c-7-2-11-6-13-9-4 5-11 9-19 9Z" fill="#0066AC" /><path d="M94 49c3 4 9 4 12 0" fill="none" stroke="#A4644A" strokeWidth="2" strokeLinecap="round" /></>,
  visit: <><rect x="58" y="14" width="62" height="78" rx="6" fill="#0066AC" /><rect x="64" y="22" width="50" height="64" rx="3" fill="#fff" /><rect x="78" y="9" width="22" height="11" rx="4" fill="#00A733" /><path d="M72 36h4M72 50h4M72 64h4" stroke="#00A733" strokeWidth="5" strokeLinecap="round" /><path d="M84 36h22M84 50h22M84 64h14" stroke="#9DB7CB" strokeWidth="4" strokeLinecap="round" /><path d="m128 78 18-40 8 4-18 40-9 6Z" fill="#E59A36" /></>,
  man: <><circle cx="52" cy="24" r="28" fill="#fff" opacity=".6" /><path d="M58 100c2-26 18-33 42-34 24 1 40 8 42 34Z" fill="#0066AC" /><path d="m88 66 12 16 12-16Z" fill="#fff" /><path d="M92 56h16v11c0 6-16 6-16 0Z" fill="#EBC3A2" /><circle cx="100" cy="42" r="18" fill="#F3D2B5" /><path d="M81 41c-2-16 7-24 19-24s21 8 19 24c-3-8-8-11-19-11s-16 3-19 11Z" fill="#1F2933" /><path d="M94 48c3 4 9 4 12 0" fill="none" stroke="#A4644A" strokeWidth="2" strokeLinecap="round" /></>,
  rest: <><path d="M20 90h160" stroke="#0066AC" strokeWidth="3" strokeLinecap="round" /><path d="M58 50h44v20a19 19 0 0 1-19 19h-6a19 19 0 0 1-19-19Z" fill="#0066AC" /><path d="M58 57h-5a8 8 0 0 0 0 17h6" fill="none" stroke="#0066AC" strokeWidth="4" /><path d="M112 56h36v17a16 16 0 0 1-16 16h-4a16 16 0 0 1-16-16Z" fill="#00A733" /><path d="M148 62h4a7 7 0 0 1 0 15h-5" fill="none" stroke="#00A733" strokeWidth="4" /><path d="M72 40c-4-6 4-9 0-16M88 40c-4-6 4-9 0-16M130 46c-4-6 4-9 0-16" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></>,
};
const sky = { man: '#D9EEFE', body: '#D9EEFE', visit: '#E6F6ED', rest: '#FDE9C8' };
export const SceneArt = ({ name, className = '' }: { name: keyof typeof scenes; className?: string }) => <svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMax slice" className={className} style={{ background: sky[name] }} aria-hidden>{scenes[name]}</svg>;

export const HospitalArt = () => (
  <svg viewBox="0 0 120 80" className="w-28 shrink-0" aria-hidden>
    <path d="M4 72h112" stroke="#9DB7CB" strokeWidth="3" strokeLinecap="round" />
    <rect x="22" y="30" width="28" height="42" fill="#CFE6F7" /><rect x="44" y="14" width="34" height="58" fill="#0066AC" /><rect x="74" y="38" width="28" height="34" fill="#D9EEFE" />
    <path d="M50 30h22M50 40h22M50 50h22" stroke="#fff" strokeWidth="5" strokeDasharray="6 2" /><path d="M27 38h16M27 48h16M80 46h16M80 56h16" stroke="#7FB2D6" strokeWidth="4" strokeDasharray="6 4" />
    <path d="M61 17v8M57 21h8" stroke="#fff" strokeWidth="2.500" /><rect x="55" y="60" width="12" height="12" fill="#fff" />
    <path d="M12 72V52l-6 14h12L12 52M109 72V54l-6 13h12l-6-13" fill="#00A733" stroke="#00A733" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
/** The blue and green corner that MyCare uses in its own pictures. */
export const Swoosh = ({ className = '' }: { className?: string }) => <svg viewBox="0 0 200 160" className={className} aria-hidden><path d="M200 0v160H88C150 128 184 74 200 0Z" fill="#8FD3A2" /><path d="M200 26v134H0c96 0 168-46 200-134Z" fill="#0079CA" /></svg>;
