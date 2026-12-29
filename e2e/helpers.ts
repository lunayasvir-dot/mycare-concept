import { expect, type Page } from '@playwright/test';

/** Collects console errors, so that every test also proves the page is quiet. */
export function watch(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (r) => errors.push(r.url()));
  page.on('pageerror', (e) => errors.push(e.message));
  return () => expect(errors).toEqual([]);
}
/** The main button of the phone screen, not the demo panel beside it. */
export const cta = (page: Page, name: string | RegExp) => { const main = page.getByRole('main').first(); return main.getByRole('link', { name }).or(main.getByRole('button', { name })).last(); };
