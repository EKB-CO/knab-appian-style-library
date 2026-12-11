const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/layouts.html');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
});

const feedback = page => page.locator('#link-feedback');
const scoreColumn = page => page.locator('#grid-demo tr.gf-row > :last-child').allTextContents();

test('catalog loads without runtime errors and renders every atlas', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.locator('#property-reference tr')).toHaveCount(85);
  await expect(page.locator('#composition-layout')).toBeVisible();
  for (const id of ['card-layout', 'columns-layout', 'header-content-layout', 'grid-field', 'link-field']) {
    await expect(page.locator(`#atlas-${id} .atlas-group`).first()).toBeVisible();
  }
  expect(await page.locator('.cl-card').count()).toBeGreaterThan(40);
  expect(await page.locator('.gf-field').count()).toBeGreaterThan(10);
  expect(await page.locator('.col-layout').count()).toBeGreaterThan(10);
  expect(await page.locator('.hcl-layout').count()).toBeGreaterThan(10);
  expect(errors).toEqual([]);
});

test('grid sorts by header with empty values last in both directions', async ({ page }) => {
  const score = page.locator('#grid-demo th.gf-sortable', { hasText: 'Score' });
  await score.locator('button').click();
  await expect(score).toHaveAttribute('aria-sort', 'ascending');
  await expect(feedback(page)).toHaveText('gf:sort: startIndex 1, batchSize 5, sort score asc.');
  expect(await scoreColumn(page)).toEqual(['55', '64', '71', '82', '90']);
  await page.locator('#grid-demo [data-gf-key="next"]').click();
  expect(await scoreColumn(page)).toEqual(['', '']);

  await score.locator('button').click();
  await expect(score).toHaveAttribute('aria-sort', 'descending');
  await expect(feedback(page)).toHaveText('gf:sort: startIndex 1, batchSize 5, sort score desc.');
  expect(await scoreColumn(page)).toEqual(['90', '82', '71', '64', '55']);
  await page.locator('#grid-demo [data-gf-key="next"]').click();
  expect(await scoreColumn(page)).toEqual(['', '']);
});

test('grid pages forward and back and reports gf:page', async ({ page }) => {
  const range = page.locator('#grid-demo .gf-page-range');
  await expect(range).toHaveText('1 – 5');
  await expect(page.locator('#grid-demo [data-gf-key="prev"]')).toBeDisabled();
  await page.locator('#grid-demo [data-gf-key="next"]').click();
  await expect(range).toHaveText('6 – 7');
  await expect(feedback(page)).toHaveText('gf:page: startIndex 6, batchSize 5, sort due asc.');
  await expect(page.locator('#grid-demo [data-gf-key="next"]')).toBeDisabled();
  await page.locator('#grid-demo [data-gf-key="prev"]').click();
  await expect(range).toHaveText('1 – 5');
  await expect(feedback(page)).toHaveText('gf:page: startIndex 1, batchSize 5, sort due asc.');
});

test('grid selection updates the row, count and gf:select event', async ({ page }) => {
  const row = page.locator('#grid-demo tr.gf-row').first();
  await row.locator('input[type="checkbox"]').check();
  await expect(row).toHaveAttribute('data-selected', '');
  await expect(page.locator('#grid-demo .gf-selection-count')).toHaveText('1 selected');
  await expect(feedback(page)).toHaveText(/^Grid selection: \[\d+\]\.$/);
  await row.locator('input[type="checkbox"]').uncheck();
  await expect(feedback(page)).toHaveText('Grid selection: [].');
  await expect(page.locator('#grid-demo .gf-selection-count')).toHaveCount(0);
});

test('links dispatch appian:link and navigation stays in the catalog', async ({ page }) => {
  await page.locator('#atlas-link-field').getByText('Dynamic', { exact: true }).first().click();
  await expect(feedback(page)).toHaveText(/^Dynamic link “Dynamic” activated with value /);
  await page.locator('#atlas-link-field').getByText('Website', { exact: true }).first().click();
  await expect(feedback(page)).toHaveText(/^Link to https:\/\/example\.com/);
  expect(page.url()).toContain('/layouts.html');

  const card = page.locator('#atlas-card-layout .cl-card[role="button"]', { hasText: 'Click or press Enter' });
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(feedback(page)).toHaveText('Dynamic link “Open lead” activated with value "lead-42".');
});

test('invalid parameters throw TypeError', async ({ page }) => {
  const result = await page.evaluate(() => {
    const kind = fn => { try { fn(); return 'ok'; } catch (error) { return error.constructor.name; } };
    return [
      kind(() => AppianCardLayout.createCardLayout({ style: 'BAD' })),
      kind(() => AppianColumnsLayout.createColumnsLayout({ spacing: 'HUGE' })),
      kind(() => AppianHeaderContentLayout.createHeaderContentLayout({ backgroundColor: 'red' })),
      kind(() => AppianGridField.createGridField({ pageSize: 'x' })),
      kind(() => AppianLinkField.createLinkField({ links: { type: 'safeLink', label: 'x', uri: 'javascript:alert(1)' } })),
    ];
  });
  expect(result).toEqual(['TypeError', 'TypeError', 'TypeError', 'TypeError', 'TypeError']);
});

test('dark schemes switch nested labels to light text', async ({ page }) => {
  const card = page.locator('#atlas-link-field .cl-card[data-style="CHARCOAL_SCHEME"]').first();
  await expect(card).toHaveAttribute('data-dark', '');
  await expect(card.locator('.af-label').first()).toHaveCSS('color', 'rgb(238, 238, 238)');
  const hcl = page.locator('#atlas-header-content-layout .hcl-layout[data-background="NAVY_SCHEME"]').first();
  await expect(hcl).toHaveAttribute('data-dark', '');
  await expect(hcl.locator('.hcl-contents .rt-label').first()).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(hcl.locator('.hcl-contents .rt-value').first()).toHaveCSS('color', 'rgb(255, 255, 255)');
});

test('composition stacks columns on a phone without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.reload();
  const widths = await page.evaluate(() => {
    const layout = document.querySelector('#composition-layout .col-layout');
    const visible = [...layout.querySelectorAll(':scope > .col-column')].filter(c => c.getBoundingClientRect().width > 0);
    return { layout: layout.getBoundingClientRect().width, columns: visible.map(c => c.getBoundingClientRect().width), scroll: document.documentElement.scrollWidth };
  });
  expect(widths.columns.length).toBeGreaterThan(0);
  for (const width of widths.columns) expect(Math.abs(width - widths.layout)).toBeLessThan(2);
  expect(widths.scroll).toBeLessThanOrEqual(375);
});
