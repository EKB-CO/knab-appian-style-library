const { test, expect } = require('@playwright/test');

// Employee Request Dashboard (reference/employee-request-dashboard.sail) rendered from the Style library only.
const URL = '/examples/employee-request-dashboard/index.html';

// Collects the bubbling library events on #app so tests can assert their payloads.
async function open(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(URL);
  await page.evaluate(() => {
    window.__events = [];
    for (const type of ['appian:link', 'raf:action', 'gf:search', 'gf:refresh', 'gf:sort', 'gf:page']) {
      document.getElementById('app').addEventListener(type, (event) => {
        const detail = event.detail || {};
        window.__events.push({ type, label: detail.label ?? detail.link?.label ?? null, action: detail.action ?? null, searchText: detail.searchText ?? null });
      });
    }
  });
  await expect(page.locator('.gf-field')).toBeVisible();
  return errors;
}
const events = (page) => page.evaluate(() => window.__events);
const grid = (page) => page.locator('.gf-field');
const idColumn = (page) => grid(page).locator('tbody tr > :first-child').allTextContents();

test('renders the header, three columns and section headings without runtime errors', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('.hcl-header')).toContainText('Employee Request Dashboard');
  await expect(page.locator('.hcl-header button')).toHaveCount(0);
  await expect(page.locator('.col-layout > .col-column')).toHaveCount(3);
  // Unlabeled Alerts/Tasks sections keep a hidden, empty heading element.
  await expect(page.locator('h2.sl-heading:not([hidden])')).toHaveText(['My Recent Requests', 'Quick Action', 'Quick Links']);
  const left = page.locator('.col-column').first();
  await expect(left).toContainText('Alerts');
  await expect(left).toContainText('Tasks');
  expect(errors).toEqual([]);
});

test('alert and task cards show counts, stamps and emit dynamic links', async ({ page }) => {
  await open(page);
  await expect(page.locator('.tf-tag')).toHaveText(['2', '2']);
  await expect(page.locator('.sf-stamp')).toHaveCount(2);
  const left = page.locator('.col-column').first();
  await expect(left).toContainText('John Smith Your laptop request has been approved and is being processed');
  await expect(left).toContainText('09/02/2026 10:00:55 AM EST');
  await expect(left).toContainText('Review approved equipment list');
  await expect(left).toContainText('08/21/2026 05:18:31 PM EST');

  await left.getByText('Please provide additional details').click();
  await left.getByText('Complete request details for REQ-1234').click();
  const links = (await events(page)).filter((e) => e.type === 'appian:link');
  expect(links.map((e) => e.label)).toEqual(['Action Required', 'Complete request details for REQ-1234']);
});

test('requests grid: columns, record links, paging, sort, search and refresh', async ({ page }) => {
  await open(page);
  await expect(grid(page).locator('thead th')).toHaveText(['Request ID', 'Request Type', 'Description', 'Status', 'Submission Date']);
  await expect(grid(page).locator('tbody tr')).toHaveCount(5);
  await expect(grid(page).locator('tbody a').first()).toHaveAttribute('href', '#ad-request/1');
  await expect(grid(page).locator('tbody tr').first()).toContainText('8/20/2026');

  // 6 mocked rows > pageSize 5 -> paging controls.
  await expect(grid(page)).toContainText('of 6');
  await grid(page).locator('[data-gf-key="next"]').click();
  expect(await idColumn(page)).toEqual(['6']);
  await grid(page).locator('[data-gf-key="first"]').click();

  // Date column sorts chronologically, not as text.
  const date = grid(page).locator('th.gf-sortable', { hasText: 'Submission Date' });
  await date.locator('button').click();
  await expect(date).toHaveAttribute('aria-sort', 'ascending');
  expect(await idColumn(page)).toEqual(['6', '3', '1', '2', '4']);

  const input = grid(page).locator('.gf-search input');
  await expect(input).toHaveAttribute('placeholder', 'Search AD Requests');
  await input.fill('software');
  await grid(page).locator('.gf-search-button button').click();
  await expect(grid(page).locator('tbody tr')).toHaveCount(2);
  await expect(grid(page).locator('.gf-count')).toHaveText(/2\s*items/);
  await grid(page).locator('.gf-refresh button').click();

  const types = (await events(page)).map((e) => e.type);
  expect(types).toContain('gf:search');
  expect(types).toContain('gf:refresh');
});

test('quick action emits newRequest and quick links render', async ({ page }) => {
  await open(page);
  const right = page.locator('.col-column').last();
  const button = right.locator('.raf-actions button');
  await expect(button).toHaveText('New Request');
  await button.click();
  const actions = (await events(page)).filter((e) => e.type === 'raf:action');
  expect(actions.map((e) => e.action)).toEqual(['newRequest']);
  await expect(right).toContainText('IT Request Guidelines');
  await expect(right).toContainText('Equipment Catalog');
  await expect(right).toContainText('Support Contact');
  await expect(right.locator('svg, .ai-svg, [class*="icon"]').first()).toBeVisible();
});

test('columns stack on phone width without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const boxes = await page.locator('.col-column').evaluateAll((cols) => cols.map((c) => c.getBoundingClientRect()));
  expect(boxes[1].top).toBeGreaterThanOrEqual(boxes[0].bottom - 1);
  expect(boxes[2].top).toBeGreaterThanOrEqual(boxes[1].bottom - 1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
