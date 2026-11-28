/**
 * Renders every product from the in-app 3D studio to transparent images.
 * Usage: npm run dev (port 5173) then `node scripts/render-products.cjs`
 * Output: public/images/products/<id>.webp (960×1200) and <id>-480.webp, plus og-veyrane.jpg
 * Requires Playwright (preinstalled browser) and Python Pillow for WebP conversion.
 */
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const ids = ['noir', 'aurel', 'rouge', 'azur', 'blanc'];
const base = process.env.STUDIO_URL || 'http://localhost:5173/';
const outDir = path.join(__dirname, '..', 'public', 'images', 'products');
const tmp = path.join(require('node:os').tmpdir(), 'veyrane-renders');
fs.mkdirSync(tmp, { recursive: true });

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 480, height: 600 }, deviceScaleFactor: 1 });
  for (const id of ids) {
    await page.goto(`${base}?studio=${id}`);
    await page.waitForSelector('body[data-studio-ready="true"]', { timeout: 60000 });
    await page.waitForTimeout(800);
    const file = path.join(tmp, `${id}.png`);
    await page.locator('canvas').screenshot({ path: file, omitBackground: true });
    console.log('rendered', id);
  }
  await browser.close();
  execFileSync('python3', [path.join(__dirname, 'convert-renders.py'), tmp, outDir], { stdio: 'inherit' });
})();
