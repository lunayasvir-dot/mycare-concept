declare const __BRAND_FILES__: Record<string, string>;

const find = (name: string) => ['svg', 'png'].map((x) => __BRAND_FILES__[`${name}.${x}`]).find(Boolean);
const files = { mayapada: find('mayapada-logo'), mycare: find('mycare-app') };

/** Shows the brand files exactly as delivered. A missing file gives a grey box, never a substitute. */
export function Logo({ name = 'mayapada', className = '' }: { name?: keyof typeof files; className?: string }) {
  const src = files[name];
  if (src) return name === 'mayapada' ? <img src={src} alt="Mayapada Hospital" className={`h-11 w-auto ${className}`} /> : <img src={src} alt="MyCare" className={`size-10 rounded-lg ${className}`} />;
  return (
    <span className={`inline-block rounded-md bg-[#e4e7eb] px-2.5 py-1.5 text-[0.6875rem] leading-tight font-medium text-ink ${className}`}>
      LOGO: tambahkan
      <br />
      public/brand/{name === 'mayapada' ? 'mayapada-logo.svg' : 'mycare-app.svg'}
    </span>
  );
}
