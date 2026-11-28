import type { Page } from '@playwright/test';

/** Loads the page and waits until the preloader has handed over. */
export const gotoHome = async (page: Page, query = '') => {
  await page.goto(`/${query}`);
  await page.waitForFunction(() => document.documentElement.dataset.loaded === 'true', null, {
    timeout: 20_000,
  });
  await page.getByTestId('preloader').waitFor({ state: 'detached', timeout: 10_000 });
};

/** Stubs window.open so WhatsApp URLs can be asserted without leaving the page. */
export const captureWindowOpen = async (page: Page) => {
  await page.addInitScript(() => {
    (window as unknown as { __opened: string[] }).__opened = [];
    window.open = ((url?: string | URL) => {
      (window as unknown as { __opened: string[] }).__opened.push(String(url));
      return { opener: null } as unknown as Window;
    }) as typeof window.open;
  });
};

export const openedUrls = (page: Page) =>
  page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);

export const decodeWa = (url: string) => {
  const u = new URL(url);
  return { host: u.host, path: u.pathname, text: u.searchParams.get('text') ?? '' };
};
