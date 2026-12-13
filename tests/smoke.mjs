// Smoke tests for the landing page. Uses the pre-installed Playwright.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = pathToFileURL(path.join(root, 'index.html')).href;
const WA = 'https://wa.me/5511959953572';

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

async function open(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text())) errors.push(m.text()); });
  await page.goto(PAGE, { waitUntil: 'load' });
  return { ctx, page, errors };
}

// ---------- Task 1 ----------
test('langIsPtBR', async (b) => {
  const { ctx, page } = await open(b);
  assert((await page.getAttribute('html', 'lang')) === 'pt-BR', 'html lang must be pt-BR');
  await ctx.close();
});

test('allCtasWhatsApp', async (b) => {
  const { ctx, page } = await open(b);
  const links = await page.$$eval('.btn-whatsapp', (els) => els.map((e) => ({ href: e.getAttribute('href'), target: e.getAttribute('target'), rel: e.getAttribute('rel') || '' })));
  assert(links.length >= 3, `expected >=3 .btn-whatsapp, got ${links.length}`);
  for (const l of links) {
    assert(l.href && l.href.startsWith(WA), `bad href ${l.href}`);
    assert(l.target === '_blank', `target must be _blank on ${l.href}`);
    assert(l.rel.includes('noopener'), `rel noopener missing on ${l.href}`);
  }
  await ctx.close();
});

test('sectionsExist', async (b) => {
  const { ctx, page } = await open(b);
  for (const id of ['inicio', 'servicos', 'como-trabalhamos', 'sobre', 'faq', 'contato']) {
    assert(await page.$(`#${id}`), `missing #${id}`);
  }
  await ctx.close();
});

test('noHorizontalScroll', async (b) => {
  const { ctx, page } = await open(b, { viewport: { width: 360, height: 800 } });
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  assert(sw <= cw, `horizontal overflow at 360px: scrollWidth ${sw} > ${cw}`);
  await ctx.close();
});

test('noConsoleErrors', async (b) => {
  const { ctx, page, errors } = await open(b);
  await page.waitForTimeout(300);
  assert(errors.length === 0, `console errors: ${errors.join(' | ')}`);
  await ctx.close();
});

// ---------- runner ----------
const browser = await chromium.launch();
let failed = 0;
for (const t of tests) {
  try { await t.fn(browser); console.log(`PASS ${t.name}`); }
  catch (e) { failed++; console.log(`FAIL ${t.name}: ${e.message.split('\n')[0]}`); }
}
await browser.close();
console.log(`${tests.length - failed}/${tests.length} passed`);
process.exit(failed ? 1 : 0);
