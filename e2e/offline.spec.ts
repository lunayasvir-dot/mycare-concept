import { expect, test } from '@playwright/test';
import { watch } from './helpers';

test('keeps working without internet once it has loaded', async ({ page, context }) => {
  const quiet = watch(page);
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await context.setOffline(true);
  await page.getByTestId('role-rina').click();
  await expect(page.getByText('Anda sedang tanpa internet')).toBeVisible();
  await page.getByRole('button', { name: 'Jalani', exact: true }).click();
  await page.getByRole('main').getByRole('link', { name: 'Lihat jadwal perawatan' }).click();
  await page.getByRole('link', { name: /Akses Keluarga/ }).click();
  await expect(page.getByTestId('nadia-holder')).toHaveText('RS Partner');
  await page.getByRole('switch', { name: 'Biaya dan persetujuan' }).click();
  await page.getByRole('button', { name: 'Nadia', exact: true }).click();
  quiet();
});
