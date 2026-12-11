const { test, expect } = require('@playwright/test');
const meta = require('@fortawesome/fontawesome-free/metadata/icon-families.json');

/** unicode -> free classic styles ('solid' | 'regular' | 'brands') from Font Awesome metadata */
const freeStyles = new Map();
for (const icon of Object.values(meta)) {
  for (const entry of icon.familyStylesByLicense?.free || []) {
    if (entry.family !== 'classic') continue;
    if (!freeStyles.has(icon.unicode)) freeStyles.set(icon.unicode, new Set());
    freeStyles.get(icon.unicode).add(entry.style);
  }
}

test.beforeEach(async ({ page }) => { await page.goto('/icons.html'); });

test('icons catalog loads without runtime errors and lists every icon', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.locator('#standard-grid .icon-tile')).toHaveCount(1127);
  await expect(page.locator('#standard-grid .icon-tile[data-kind="alias"]')).toHaveCount(2);
  await expect(page.locator('#indicator-grid .icon-tile')).toHaveCount(43);
  await expect(page.locator('#news-grid .icon-tile')).toHaveCount(121);
  await expect(page.locator('#property-reference tr')).toHaveCount(11);
  await expect(page.locator('#icon-preview .ai-icon svg[data-icon="user"] path')).toHaveAttribute('d', /^M224 256c70\.7/);
  await expect(page.locator('#generated-code')).toContainText('a!richTextIcon(');
  expect(errors).toEqual([]);
});

test('every standard icon key renders an inline SVG glyph', async ({ page }) => {
  const failures = await page.evaluate(() => {
    const { spec, createRichTextIcon } = AppianIcons;
    return spec.standard.filter(key => {
      const svg = createRichTextIcon({ icon: key }).element.querySelector('svg.ai-svg');
      return !svg || svg.dataset.icon !== key || !/^0 0 \d+ \d+$/.test(svg.getAttribute('viewBox')) || !svg.querySelector('path')?.getAttribute('d');
    });
  });
  expect(failures).toEqual([]);
});

test('indicator and news icons render a glyph that exists in Font Awesome Free', async ({ page }) => {
  await page.evaluate(() => document.fonts.ready);
  const rendered = await page.evaluate(() => {
    const { spec, createIndicatorIcon, createNewsEventIcon } = AppianIcons;
    const host = document.createElement('div');
    document.body.append(host);
    const items = [
      ...spec.indicator.filter(d => d.glyph).map(d => [`indicator:${d.key}`, createIndicatorIcon({ icon: d.key })]),
      ...spec.newsEvent.map(d => [`news:${d.key}`, createNewsEventIcon({ icon: d.key })]),
    ];
    host.append(...items.map(([, element]) => element));
    const result = items.map(([id, element]) => {
      const i = element.querySelector('i');
      const before = getComputedStyle(i, '::before');
      return { id, content: before.content, family: before.fontFamily, weight: before.fontWeight };
    });
    host.remove();
    return result;
  });
  expect(rendered).toHaveLength(33 + 121);
  const failures = [];
  for (const { id, content, family, weight } of rendered) {
    if (!content || content === 'none' || content === 'normal') { failures.push(`${id}: no glyph`); continue; }
    const unicode = JSON.parse(content).codePointAt(0).toString(16);
    const style = /Brands/.test(family) ? 'brands' : weight === '400' ? 'regular' : weight === '900' ? 'solid' : `weight ${weight}`;
    if (!/Font Awesome/.test(family)) failures.push(`${id}: font ${family}`);
    else if (!freeStyles.get(unicode)?.has(style)) failures.push(`${id}: ${unicode} not free in ${style}`);
  }
  expect(failures).toEqual([]);
});

