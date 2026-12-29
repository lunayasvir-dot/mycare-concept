declare const __BRAND_FILES__: string[];

const find = (name: string) => ['svg', 'png'].map((x) => `${name}.${x}`).find((f) => __BRAND_FILES__.includes(f));
const colour = find('mayapada-logo');
const white = find('mycare-logo-white');

/** Shows the brand files exactly as delivered. A missing file gives a grey box, never a substitute. */
export function Logo({ on = 'white', className = '' }: { on?: 'white' | 'blue'; className?: string }) {
  if (on === 'blue' && white) return <img src={`/brand/${white}`} alt="MyCare" className={`h-8 w-auto ${className}`} />;
  if (colour) {
    const img = <img src={`/brand/${colour}`} alt="Mayapada Hospital" className="h-8 w-auto" />;
    return on === 'blue' ? <span className={`inline-block rounded-lg bg-white p-2 ${className}`}>{img}</span> : <span className={`inline-block p-1 ${className}`}>{img}</span>;
  }
  const file = on === 'blue' ? 'mycare-logo-white.svg' : 'mayapada-logo.svg';
  return (
    <span className={`inline-block rounded-md bg-[#e4e7eb] px-2.5 py-1.5 text-[0.6875rem] leading-tight font-medium text-ink ${className}`}>
      LOGO: tambahkan
      <br />
      public/brand/{file}
    </span>
  );
}
