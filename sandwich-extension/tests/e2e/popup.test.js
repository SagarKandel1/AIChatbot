import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POPUP_URL = `file://${path.resolve(__dirname, '../../popup.html')}`;

let browser;

beforeAll(async () => {
  browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--allow-file-access-from-files'],
  });
});

afterAll(async () => {
  await browser?.close();
});

async function openPopup() {
  const page = await browser.newPage();
  await page.goto(POPUP_URL, { waitUntil: 'domcontentloaded' });
  return page;
}

// ── Initial state ─────────────────────────────────────────────────────────────

describe('Initial state', () => {
  it('shows the title "The Sandwich"', async () => {
    const page = await openPopup();
    const title = await page.$eval('.header-title', (el) => el.textContent.trim());
    expect(title).toBe('The Sandwich');
    await page.close();
  });

  it('score starts at 0', async () => {
    const page = await openPopup();
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('0');
    await page.close();
  });

  it('shows empty-state nudge when no ingredients selected', async () => {
    const page = await openPopup();
    const nudge = await page.$('.sandwich-empty');
    expect(nudge).not.toBeNull();
    await page.close();
  });

  it('renders exactly 8 ingredient buttons', async () => {
    const page = await openPopup();
    const buttons = await page.$$('.ingredient-btn');
    expect(buttons).toHaveLength(8);
    await page.close();
  });

  it('meter fill starts at 0%', async () => {
    const page = await openPopup();
    const width = await page.$eval('#meterFill', (el) => el.style.width);
    expect(width).toBe('0%');
    await page.close();
  });
});

// ── Ingredient toggling ───────────────────────────────────────────────────────

describe('Ingredient toggling', () => {
  it('clicking lettuce marks its button active', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    const isActive = await page.$eval('[data-id="lettuce"]', (el) => el.classList.contains('active'));
    expect(isActive).toBe(true);
    await page.close();
  });

  it('clicking lettuce sets aria-pressed to true', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    const pressed = await page.$eval('[data-id="lettuce"]', (el) => el.getAttribute('aria-pressed'));
    expect(pressed).toBe('true');
    await page.close();
  });

  it('clicking lettuce increases score to 10', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('10');
    await page.close();
  });

  it('clicking lettuce makes its sandwich layer visible', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    const isVisible = await page.$eval(
      '[data-ingredient="lettuce"]',
      (el) => el.classList.contains('visible'),
    );
    expect(isVisible).toBe(true);
    await page.close();
  });

  it('clicking an active ingredient again removes it (toggle off)', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    await page.click('[data-id="lettuce"]');
    const isActive = await page.$eval('[data-id="lettuce"]', (el) => el.classList.contains('active'));
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(isActive).toBe(false);
    expect(score).toBe('0');
    await page.close();
  });

  it('adding an ingredient hides the empty-state nudge', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    const nudge = await page.$('.sandwich-empty');
    expect(nudge).toBeNull();
    await page.close();
  });

  it('two ingredients sum their scores', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');  // 10
    await page.click('[data-id="tomato"]');   // 12
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('22');
    await page.close();
  });
});

// ── "Stack Everything!" button ────────────────────────────────────────────────

describe('"Stack Everything!" button', () => {
  it('marks all 8 buttons active', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    const count = await page.$$eval('.ingredient-btn.active', (els) => els.length);
    expect(count).toBe(8);
    await page.close();
  });

  it('sets score to 100', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('100');
    await page.close();
  });

  it('shows ULTIMATE SANDWICH rating', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    const rating = await page.$eval('#meterRating', (el) => el.textContent);
    expect(rating).toContain('ULTIMATE SANDWICH');
    await page.close();
  });

  it('fills the meter to 100%', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    const width = await page.$eval('#meterFill', (el) => el.style.width);
    expect(width).toBe('100%');
    await page.close();
  });

  it('is idempotent — clicking twice stays at 100', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    await page.click('#allBtn');
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('100');
    await page.close();
  });
});

// ── "Reset" button ────────────────────────────────────────────────────────────

describe('"Reset" button', () => {
  it('clears score to 0 after all ingredients added', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    await page.click('#resetBtn');
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('0');
    await page.close();
  });

  it('deactivates all ingredient buttons', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    await page.click('#resetBtn');
    const activeCount = await page.$$eval('.ingredient-btn.active', (els) => els.length);
    expect(activeCount).toBe(0);
  });

  it('restores the empty-state nudge', async () => {
    const page = await openPopup();
    await page.click('#allBtn');
    await page.click('#resetBtn');
    const nudge = await page.$('.sandwich-empty');
    expect(nudge).not.toBeNull();
    await page.close();
  });

  it('is idempotent — resetting an empty sandwich stays at 0', async () => {
    const page = await openPopup();
    await page.click('#resetBtn');
    const score = await page.$eval('#scoreValue', (el) => el.textContent.trim());
    expect(score).toBe('0');
    await page.close();
  });
});

// ── Rating progression ────────────────────────────────────────────────────────

describe('Rating progression', () => {
  it('score 10 (lettuce only) → "lonely bread" tier', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    const rating = await page.$eval('#meterRating', (el) => el.textContent);
    expect(rating).toContain('lonely bread');
    await page.close();
  });

  it('score 22 (lettuce + tomato) → "Keep stacking" tier', async () => {
    const page = await openPopup();
    await page.click('[data-id="lettuce"]');
    await page.click('[data-id="tomato"]');
    const rating = await page.$eval('#meterRating', (el) => el.textContent);
    expect(rating).toContain('Keep stacking');
    await page.close();
  });

  it('rating updates immediately on each toggle', async () => {
    const page = await openPopup();
    await page.click('[data-id="onion"]');  // 7 pts → "lonely bread" (1–19 tier)
    const r1 = await page.$eval('#meterRating', (el) => el.textContent);
    expect(r1).toContain('lonely bread');

    await page.click('[data-id="bacon"]');  // +20 → 27 pts → "Keep stacking" (20–39 tier)
    const r2 = await page.$eval('#meterRating', (el) => el.textContent);
    expect(r2).toContain('Keep stacking');
    await page.close();
  });
});
