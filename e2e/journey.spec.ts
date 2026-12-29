import { expect, test } from '@playwright/test';
import { cta, watch } from './helpers';

test('a new visitor opens a Passport and walks from the first paper to the last visit', async ({ page }) => {
  const quiet = watch(page);
  const sim = () => page.getByTestId('sim-next').click();
  await page.goto('/');
  await page.getByTestId('role-rina').click();
  await page.getByRole('link', { name: /Mulai Rawat/ }).click();
  await expect(cta(page, 'Lanjut')).toBeDisabled();
  await page.getByText('Untuk saya').click();
  await cta(page, 'Lanjut').click();
  await page.getByText('Ada benjolan atau perubahan').click();
  await page.getByText('Punya, akan saya kirim nanti').click();
  await page.reload();
  await expect(page.getByRole('checkbox', { name: 'Ada benjolan' })).toBeChecked();
  await cta(page, 'Lanjut').click();
  await cta(page, 'Buka Passport saya').click();
  await expect(page.getByText('Passport Anda sudah terbuka')).toBeVisible();
  await cta(page, 'Kirim hasil tes').click();
  for (const d of ['Laporan USG payudara', 'Hasil laboratorium', 'Surat rujukan dokter']) await page.getByText(d).click();
  await cta(page, 'Kirim 3 berkas').click();
  await expect(page.getByTestId('ai-field')).toContainText('Kanan');
  await sim();
  await expect(page.getByTestId('ai-field')).toContainText('Diperbaiki Ayu');
  await sim();
  await expect(page.getByRole('heading', { name: 'Dokter ingin membahas hasil Anda' })).toBeVisible();
  await expect(page.getByText('Ringkasan dari dokter')).toHaveCount(0);
  await sim();
  await expect(page.getByText('Ringkasan dari dokter')).toBeVisible();
  await cta(page, 'Lihat rapat dokter').click();
  await sim();
  await cta(page, 'Siapkan pertanyaan').click();
  await page.getByRole('button', { name: 'Apa saja pilihan saya, dan apa bedanya?' }).click();
  await cta(page, 'Baca dan setujui rencana').click();
  await page.getByRole('button', { name: 'Buka buku' }).click();
  await page.getByRole('button', { name: 'Saya dan dokter setuju' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Saya dan dokter setuju' }).click();
  await cta(page, 'Lihat tempat perawatan').click();
  await expect(page.getByTestId('place')).toContainText('RS Partner dekat rumah');
  await cta(page, 'Lihat rencana biaya').click();
  // Treatment cannot begin before the cost plan has been seen.
  await page.goto('/app/persiapan');
  await expect(page.getByText('rencana biaya belum dilihat')).toBeVisible();
  await page.goto('/app/biaya');
  await cta(page, 'Saya sudah lihat rencana biaya').click();
  await sim();
  await cta(page, 'Pilih jadwal pertama').click();
  await page.getByRole('button', { name: /4 Februari, 09.00/ }).click();
  await cta(page, /^Pesan/).click();
  await cta(page, 'Siapkan keberangkatan').click();
  await sim();
  await cta(page, 'Lihat jadwal perawatan').click();
  await sim();
  await cta(page, 'Atur lagi kunjungan').click();
  await page.getByText('Tidak ada yang menemani').click();
  await page.getByText('Ditemani Lina').click();
  await cta(page, 'Pakai tanggal ini').click();
  await expect(page.getByText('Lina akan menemani Anda.')).toBeVisible();
  await cta(page, 'Lihat jadwal perawatan').click();
  await sim();
  await cta(page, 'Lihat rencana lanjutan').click();
  await expect(page.getByText('Pemeriksaan berikutnya')).toBeVisible();
  quiet();
});

test('the day and holder match on every screen at every event', async ({ page }) => {
  const quiet = watch(page);
  await page.goto('/');
  await page.getByTestId('role-rina').click();
  await page.getByTestId('panel-next').click();
  await page.goto('/app/keluarga');
  await page.getByRole('button', { name: 'Undang Nadia' }).click();
  const all: [number, string][] = [[0, 'Pasien'], [2, 'Mayapada'], [5, 'RS Partner'], [8, 'Mayapada'], [8, 'Mayapada'], [12, 'RS Partner'], [14, 'Mayapada'], [15, 'Penjamin biaya'], [24, 'RS Partner'], [31, 'RS Partner'], [52, 'Mayapada'], [53, 'RS Partner'], [200, 'Perjalanan selesai']];
  for (const [i, [day, holder]] of all.entries()) {
    const own = holder === 'Pasien';
    await expect(page.getByTestId('panel-clock')).toContainText(`Hari ${day}`);
    await expect(page.getByTestId('panel-holder')).toHaveText(holder);
    await expect(page.getByTestId('case-line')).toContainText(`Hari ${day}`);
    await expect(page.getByTestId('case-line')).toContainText(own ? 'Anda' : holder);
    await expect(page.getByTestId('nadia-holder')).toHaveText(own ? 'Ibu Rina' : holder);
    await expect(page.getByTestId('nadia').getByRole('img', { name: new RegExp(`Hari ${day}\\.`) })).toBeVisible();
    if (i < all.length - 1) await page.getByTestId('panel-next').click();
  }
  quiet();
});

test('the desk changes the case that the patient sees', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('role-ayu').click();
  await page.getByTestId('case-MYP-ONC-0001').click();
  await page.getByRole('button', { name: 'Tandai file siap' }).click();
  await expect(page.getByTestId('drawer-holder')).toHaveText('RS Partner');
  await page.goto('/app');
  await expect(page.getByTestId('holder')).toHaveText('RS Partner');
  await expect(page.getByTestId('today').getByRole('img', { name: /Hari 5\./ })).toBeVisible();
});

test('turning results off removes them from Nadia’s phone at once', async ({ page }) => {
  await page.goto('/demo/7');
  await expect(page.getByTestId('demo-bar')).toBeVisible();
  await page.goto('/app/keluarga');
  const results = page.getByRole('switch', { name: 'Hasil dan rencana' });
  await expect(results).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('nadia-results')).toHaveCount(0);
  await results.click();
  await expect(page.getByTestId('nadia-results')).toBeVisible();
  await results.click();
  await expect(page.getByTestId('nadia-results')).toHaveCount(0);
  await cta(page, 'Berhenti berbagi').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Berhenti berbagi' }).click();
  await expect(page.getByTestId('nadia')).toContainText('belum berbagi');
});

test('every "something went wrong" moment opens', async ({ page }) => {
  const quiet = watch(page);
  await page.goto('/app');
  const go = (n: string) => page.getByRole('button', { name: n, exact: true }).first().click();
  await go('Berkas tidak terbaca'); await expect(page.getByText('Laporan USG belum terbaca')).toBeVisible();
  await go('Persetujuan terlambat'); await expect(page.getByText('Kabar berikutnya')).toBeVisible();
  await go('RS Partner terlambat'); await expect(page.getByTestId('passport-holder')).toHaveText('Mayapada');
  await go('Pindah rumah sakit'); await go('Saya ingin rumah sakit lain'); await go('Ya, bantu saya pindah'); await expect(page.getByText('Ayu sedang memindahkan berkas')).toBeVisible();
  await go('Minta pendapat kedua'); await page.getByRole('button', { name: 'Saya ingin pendapat kedua' }).click(); await expect(page.getByText('pilihan yang wajar')).toBeVisible();
  await go('Tanpa internet'); await expect(page.getByText('Anda sedang tanpa internet')).toBeVisible(); await go('Sambungkan lagi');
  await go('Tanda bahaya'); await expect(page.getByText('jangan menunggu')).toBeVisible();
  quiet();
});
