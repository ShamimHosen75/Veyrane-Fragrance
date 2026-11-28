import { expect, test } from '@playwright/test';
import { captureWindowOpen, decodeWa, gotoHome, openedUrls } from './helpers';

test.describe('page structure & SEO', () => {
  test('renders hero, all sections and metadata', async ({ page }) => {
    await gotoHome(page);
    await expect(page).toHaveTitle(/Veyrane Fragrance/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Some Things Are Seen.');
    for (const id of [
      'top',
      'collection',
      'product',
      'notes',
      'craft',
      'showcase',
      'gifts',
      'reviews',
      'story',
      'faqs',
      'contact',
    ]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://veyrane.com/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-veyrane\.jpg/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.some((t) => t.includes('"Organization"'))).toBe(true);
    expect(ld.some((t) => t.includes('"Veyrane NOIR"'))).toBe(true);
  });

  test('has no horizontal overflow and no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await gotoHome(page);
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 900) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
    });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors.filter((e) => !/GL Driver|WebGL|GPU stall/i.test(e))).toEqual([]);
  });

  test('3D canvas mounts when WebGL is available', async ({ page }) => {
    await gotoHome(page);
    await expect(page.locator('#top canvas')).toHaveCount(1);
  });
});

test.describe('navigation', () => {
  test('anchor navigation scrolls to sections', async ({ page, isMobile }) => {
    await gotoHome(page);
    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: /FAQs/ }).click();
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'FAQs' }).click();
    }
    await expect(page.locator('#faqs')).toBeInViewport({ ratio: 0.2 });
  });
});

test.describe('product switching & details', () => {
  test('thumbnails, arrows and sizes update details and price', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#product').scrollIntoViewIfNeeded();
    const title = page.locator('#product-title');
    await expect(title).toHaveText('Veyrane NOIR');
    await page.getByTestId('product-next').click();
    await expect(title).toHaveText('Veyrane AUREL');
    await page.getByTestId('thumb-azur').click();
    await expect(title).toHaveText('Veyrane AZUR');
    const panel = page.getByTestId('details-purchase');
    const price = panel.getByTestId('price').first();
    await expect(price).toHaveText('৳ 3,350');
    await panel.getByText('100ml', { exact: true }).click();
    await expect(price).toHaveText('৳ 5,750');
    await panel.getByRole('button', { name: 'Increase quantity' }).click();
    await expect(price).toHaveText('৳ 11,500');
  });

  test('BLANC only offers its configured sizes', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#product').scrollIntoViewIfNeeded();
    await page.getByTestId('thumb-blanc').click();
    const sizes = page.getByTestId('details-purchase').getByRole('radio');
    await expect(sizes).toHaveCount(2);
  });

  test('notes pyramid follows the selected product and layer', async ({ page }) => {
    await gotoHome(page);
    const notes = page.locator('#notes');
    await notes.scrollIntoViewIfNeeded();
    await notes.getByRole('radio', { name: 'ROUGE' }).click();
    await notes.getByRole('tab', { name: 'Heart Notes' }).click();
    await expect(notes.getByText('Damask Rose')).toBeVisible();
    await notes.getByTestId('tier-base').click();
    await expect(notes.getByText('Patchouli')).toBeVisible();
  });
});

test.describe('shopping bag', () => {
  test('add, change quantity and size, remove, persist and clear', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#collection').scrollIntoViewIfNeeded();
    await page.getByTestId('collection-add-noir').click();
    await page.getByTestId('collection-add-azur').click();
    await expect(page.getByTestId('bag-count')).toHaveText('2');

    await page.getByTestId('bag-button').click();
    const drawer = page.getByTestId('bag-drawer');
    await expect(drawer.getByTestId('bag-line')).toHaveCount(2);
    await expect(drawer.getByTestId('bag-subtotal')).toHaveText('৳ 6,800');
    await expect(drawer.getByTestId('bag-delivery')).toHaveText('৳ 80');
    await expect(drawer.getByTestId('bag-total')).toHaveText('৳ 6,880');

    await drawer.getByRole('button', { name: 'Increase quantity for Veyrane NOIR' }).click();
    await expect(drawer.getByTestId('bag-subtotal')).toHaveText('৳ 10,250');
    await drawer.getByTestId('bag-size').first().selectOption('100ml');
    await expect(drawer.getByTestId('bag-subtotal')).toHaveText(
      `৳ ${(5950 * 2 + 3350).toLocaleString('en-US')}`,
    );
    await drawer.getByTestId('bag-region').selectOption('outside-dhaka');
    await expect(drawer.getByTestId('bag-delivery')).toHaveText('৳ 150');

    // persistence
    await page.reload();
    await page.waitForFunction(() => document.documentElement.dataset.loaded === 'true');
    await expect(page.getByTestId('bag-count')).toHaveText('3');

    await page.getByTestId('bag-button').click();
    await drawer.getByTestId('bag-remove').last().click();
    await expect(drawer.getByTestId('bag-line')).toHaveCount(1);
    await drawer.getByTestId('bag-clear').click();
    await drawer.getByTestId('bag-clear-confirm').click();
    await expect(drawer.getByText('Your bag is empty')).toBeVisible();
    await expect(page.getByTestId('bag-count')).toHaveText('0');
  });

  test('bag WhatsApp link contains the generated order', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#collection').scrollIntoViewIfNeeded();
    await page.getByTestId('collection-add-rouge').click();
    await page.getByTestId('bag-button').click();
    const href = await page.getByTestId('bag-whatsapp').getAttribute('href');
    const wa = decodeWa(href!);
    expect(wa.host).toBe('wa.me');
    expect(wa.path).toBe('/8801');
    expect(wa.text).toContain('1. Veyrane ROUGE');
    expect(wa.text).toContain('Payment Method: Cash on Delivery');
  });
});

