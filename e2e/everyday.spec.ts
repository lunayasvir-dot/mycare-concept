import { expect, test } from '@playwright/test';
import { cta, watch } from './helpers';

test('the features of the current app all work from the home screen', async ({ page }) => {
  const quiet = watch(page);
  await page.goto('/');
  await expect(page.getByAltText('Mayapada Hospital')).toBeVisible();
  await page.getByTestId('role-maya').click();
  const home = () => page.goto('/app');
  await expect(page.getByRole('main').getByAltText('MyCare')).toBeVisible();
  await page.getByRole('link', { name: /Hitung BMI/ }).click();
  await page.getByLabel('Tinggi badan (cm)').fill('170');
  await page.getByLabel('Berat badan (kg)').fill('65');
  await expect(page.getByText('22,5')).toBeVisible();
  await page.getByLabel('Berat badan (kg)').fill('');
  await expect(page.getByText(/Isi tinggi/)).toBeVisible();
  await home();
  await page.getByRole('link', { name: /7\.654/ }).click();
  await expect(page.getByText('Menit bergerak')).toBeVisible();
  await home();
  await page.getByRole('link', { name: /Poin Rewards/ }).click();
  await expect(page.getByText('156.410')).toBeVisible();
  await home();
  await page.getByRole('link', { name: 'Lihat semua' }).click();
  await page.getByRole('link', { name: /Saat Anda merawat/ }).click();
  await expect(page.getByText('Bagi tugas sejak awal.')).toBeVisible();
  await home();
  await page.getByRole('link', { name: 'Medical Check Up' }).click();
  await page.getByRole('button', { name: 'Ganti rumah sakit' }).click();
  await page.getByText('Mayapada Hospital Bogor').click();
  await page.getByRole('link', { name: 'Pesan Paket Basic Wellness' }).click();
  await page.getByRole('radio').first().check({ force: true });
  await cta(page, 'Pesan janji').click();
  await cta(page, 'Lihat semua janji').click();
  await expect(page.getByText('Paket Basic Wellness')).toBeVisible();
  await expect(page.getByText(/Mayapada Hospital Bogor/)).toBeVisible();
  quiet();
});

test('a missing result can be reported from the history', async ({ page }) => {
  await page.goto('/app/riwayat');
  await page.getByRole('button', { name: 'Ada hasil yang tidak muncul?' }).click();
  await expect(page.getByText('Saya cari hasilnya di laboratorium', { exact: false })).toBeVisible();
});
