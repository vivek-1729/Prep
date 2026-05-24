#!/usr/bin/env node
/**
 * Browser smoke test — requires dev server on BASE_URL (default http://127.0.0.1:5173)
 */
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173';
const TIMEOUT = 15000;

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];

  page.on('pageerror', (e) => errors.push(e.message));

  try {
    await page.goto(BASE, { waitUntil: 'networkidle', timeout: TIMEOUT });

    const banner = page.locator('.local-dev-banner');
    if (!(await banner.isVisible().catch(() => false))) {
      throw new Error('Expected local dev banner (run without Supabase env)');
    }

    await page.getByRole('button', { name: /Practice/i }).click();
    await page.getByText('Full Case Prep').click();
    await page.getByText('Case Library').click();

    await page.waitForSelector('.case-card', { timeout: TIMEOUT });
    const cards = await page.locator('.case-card').count();
    if (cards < 8) {
      throw new Error(`Expected 8 case cards, found ${cards}`);
    }

    await page.getByText('Beautify').click();
    await page.waitForSelector('.case-preview-panel', { timeout: 5000 });
    const preview = await page.locator('.case-preview-panel').innerText();
    if (!preview.includes('Beautify') || !preview.includes('Q1')) {
      throw new Error('Case preview missing title or questions');
    }

    await page.getByRole('button', { name: /Practice this case/i }).click();
    await page.getByText('Guided').click();
    await page.waitForSelector('.chat-window', { timeout: TIMEOUT });

    console.log('✓ Local dev banner');
    console.log(`✓ Case library: ${cards} cases`);
    console.log('✓ Case preview (Beautify + questions)');
    console.log('✓ Guided case chat opens');

    if (errors.length) {
      console.warn('Console errors:', errors);
    }
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error('Smoke test failed:', e.message);
  process.exit(1);
});
