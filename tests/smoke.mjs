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

// ---------- Task 2 ----------
test('servicesCount', async (b) => {
  const { ctx, page } = await open(b);
  const titles = await page.$$eval('.service-card h3', (els) => els.map((e) => e.textContent.trim()));
  const expected = ['Atendimento WhatsApp com IA', 'Agenda automática', 'Automação de processos', 'Diagnóstico de IA + LGPD'];
  assert(titles.length === 4, `expected 4 .service-card, got ${titles.length}`);
  assert(JSON.stringify(titles) === JSON.stringify(expected), `service titles: ${titles.join(' / ')}`);
  await ctx.close();
});

test('processSteps', async (b) => {
  const { ctx, page } = await open(b);
  const steps = await page.$$eval('.step h3', (els) => els.map((e) => e.textContent.trim()));
  const expected = ['Diagnóstico', 'Desenho', 'Implantação', 'Acompanhamento'];
  assert(JSON.stringify(steps) === JSON.stringify(expected), `steps: ${steps.join(' / ')}`);
  await ctx.close();
});

test('trustStrip', async (b) => {
  const { ctx, page } = await open(b);
  const txt = await page.textContent('.credentials');
  assert(txt.includes('30+ anos'), 'credentials must mention 30+ anos');
  assert(txt.includes('LGPD'), 'credentials must mention LGPD');
  await ctx.close();
});

test('noFakeProof', async (b) => {
  const { ctx, page } = await open(b);
  const txt = (await page.textContent('body')).toLowerCase();
  for (const bad of ['depoimento', 'clientes atendidos', 'empresas atendidas']) assert(!txt.includes(bad), `forbidden text: ${bad}`);
  assert(txt.includes('equipe técnica especializada'), 'must mention equipe técnica especializada');
  await ctx.close();
});

// ---------- Task 3 ----------
test('faqToggles', async (b) => {
  const { ctx, page } = await open(b);
  await page.click('.faq summary');
  assert(await page.$eval('.faq details', (d) => d.open), 'first FAQ item should open on click');
  await ctx.close();
});

test('mobileMenu', async (b) => {
  const { ctx, page } = await open(b, { viewport: { width: 360, height: 800 } });
  assert(!(await page.isVisible('.nav')), 'nav should be hidden on mobile before toggle');
  await page.click('.nav-toggle');
  assert(await page.isVisible('.nav'), 'nav should be visible after toggle');
  assert((await page.getAttribute('.nav-toggle', 'aria-expanded')) === 'true', 'aria-expanded should be true');
  await page.click('.nav a[href="#servicos"]');
  assert(!(await page.isVisible('.nav')), 'nav should close after choosing a link');
  await ctx.close();
});

test('revealShowsOnScroll', async (b) => {
  const { ctx, page } = await open(b);
  await page.$eval('#faq', (el) => el.scrollIntoView());
  await page.waitForTimeout(1800); // smooth scroll + 0.6s fade
  const op = await page.$eval('#faq h2', (el) => getComputedStyle(el).opacity);
  assert(op === '1', `revealed heading opacity should be 1, got ${op}`);
  await ctx.close();
});

test('contentVisibleWithoutJs', async (b) => {
  const { ctx, page } = await open(b, { javaScriptEnabled: false });
  const ops = await page.$$eval('.reveal', (els) => els.map((e) => getComputedStyle(e).opacity));
  assert(ops.length > 0 && ops.every((o) => o === '1'), `without JS all .reveal must be visible: ${ops.join(',')}`);
  await ctx.close();
});

// ---------- Final review fixes ----------
test('mobileNavWithoutJs', async (b) => {
  const { ctx, page } = await open(b, { viewport: { width: 360, height: 800 }, javaScriptEnabled: false });
  assert(await page.isVisible('.nav a[href="#servicos"]'), 'without JS, nav links must be reachable on mobile');
  assert(!(await page.isVisible('.nav-toggle')), 'without JS, the inert Menu button must be hidden');
  await ctx.close();
});

test('escReturnsFocus', async (b) => {
  const { ctx, page } = await open(b, { viewport: { width: 360, height: 800 } });
  await page.click('.nav-toggle');
  await page.focus('.nav a[href="#sobre"]');
  await page.keyboard.press('Escape');
  assert(!(await page.isVisible('.nav')), 'Esc closes the menu');
  assert(await page.evaluate(() => document.activeElement.classList.contains('nav-toggle')), 'focus returns to Menu button');
  await ctx.close();
});

test('focusRingVisibleOnLight', async (b) => {
  const { ctx, page } = await open(b);
  await page.focus('.faq summary');
  const c = await page.$eval('.faq summary', (el) => getComputedStyle(el).outlineColor);
  assert(c === 'rgb(138, 98, 16)', `focus ring on light bg should be amber-deep, got ${c}`);
  await ctx.close();
});

test('anchorsClearHeader', async (b) => {
  const { ctx, page } = await open(b);
  const pad = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
  const h = await page.$eval('.site-header', (el) => el.offsetHeight);
  assert(pad >= h, `scroll-padding-top ${pad} must be >= header ${h}`);
  await ctx.close();
});

test('copyConsistency', async (b) => {
  const { ctx, page } = await open(b);
  const txt = (await page.textContent('body')).toLowerCase();
  assert(!txt.includes('diagnóstico gratuito'), 'free offer must be the "conversa inicial", not the paid Diagnóstico');
  assert(txt.includes('conversa inicial gratuita'), 'must offer conversa inicial gratuita');
  assert(!(await page.textContent('.credentials')).includes('consentimento e controle'), 'LGPD: consent is one legal basis, not always required');
  assert((await page.textContent('#faq')).includes('API oficial'), 'FAQ must mention the official WhatsApp Business API');
  await ctx.close();
});

test('noPlaceholders', async (b) => {
  const { ctx, page } = await open(b);
  const txt = await page.textContent('body');
  assert(!/\[[^\]]*\]/.test(txt), `placeholder left on page: ${txt.match(/\[[^\]]*\]/)}`);
  assert(txt.includes('Juan Carlos H. Ojeda'), 'owner name missing');
  assert(txt.includes('MBA em Compliance'), 'MBA em Compliance missing');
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