test('rich text icon sizes and colors map to computed CSS', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { spec, createRichTextIcon } = AppianIcons;
    const host = document.createElement('div');
    host.style.color = 'rgb(1, 2, 3)';
    document.body.append(host);
    const measure = props => {
      const { element } = createRichTextIcon({ icon: 'star', ...props });
      host.append(element);
      const css = getComputedStyle(element.querySelector('.ai-icon'));
      return [css.fontSize, css.color];
    };
    return {
      sizes: spec.richTextIcon.size.values.map(size => measure({ size })[0]),
      colors: spec.richTextIcon.color.values.map(color => measure({ color })[1]),
      hex: measure({ color: '#AA3300' })[1],
      linkedStandard: measure({ link: '/x' })[1],
      linkedPositive: measure({ link: '/x', color: 'POSITIVE' })[1],
    };
  });
  expect(result.sizes).toEqual(['12px', '14px', '17px', '24px', '32px', '52px', '72px']);
  expect(result.colors).toEqual(['rgb(1, 2, 3)', 'rgb(29, 101, 156)', 'rgb(17, 124, 0)', 'rgb(178, 0, 44)', 'rgb(217, 119, 6)', 'rgb(107, 107, 107)']);
  expect(result.hex).toBe('rgb(170, 51, 0)');
  expect(result.linkedStandard).toBe('rgb(29, 101, 156)');
  expect(result.linkedPositive).toBe('rgb(17, 124, 0)');
});

test('rich text icon accessibility, visibility, links and validation', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { createRichTextIcon } = AppianIcons;
    const html = props => { const { element } = createRichTextIcon(props); return element; };
    const throws = props => { try { createRichTextIcon(props); return false; } catch (error) { return error instanceof TypeError; } };
    const decorative = html({ icon: 'star' }).querySelector('.ai-icon');
    const image = html({ icon: 'star', altText: 'Favorite', caption: 'Starred lead' }).querySelector('.ai-icon');
    const safe = html({ icon: 'globe', link: { uri: 'https://example.com', openLinkIn: 'NEW_TAB' } }).querySelector('a');
    const relative = html({ icon: 'globe', link: '/leads/1', linkStyle: 'STANDALONE', caption: 'Open lead' }).querySelector('a');
    return {
      decorative: [decorative.getAttribute('aria-hidden'), decorative.getAttribute('role')],
      image: [image.getAttribute('role'), image.getAttribute('aria-label'), image.title],
      safe: [safe.getAttribute('href'), safe.target, safe.rel, safe.getAttribute('aria-label')],
      relative: [relative.getAttribute('href'), relative.dataset.linkStyle, relative.getAttribute('aria-label'), relative.hasAttribute('target')],
      hiddenNull: html({}).hidden && html({ icon: '' }).hidden,
      hiddenShowWhen: html({ icon: 'star', showWhen: false }).hidden,
      rejected: [
        { icon: 'not-an-icon' }, { icon: 'star', size: 'HUGE' }, { icon: 'star', color: 'BLUE' }, { icon: 'star', color: '#12' },
        { icon: 'star', linkStyle: 'BOLD' }, { icon: 'star', link: 'javascript:alert(1)' }, { icon: 'star', link: ' JAVASCRIPT:alert(1)' },
        { icon: 'star', link: 'data:text/html,hi' }, { icon: 'star', link: { uri: '/x', openLinkIn: 'POPUP' } }, { icon: 'star', unknown: 1 },
      ].map(throws),
    };
  });
  expect(result.decorative).toEqual(['true', null]);
  expect(result.image).toEqual(['img', 'Favorite', 'Starred lead']);
  expect(result.safe).toEqual(['https://example.com', '_blank', 'noopener noreferrer', 'globe']);
  expect(result.relative).toEqual(['/leads/1', 'STANDALONE', 'Open lead', false]);
  expect(result.hiddenNull).toBe(true);
  expect(result.hiddenShowWhen).toBe(true);
  expect(result.rejected).toEqual(Array(10).fill(true));
});

test('dynamic links are keyboard-operable buttons', async ({ page }) => {
  await page.locator('#property-linkType').selectOption('DYNAMIC_LINK');
  const button = page.locator('#icon-preview button.ai-icon-link');
  await expect(button).toHaveAttribute('aria-label', 'user');
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#link-feedback')).toHaveText('Dynamic link activated.');
  await page.locator('#code-type').selectOption('angular');
  await expect(page.locator('#generated-code')).toContainText('(linkClick)="onIconClick()"');
});

