import { expect, test } from '@playwright/test';
import { watch } from './helpers';

const see = ['Pertanyaan 1 dari 5', 'Perawatan ini untuk siapa?', 'Pemeriksaan berkas', 'Virtual Tumour Board', 'Di mana saya dirawat?', 'Bagaimana perawatan dibayar?', 'HP Nadia', 'Tidak apa-apa. Mari kita atur lagi.', 'Meja navigator', 'Rencana perawatan Anda selesai.'];

test('the tour runs from the first scene to the last with the keyboard', async ({ page }) => {
  const quiet = watch(page);
  await page.goto('/');
  await page.getByRole('button', { name: /Mulai demo/ }).first().click();
  for (let n = 1; n <= 10; n++) {
    await expect(page).toHaveURL(new RegExp(`/demo/${n}$`));
    await expect(page.getByText(see[n - 1]).first()).toBeVisible();
    if (n < 10) await page.keyboard.press('ArrowRight');
  }
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/app\/lanjut$/);
  await expect(page.getByText('Rencana perawatan Anda selesai.')).toBeVisible();
  quiet();
});

test('every scene link still opens after a refresh', async ({ page }) => {
  for (let n = 1; n <= 10; n++) {
    await page.goto(`/demo/${n}`);
    await page.reload();
    await expect(page.getByText(see[n - 1]).first()).toBeVisible();
  }
});

test('scenes play their own story', async ({ browser }) => {
  const scene = async (n: number, text: string) => { const p = await browser.newPage({ viewport: { width: 1440, height: 960 } }); await p.goto(`/demo/${n}`); await expect(p.getByText(text).first()).toBeVisible({ timeout: 25_000 }); await p.close(); };
  await Promise.all([scene(1, 'Pengingat disimpan'), scene(2, 'Dokter penanggung jawab'), scene(3, 'Dokter ingin membahas hasil Anda'), scene(4, 'Saran terkirim'), scene(6, 'Sudah disetujui penjamin biaya'), scene(8, 'Lina akan menemani Anda.')]);
});
