# XP Consultoria Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A premium one-page site in pt-BR for XP Consultoria whose every CTA opens WhatsApp.

**Architecture:** Static `index.html` + one stylesheet + one small JS file, no build step. A Playwright smoke test (Playwright is pre-installed; nothing to install) loads the file and checks content, links and layout.

**Tech Stack:** HTML, CSS (custom properties), vanilla JS, IBM Plex Sans from Google Fonts, Node + Playwright for tests.

**Spec:** `docs/superpowers/specs/2026-12-13-xp-consultoria-landing-design.md`

## Global Constraints
- `<html lang="pt-BR">`; all visible copy in Portuguese.
- Every CTA href is exactly `https://wa.me/5511959953572` (optionally with `?text=` prefilled message), `target="_blank" rel="noopener"`.
- Colors: graphite `--ink:#1F2328`, `--graphite:#2B3036`, amber `--amber:#E0A526`, light bg `--paper:#F6F5F2`.
- Font: IBM Plex Sans 400/500/600/700.
- No fake testimonials, client logos or invented numbers; certifications are visible placeholders `[Certificação]` for the owner.
- Technical work is described as "equipe técnica especializada".
- No horizontal scroll at 360px width.

## Review Focus
- Phone width 360px: nothing overflows horizontally → test `noHorizontalScroll`.
- JS disabled/failed: all content still visible (reveal animation must not hide content without JS) → test `contentVisibleWithoutJs`.
- `prefers-reduced-motion`: no scroll animations → CSS media query, checked in review.
- Keyboard users: FAQ items open with Enter/Space → use native `<details>/<summary>`, test `faqToggles`.
- Every WhatsApp link opens in a new tab and points to the right number → test `allCtasWhatsApp`.

---

### Task 1: Page skeleton, brand and test harness

**Files:**
- Create: `index.html`, `assets/css/styles.css`, `tests/smoke.mjs`, `package.json` (only `"type":"module"` and script `"test":"node tests/smoke.mjs"`; no dependencies)

**Interfaces:**
- Produces: section ids `#inicio #servicos #como-trabalhamos #sobre #faq #contato`; CSS tokens from Global Constraints; class `.btn-whatsapp` on every CTA; inline SVG XP shield logo in header and footer.

- [ ] **Step 1: Write failing tests** in `tests/smoke.mjs` (Playwright `chromium`, loads `file://…/index.html`): `langIsPtBR` (`html[lang]==="pt-BR"`), `allCtasWhatsApp` (≥3 `.btn-whatsapp`, each href starts with `https://wa.me/5511959953572`, `target=_blank`), `sectionsExist` (all six ids), `noHorizontalScroll` (viewport 360×800: `scrollWidth <= clientWidth`), `noConsoleErrors`. Print PASS/FAIL per test; exit 1 on any failure.
- [ ] **Step 2: Run** `npm test` → FAIL (no index.html).
- [ ] **Step 3: Build** header (logo, nav anchors, WhatsApp button), hero (headline from spec + CTA), empty section shells with ids, footer (CTA). Use frontend-design skill for visual direction.
- [ ] **Step 4: Run** `npm test` → all PASS.
- [ ] **Step 5: Commit** `git add -- index.html assets tests package.json && git commit -m "Add landing skeleton and smoke tests"`

### Task 2: Content sections

**Files:** Modify `index.html`, `assets/css/styles.css`, `tests/smoke.mjs`

**Interfaces:** Consumes section ids from Task 1.

- [ ] **Step 1: Add failing tests:** `servicesCount` (exactly 4 `.service-card` with titles "Atendimento WhatsApp com IA", "Agenda automática", "Automação de processos", "Diagnóstico de IA + LGPD"), `processSteps` (4 `.step` in order Diagnóstico, Desenho, Implantação, Acompanhamento), `trustStrip` (contains "30+ anos" and "LGPD"), `noFakeProof` (page text has no "depoimento"/"clientes atendidos").
- [ ] **Step 2: Run** `npm test` → new tests FAIL.
- [ ] **Step 3: Implement** trust strip, problem→solution, services, como trabalhamos, por que a XP (owner leads, "equipe técnica especializada"), FAQ content (5–6 `<details>`), final CTA.
- [ ] **Step 4: Run** `npm test` → all PASS.
- [ ] **Step 5: Commit** `"Add landing content sections"`

### Task 3: Interactions and polish

**Files:** Create `assets/js/main.js`; modify `index.html`, `assets/css/styles.css`, `tests/smoke.mjs`

- [ ] **Step 1: Add failing tests:** `faqToggles` (click first `summary` → its `details` has `open`), `mobileMenu` (at 360px, `.nav-toggle` click makes `.nav` visible), `contentVisibleWithoutJs` (with JS disabled, `.service-card` elements are visible).
- [ ] **Step 2: Run** `npm test` → new tests FAIL.
- [ ] **Step 3: Implement** mobile menu toggle; scroll reveal via IntersectionObserver that only hides elements after adding `html.js` class; header shadow on scroll; `prefers-reduced-motion` disables animations.
- [ ] **Step 4: Run** `npm test` → all PASS; take 360px and 1440px screenshots and review visually.
- [ ] **Step 5: Commit** `"Add interactions and responsive polish"`