test('indicator and news event analogs render harvey balls, ratings, tones and colors', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { spec, createIndicatorIcon, createNewsEventIcon } = AppianIcons;
    const add = element => { document.body.append(element); return element; };
    const harvey = ['HARVEY_0', 'HARVEY_50', 'HARVEY_100'].map(icon => add(createIndicatorIcon({ icon })).style.getPropertyValue('--ai-harvey-fill'));
    const ratings = ['RATING_POOR', 'RATING_FAIR', 'RATING_GOOD', 'RATING_VERYGOOD', 'RATING_EXCELLENT']
      .map(icon => add(createIndicatorIcon({ icon })).querySelectorAll('.ai-on').length);
    const ok = add(createIndicatorIcon({ icon: 'STATUS_OK', altText: 'Complete' }));
    const disabled = add(createIndicatorIcon({ icon: 'MOVE_UP_DISABLED' }));
    const backgrounds = spec.newsEventColors.map(color => getComputedStyle(add(createNewsEventIcon({ icon: 'AIRPLANE', color }))).backgroundColor);
    const throws = fn => { try { fn(); return false; } catch (error) { return error instanceof TypeError; } };
    return {
      harvey, ratings, okSize: getComputedStyle(ok).width,
      ok: [ok.getAttribute('role'), ok.getAttribute('aria-label'), getComputedStyle(ok).color],
      disabled: [disabled.dataset.tone, disabled.getAttribute('aria-hidden')],
      distinctBackgrounds: new Set(backgrounds).size,
      rejected: [() => createIndicatorIcon({ icon: 'NOPE' }), () => createNewsEventIcon({ icon: 'NOPE' }), () => createNewsEventIcon({ icon: 'CAR', color: 'PINK' })].map(throws),
    };
  });
  expect(result.harvey).toEqual(['0%', '50%', '100%']);
  expect(result.ratings).toEqual([1, 2, 3, 4, 5]);
  expect(result.okSize).toBe('16px');
  expect(result.ok).toEqual(['img', 'Complete', 'rgb(35, 123, 71)']);
  expect(result.disabled).toEqual(['DISABLED', 'true']);
  expect(result.distinctBackgrounds).toBe(6);
  expect(result.rejected).toEqual([true, true, true]);
});

test('gallery search, filter and selection drive the playground', async ({ page }) => {
  await page.locator('#icon-search').fill('angle down');
  await expect(page.locator('#icon-count')).toHaveText(/^Showing \d+ of 1127$/);
  const visible = page.locator('#standard-grid .icon-tile:not([hidden])');
  const keys = await visible.evaluateAll(tiles => tiles.map(tile => tile.dataset.key));
  expect(keys.length).toBeGreaterThan(0);
  expect(keys.every(key => key.includes('angle-down'))).toBe(true);
  await page.locator('#icon-filter').selectOption('alias');
  await expect(visible).toHaveCount(0);
  await page.locator('#icon-filter').selectOption('direct');
  await visible.first().click();
  const key = await page.locator('#property-icon').inputValue();
  expect(key).toContain('angle-down');
  await expect(page.locator(`#icon-preview .ai-icon svg[data-icon="${key}"]`)).toHaveCount(1);
  await expect(page.locator('#generated-code')).toContainText(`icon: "${key}"`);

  await page.locator('#property-icon').fill('nope');
  await expect(page.locator('#control-error')).toContainText('Invalid icon: nope');
  await page.locator('#reset').click();
  await expect(page.locator('#control-error')).toHaveText('');
  await page.locator('#property-color').selectOption('CUSTOM');
  await expect(page.locator('#property-hex')).toBeVisible();
  await page.locator('#property-hex').fill('#12');
  await expect(page.locator('#control-error')).toContainText('Invalid color: #12');

  await page.locator('#news-color').selectOption('PURPLE');
  await expect(page.locator('#news-grid .ai-news[data-color="PURPLE"]')).toHaveCount(121);
});

test('icons catalog has no horizontal overflow at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
