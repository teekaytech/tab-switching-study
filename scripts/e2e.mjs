// End-to-end check: drives the built app in headless Chromium.
// Usage: npm run build && npx vite preview --port 4173 & node scripts/e2e.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // npm i -D playwright if missing
import { PAGES } from '../src/data/pages.js';

const URL = process.env.URL || 'http://localhost:4173/';
const SHOTS = process.env.SHOTS || 'e2e-shots';
import { mkdirSync } from 'node:fs';
mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

async function browse() {
  await page.getByRole('button', { name: 'Start' }).click();
  for (;;) {
    await page.getByRole('button', { name: 'Open page' }).click();
    const next = page.getByRole('button', { name: /Next page|Done browsing/ });
    await next.waitFor();
    const label = await next.textContent();
    await page.waitForTimeout(3100);
    await next.click();
    if (label.includes('Done')) break;
  }
}

function queryFor(p) {
  // a distinctive word from the title, as a participant might type
  const words = p.stem.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 4);
  return words.sort((a, b) => b.length - a.length)[0] || p.stem.slice(0, 6);
}

async function findAll(technique, shotPrefix) {
  let n = 0;
  for (;;) {
    const go = page.locator('button.go');
    const done = page.getByRole('heading', { name: 'Block complete' });
    await Promise.race([go.waitFor(), done.waitFor()]);
    if (await done.isVisible()) return n;
    const cueId = await page.locator('.cue').getAttribute('data-page');
    const target = PAGES.find((p) => p.id === cueId);
    if (!target) throw new Error(`unknown cue page: ${cueId}`);
    const shown = await page.locator('.cue-headline').textContent();
    if (shown !== target.headline) throw new Error(`cue shows "${shown}", expected "${target.headline}"`);
    await go.click();
    if (technique === 'strip' || technique === 'vertical') {
      const tab = page.locator(`[data-tab="${target.id}"]`);
      await tab.scrollIntoViewIfNeeded();
      await tab.hover();
      await page.waitForTimeout(450); // let the hover card show
      if (n === 0) await page.screenshot({ path: `${SHOTS}/${shotPrefix}-hover.png` });
      await tab.dispatchEvent('pointerdown', { button: 0 });
    } else {
      await page.keyboard.press('Control+k');
      const q = queryFor(target);
      await page.keyboard.type(q); // no pause after Ctrl+K: the first letter must not be lost
      const typed = await page.locator('.filterbox input, .popup-input input').inputValue();
      if (typed !== q) throw new Error(`typed "${q}" but search box has "${typed}"`);
      await page.waitForTimeout(200);
      if (n === 0) await page.screenshot({ path: `${SHOTS}/${shotPrefix}-search.png` });
      if (technique === 'filter') {
        const hl = await page.locator('.tab.highlight').getAttribute('data-tab').catch(() => null);
        if (hl === target.id) await page.keyboard.press('Enter');
        else await page.locator(`[data-tab="${target.id}"]`).dispatchEvent('pointerdown', { button: 0 });
      } else {
        await page.locator(`.sr[data-tab="${target.id}"]`).dispatchEvent('pointerdown', { button: 0 });
      }
    }
    await page.locator('.ok').waitFor();
    n += 1;
  }
}

// ---- 1. Demo mode: one 45-tab block per technique ----
await page.goto(URL);
await page.getByRole('button', { name: 'Demo / pilot mode' }).click();
const results = {};
for (const [tech, label] of [['strip', 'Horizontal tab strip'], ['vertical', 'Vertical tabs'], ['popup', 'Pop-up tab search'], ['filter', 'DilateFilter']]) {
  await page.getByLabel(label).check();
  await page.getByLabel('45').check();
  await page.getByRole('button', { name: 'Run a demo block' }).click();
  await page.screenshot({ path: `${SHOTS}/${tech}-intro.png` });
  await browse();
  await page.screenshot({ path: `${SHOTS}/${tech}-45-afterbrowse.png` });
  results[tech] = await findAll(tech, `${tech}-45`);
  await page.getByRole('button', { name: 'Continue' }).click();
}
await page.screenshot({ path: `${SHOTS}/demo-summary.png`, fullPage: true });
const dl = page.waitForEvent('download');
await page.getByRole('button', { name: 'Download demo data' }).click();
const d1 = await dl;
await d1.saveAs(`${SHOTS}/${d1.suggestedFilename()}`);

// ---- 2. Study mode: setup, demographics, first technique practice ----
await page.getByRole('button', { name: 'Back' }).click();
await page.getByLabel('Participant number').fill('3');
await page.getByRole('button', { name: 'Start session' }).click();
await page.getByRole('button', { name: 'Begin' }).click();
for (const name of ['age', 'browser', 'tabs', 'vertical', 'tabSearch', 'shortcuts', 'pointer']) {
  await page.locator(`input[name="${name}"]`).nth(1).check();
}
await page.getByRole('button', { name: 'Continue' }).click();
await page.screenshot({ path: `${SHOTS}/study-intro.png` });
await page.getByRole('button', { name: 'Start practice' }).click();
await browse();
const practiceTrials = await findAll(await page.evaluate(() => document.querySelector('.browser').className.replace('browser tech-', '')), 'study-practice');
await page.getByRole('button', { name: 'Continue' }).click();
await page.screenshot({ path: `${SHOTS}/study-block1-intro.png` });
const stored = await page.evaluate(() => Object.keys(localStorage));

console.log(JSON.stringify({ trialsPerTechnique: results, practiceTrials, download: d1.suggestedFilename(), stored, errors }, null, 1));
await browser.close();
if (errors.length) process.exit(1);
