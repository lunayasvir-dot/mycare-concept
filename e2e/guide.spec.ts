import { expect, test } from '@playwright/test';
import { watch } from './helpers';

test('the start page explains the app with a video and steps for patients and families', async ({ page }) => {
  const quiet = watch(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Lihat cara kerjanya' }).click();
  await page.getByRole('button', { name: 'Putar video' }).click();
  const time = () => page.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime);
  await expect.poll(time).toBeGreaterThan(0.5);
  const five = page.getByRole('button', { name: /Keluarga ikut, Anda yang atur/ });
  await five.click();
  await expect(five).toHaveAttribute('aria-current', 'step');
  await expect.poll(time).toBeGreaterThan(27);
  await page.locator('video').evaluate((v: HTMLVideoElement) => v.pause());
  await page.getByRole('button', { name: 'Saya keluarga' }).click();
  await expect(page.getByText('Ambil satu tugas', { exact: false })).toBeVisible();
  for (const img of await page.locator('ol img').all()) { await img.scrollIntoViewIfNeeded(); await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0); }
  await page.getByRole('button', { name: 'Coba jadi Nadia' }).click();
  await expect(page.getByTestId('nadia-holder')).toBeVisible();
  quiet();
});

test('the doctors’ meeting keeps its own title', async ({ page }) => {
  await page.goto('/demo/5');
  await expect(page.getByTestId('demo-bar')).toBeVisible();
  await page.goto('/app/rapat-dokter');
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Hitung BMI');
});
