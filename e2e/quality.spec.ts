import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { watch } from './helpers';

const pages = ['', '/perjalanan', '/janji', '/riwayat', '/profil', '/kenal', '/kenapa-percaya', '/mulai', '/periksa-pertama', '/passport/status', '/passport/diagnosis', '/passport/keputusan', '/passport/biaya', '/passport/stempel', '/berkas', '/rapat-dokter', '/pertanyaan', '/lokasi', '/biaya', '/jadwal', '/persiapan', '/perawatan', '/atur-lagi', '/keluarga', '/pendamping', '/lanjut', '/dokter', '/buat-janji', '/layanan', '/layanan/mcu', '/artikel', '/artikel/kenali-tubuh', '/kesehatan', '/bmi', '/poin', '/buat-janji?paket=x.mcu1', '/pesan', '/tanya', '/tanda-bahaya'].map((p) => `/app${p}`).concat('/', '/nadia', '/meja', '/rapat', '/demo/7');
const setups = [
  { name: 'phone 360, Indonesian, large text', w: 360, h: 740, lang: 'id', large: true, scene: 8 },
  { name: 'phone 390, English', w: 390, h: 844, lang: 'en', large: false, scene: 6 },
  { name: 'tablet 768, English, large text', w: 768, h: 1024, lang: 'en', large: true, scene: 5 },
  { name: 'laptop 1280, Indonesian', w: 1280, h: 720, lang: 'id', large: false, scene: 7 },
  { name: 'desktop 1440, English', w: 1440, h: 900, lang: 'en', large: false, scene: 10 },
];

const parts = [0, 1, 2, 3];
for (const s of setups) for (const part of parts) {
  test(`${s.name}: accessible, nothing cut off, part ${part + 1}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: s.w, height: s.h }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const quiet = watch(page);
    await page.goto(`/demo/${s.scene}`);
    await expect(page.getByTestId('demo-bar')).toBeVisible();
    await page.evaluate(([lang, large]) => { const k = 'mycare-concept'; const v = JSON.parse(localStorage.getItem(k)!); v.state.lang = lang; v.state.largeText = large; v.state.people.rina.coverSeen = true; localStorage.setItem(k, JSON.stringify(v)); }, [s.lang, s.large] as const);
    const problems: string[] = [];
    for (const path of pages.filter((_, i) => i % parts.length === part)) {
      await page.goto(path);
      await page.waitForTimeout(500);
      // Fades must be over, or half-faded text is measured.
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
      if (['/', '/rapat', '/app/berkas'].includes(path)) await page.waitForTimeout(900);
      await expect(page.getByText(s.lang === 'id' ? 'Konsep prototipe IBCC 2026' : 'IBCC 2026 concept prototype')).toBeVisible();
      const cut = await page.evaluate(() => {
        const out: string[] = [];
        if (document.documentElement.scrollWidth > innerWidth) out.push('page scrolls sideways');
        for (const el of document.querySelectorAll<HTMLElement>('button,a,p,h1,h2,h3,span,dd,li')) {
          if (el.closest('.sr-only,.decoration-dotted,[aria-hidden=true],[role=img],[role=tabpanel] ul')) continue;
          if (el.clientWidth && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== 'inline') out.push(`cut: ${el.textContent?.slice(0, 50)}`);
        }
        return out.slice(0, 4);
      });
      problems.push(...cut.map((c) => `${path}: ${c}`));
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      problems.push(...axe.violations.map((v) => `${path}: ${v.id} ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ''}`));
    }
    expect(problems).toEqual([]);
    quiet();
    await context.close();
  });
}