test.describe('Cash on Delivery', () => {
  test('validates the form, then prepares the WhatsApp order without claiming success', async ({ page }) => {
    await captureWindowOpen(page);
    await gotoHome(page);
    await page.locator('#collection').scrollIntoViewIfNeeded();
    await page.getByTestId('collection-add-aurel').click();
    await page.getByTestId('bag-button').click();
    await page.getByTestId('bag-cod').click();

    const modal = page.getByTestId('checkout-modal');
    await modal.getByTestId('cod-confirm').click();
    await expect(modal.getByText('Please enter your full name.')).toBeVisible();
    await expect(modal.getByText('Please enter your phone number.')).toBeVisible();
    await expect(page.locator('#cod-fullName')).toBeFocused();

    await modal.getByLabel('Full name').fill('Test Customer');
    await modal.getByLabel('Phone number').fill('12345');
    await modal.getByLabel(/Delivery address/).fill('House 1, Road 2, Gulshan');
    await modal.getByLabel(/District/).fill('Dhaka');
    await modal.getByTestId('cod-confirm').click();
    await expect(modal.getByText(/valid mobile number/)).toBeVisible();

    await modal.getByLabel('Phone number').fill('01712345678');
    await modal.getByText('Outside Dhaka').click();
    await modal.getByLabel(/Order notes/).fill('Gift wrap please');
    await expect(modal.getByTestId('checkout-delivery')).toHaveText('৳ 150');
    await modal.getByTestId('cod-confirm').click();

    await expect(modal.getByTestId('checkout-ready')).toBeVisible();
    await expect(modal).toContainText(
      'Your Cash on Delivery order details are ready. Please send the WhatsApp message to complete your order request.',
    );
    await expect(modal).not.toContainText(/successfully placed/i);

    const [url] = await openedUrls(page);
    const wa = decodeWa(url!);
    expect(wa.host).toBe('wa.me');
    expect(wa.text).toContain('NEW VEYRANE FRAGRANCE ORDER REQUEST');
    expect(wa.text).toContain('Customer Name: Test Customer');
    expect(wa.text).toContain('Phone Number: 01712345678');
    expect(wa.text).toContain('1. Veyrane AUREL');
    expect(wa.text).toContain('Delivery Charge: BDT 150');
    expect(wa.text).toContain('Additional Notes: Gift wrap please');
    // bag is kept until the customer says the message was sent
    await expect(page.getByTestId('bag-count')).toHaveText('1');
  });

  test('buy-now COD from product details uses the selected size and quantity', async ({ page }) => {
    await captureWindowOpen(page);
    await gotoHome(page);
    await page.locator('#product').scrollIntoViewIfNeeded();
    const panel = page.getByTestId('details-purchase');
    await panel.getByText('30ml', { exact: true }).click();
    await panel.getByRole('button', { name: 'Increase quantity' }).click();
    await page.getByTestId('details-cod').click();
    const modal = page.getByTestId('checkout-modal');
    await expect(modal.getByTestId('checkout-lines')).toContainText('30ml');
    await expect(modal.getByTestId('checkout-lines')).toContainText('Qty 2');
    await expect(modal.getByTestId('checkout-subtotal')).toHaveText('৳ 4,900');
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
  });

  test('single product WhatsApp link matches the selection', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#product').scrollIntoViewIfNeeded();
    await page.getByTestId('thumb-rouge').click();
    const panel = page.getByTestId('details-purchase');
    await panel.getByText('100ml', { exact: true }).click();
    const href = await page.getByTestId('details-whatsapp').getAttribute('href');
    const { text } = decodeWa(href!);
    expect(text).toContain('Product: Veyrane ROUGE');
    expect(text).toContain('Size: 100ml');
    expect(text).toContain('Quantity: 1');
    expect(text).toContain('Product Price: BDT 6,150');
  });
});

test.describe('resilience & accessibility', () => {
  test('falls back to images when WebGL is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (/webgl/i.test(type)) return null;
        return (orig as (...a: unknown[]) => unknown).call(this, type, ...args);
      } as typeof orig;
    });
    await gotoHome(page);
    await expect(page.locator('#top canvas')).toHaveCount(0);
    await expect(page.locator('#top img[alt*="NOIR"]')).toBeVisible();
  });

  test('works with reduced motion', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await gotoHome(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.locator('#collection').scrollIntoViewIfNeeded();
    await page.getByTestId('collection-add-noir').click();
    await expect(page.getByTestId('bag-count')).toHaveText('1');
    await ctx.close();
  });

  test('dialogs trap focus and close with Escape', async ({ page }) => {
    await gotoHome(page);
    await page.getByTestId('bag-button').click();
    await expect(page.getByRole('dialog', { name: 'Your Bag' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Your Bag' })).toHaveCount(0);
    await expect(page.getByTestId('bag-button')).toBeFocused();
  });

  test('sample reviews are clearly labelled', async ({ page }) => {
    await gotoHome(page);
    await expect(page.getByTestId('sample-reviews-label')).toContainText('not real customers');
  });
});
