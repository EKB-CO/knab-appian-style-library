const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/rich-text.html');
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
});

/** Renders a field into a fresh host in the page and returns it. */
async function mount(page, props, adapters) {
  await page.evaluate(([p, a]) => {
    document.getElementById('test-host')?.remove();
    const host = document.createElement('div');
    host.id = 'test-host';
    host.style.width = '600px';
    document.body.prepend(host);
    const parse = value => (Array.isArray(value) ? value.map(parse) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, parse(v)])) : value);
    host.append(AppianRichText.createRichTextDisplayField(parse(p), a === 'avatar' ? { imageResolver: () => 'catalog-assets/avatar.svg' } : {}).element);
  }, [props, adapters]);
  return page.locator('#test-host > .rt-field');
}

test('catalog loads without runtime errors and renders every preset', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.locator('#property-reference tr')).toHaveCount(28);
  await expect(page.locator('#preview .rt-value')).toHaveText('Lead qualified was updated today.');
  await expect(page.locator('#generated-code')).toContainText('a!richTextDisplayField(');
  await expect(page.locator('#variant-atlas .variant-card')).toHaveCount(4 + 4 + 7 + 7 + 7 + 2 + 2 + 3 + 2 + 6 + 6 + 2);
  const presets = await page.locator('#property-value option').evaluateAll(options => options.map(o => o.value));
  for (const preset of presets) {
    await page.selectOption('#property-value', preset);
    await expect(page.locator('#control-error')).toHaveText('');
    for (const type of ['sail', 'angular', 'config', 'html']) {
      await page.selectOption('#code-type', type);
      await expect(page.locator('#generated-code')).not.toBeEmpty();
    }
  }
  await expect(page.locator('#variant-atlas img.rt-image')).toHaveCount(2);
  expect(await page.locator('#variant-atlas img.rt-image').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  expect(errors).toEqual([]);
});

test('item sizes, colors, weights and decorations map to computed CSS', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { spec, createRichTextDisplayField, richTextItem } = AppianRichText;
    const host = document.createElement('div');
    document.body.append(host);
    const css = item => {
      const field = createRichTextDisplayField({ value: richTextItem({ text: 'x', ...item }) }).element;
      host.append(field);
      const style = getComputedStyle(field.querySelector('.rt-item'));
      return { size: style.fontSize, color: style.color, weight: style.fontWeight, italic: style.fontStyle, line: style.textDecorationLine };
    };
    const nested = createRichTextDisplayField({ value: richTextItem({ text: ['a', richTextItem({ text: 'b', style: 'EMPHASIS' })], size: 'LARGE', color: 'NEGATIVE' }) }).element;
    host.append(nested);
    const inner = getComputedStyle(nested.querySelector('.rt-item .rt-item'));
    return {
      sizes: spec.richTextItem.size.values.map(size => css({ size }).size),
      colors: spec.richTextItem.color.values.map(color => css({ color }).color),
      hex: css({ color: '#AA3300' }).color,
      weights: ['LIGHT', 'PLAIN', 'SEMI_BOLD', 'STRONG'].map(style => css({ style }).weight),
      heaviest: css({ style: ['STRONG', 'LIGHT'] }).weight,
      secondary: css({ color: 'SECONDARY' }).weight,
      secondaryStrong: css({ color: 'SECONDARY', style: 'STRONG' }).weight,
      italic: css({ style: 'EMPHASIS' }).italic,
      underline: css({ style: 'UNDERLINE' }).line,
      strike: css({ style: 'STRIKETHROUGH' }).line,
      both: css({ style: ['STRIKETHROUGH', 'UNDERLINE'] }).line,
      inherited: [inner.fontSize, inner.color, inner.fontStyle]
    };
  });
  expect(result.sizes).toEqual(['12px', '14px', '17px', '24px', '32px', '52px', '72px']);
  expect(result.colors).toEqual(['rgb(34, 34, 34)', 'rgb(29, 101, 156)', 'rgb(17, 124, 0)', 'rgb(178, 0, 44)', 'rgb(217, 119, 6)', 'rgb(107, 107, 107)']);
  expect(result.hex).toBe('rgb(170, 51, 0)');
  expect(result.weights).toEqual(['300', '400', '600', '700']);
  expect([result.heaviest, result.secondary, result.secondaryStrong]).toEqual(['700', '300', '700']);
  expect(result.italic).toBe('italic');
  expect([result.underline, result.strike, result.both]).toEqual(['underline', 'line-through', 'underline line-through']);
  expect(result.inherited).toEqual(['32px', 'rgb(178, 0, 44)', 'italic']);
});

test('char(10) starts paragraphs, lists use Appian numbering and align skips lists', async ({ page }) => {
  const li = (text, nestedList) => ({ type: 'richTextListItem', text, nestedList });
  const numbered = items => ({ type: 'richTextNumberedList', items });
  const bulleted = items => ({ type: 'richTextBulletedList', items });
  const level4 = li('b4', bulleted('b5'));
  const level2 = li('a', numbered(li('i', bulleted(level4))));
  const field = await mount(page, {
    align: 'CENTER',
    value: ['First\n\nThird', numbered(['one', li('two', numbered(level2)), null])]
  });
  const paragraphs = field.locator('.rt-value > .rt-paragraph');
  await expect(paragraphs).toHaveText(['First', '', 'Third']);
  expect(await paragraphs.nth(1).evaluate(p => p.getBoundingClientRect().height)).toBeGreaterThan(10);
  expect(await paragraphs.first().evaluate(p => getComputedStyle(p).textAlign)).toBe('center');
  const lists = field.locator('.rt-list');
  expect(await lists.evaluateAll(all => all.map(list => [list.tagName, getComputedStyle(list).listStyleType]))).toEqual([
    ['OL', 'decimal'], ['OL', 'lower-alpha'], ['OL', 'lower-roman'], ['UL', 'disc'], ['UL', 'circle']
  ]);
  expect(await lists.first().evaluate(list => getComputedStyle(list.querySelector('li')).textAlign)).not.toBe('center');
  await expect(lists.first().locator(':scope > li')).toHaveCount(3);
});

test('label positions, help tooltip and accessible names', async ({ page }) => {
  const field = await mount(page, { label: 'Email', labelPosition: 'ADJACENT', instructions: 'Work email', accessibilityText: 'Contact', helpTooltip: 'h'.repeat(600), value: 'alex@example.com' });
  const group = page.getByRole('group', { name: 'Email' });
  await expect(group).toHaveAccessibleDescription('Work email Contact');
  const label = await field.locator('.rt-label').boundingBox();
  const value = await field.locator('.rt-value').boundingBox();
  expect(label.x + label.width).toBeLessThanOrEqual(value.x);
  expect(Math.abs(label.y - value.y)).toBeLessThan(4);

  const tip = field.locator('.rt-help-tip');
  const helpGlyph = field.locator('.rt-help-button > svg[data-icon="question-circle"]');
  await expect(helpGlyph).toHaveAttribute('aria-hidden', 'true');
  expect(await helpGlyph.evaluate(svg => [getComputedStyle(svg).width, getComputedStyle(svg).fill])).toEqual(['14px', 'rgb(29, 101, 156)']);
  await expect(tip).toBeHidden();
  expect((await tip.textContent()).length).toBe(500);
  await field.locator('.rt-help-button').focus();
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await field.locator('.rt-help-button').hover();
  await page.mouse.move(0, 0);
  await field.locator('.rt-help-button').hover();
  await expect(tip).toBeVisible();
  await expect(field.locator('.rt-help-button')).toHaveAccessibleDescription('h'.repeat(500));

  const justified = await mount(page, { label: 'Email', labelPosition: 'JUSTIFIED', value: 'x' });
  const box = await justified.locator('.rt-label').boundingBox();
  const text = await justified.locator('.rt-label-text').boundingBox();
  expect(box.x + box.width - (text.x + text.width)).toBeLessThan(2);
  const collapsed = await mount(page, { label: 'Email', labelPosition: 'COLLAPSED', helpTooltip: 'Help', value: 'x' });
  await expect(page.getByRole('group', { name: 'Email' })).toBeVisible();
  expect(await collapsed.locator('.rt-label').evaluate(node => node.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
  await expect(collapsed.locator('.rt-help')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  const stacked = await mount(page, { label: 'Email', labelPosition: 'ADJACENT', value: 'x' });
  await page.evaluate(() => { document.getElementById('test-host').style.width = 'auto'; });
  const l = await stacked.locator('.rt-label').boundingBox();
  const v = await stacked.locator('.rt-value').boundingBox();
  expect(v.y).toBeGreaterThanOrEqual(l.y + l.height - 1);
});

test('links: safe links, new tab, dynamic links, icons and unsafe URLs', async ({ page }) => {
  const field = await mount(page, {
    value: [
      { type: 'richTextItem', text: 'site', link: { uri: 'https://example.com', openLinkIn: 'NEW_TAB' }, linkStyle: 'STANDALONE' },
      ' ', { type: 'richTextItem', text: 'mail', link: 'mailto:a@example.com' },
      ' ', { type: 'richTextItem', text: 'edit', link: { dynamic: 'edit' } },
      ' ', { type: 'richTextIcon', icon: 'PENCIL', altText: 'Edit', link: { dynamic: 'icon' } }
    ]
  });
  const site = field.getByRole('link', { name: 'site' });
  await expect(site).toHaveAttribute('target', '_blank');
  await expect(site).toHaveAttribute('rel', 'noopener noreferrer');
  expect(await site.evaluate(a => getComputedStyle(a).textDecorationLine)).toBe('none');
  expect(await field.getByRole('link', { name: 'mail' }).evaluate(a => getComputedStyle(a).textDecorationLine)).toBe('underline');
  await page.evaluate(() => { window.keys = []; document.getElementById('test-host').addEventListener('rt:link', e => window.keys.push(e.detail.key)); });
  await field.getByRole('button', { name: 'edit', exact: true }).focus();
  await page.keyboard.press('Enter');
  await field.getByRole('button', { name: 'Edit', exact: true }).click();
  expect(await page.evaluate(() => window.keys)).toEqual(['edit', 'icon']);
  await expect(field.locator('.ai-icon svg[data-icon="pencil"]')).toHaveCount(1);

  const rejected = await page.evaluate(() => ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,x', 'vbscript:x'].map(link => {
    try { AppianRichText.createRichTextDisplayField({ value: AppianRichText.richTextItem({ text: 'x', link }) }); return 'accepted'; }
    catch (error) { return error.name; }
  }));
  expect(rejected).toEqual(['TypeError', 'TypeError', 'TypeError', 'TypeError']);
});

test('images, preventWrapping, showWhen laziness, validation and escaping', async ({ page }) => {
  const images = await mount(page, {
    value: [
      { type: 'richTextImage', image: { type: 'documentImage', document: { type: 'iconIndicator', icon: 'status_ok' }, altText: 'OK' } },
      { type: 'richTextImage', image: { type: 'userImage', user: 'alex', altText: 'Alex', caption: 'Alex' } }
    ]
  }, 'avatar');
  await expect(images.getByRole('img', { name: 'OK' })).toBeVisible();
  await expect(images.getByRole('img', { name: 'Alex' })).toHaveAttribute('title', 'Alex');
  const sizes = await images.locator('.rt-image').evaluateAll(all => all.map(node => Math.round(node.getBoundingClientRect().height)));
  sizes.forEach(height => expect(height).toBeLessThanOrEqual(22));

  const long = 'word '.repeat(80);
  const nowrap = await mount(page, { preventWrapping: true, value: long });
  const line = nowrap.locator('.rt-line');
  expect(await line.evaluate(node => [getComputedStyle(node).whiteSpace, node.scrollWidth > node.clientWidth])).toEqual(['nowrap', true]);
  await line.hover();
  await expect(line).toHaveAttribute('title', long.trim());

  const lazy = await page.evaluate(() => {
    let calls = 0;
    const field = AppianRichText.createRichTextDisplayField({ showWhen: false, value: () => { calls++; return 'x'; } });
    const hidden = [field.element.hidden, field.element.childElementCount, calls];
    field.update({ showWhen: true });
    return [...hidden, calls, field.element.textContent];
  });
  expect(lazy).toEqual([true, 0, 0, 1, 'x']);

  const errors = await page.evaluate(() => {
    const { createRichTextDisplayField: create, richTextItem, richTextBulletedList, richTextListItem, richTextIcon } = AppianRichText;
    const cases = [
      { labelPosition: 'LEFT' }, { marginBelow: 'HUGE' }, { align: 'JUSTIFY' }, { showWhen: 'yes' }, { bogus: 1 },
      { value: richTextItem({ text: 'x', size: 'HUGE' }) }, { value: richTextItem({ text: 'x', color: '#12' }) },
      { value: richTextItem({ text: richTextBulletedList({ items: 'x' }) }) }, { value: richTextListItem({ text: 'x' }) },
      { value: richTextBulletedList({ items: [richTextIcon({ icon: 'user' })] }) }, { value: { html: '<b>x</b>' } },
      { value: { type: 'richTextImage', image: { type: 'userImage', user: 'x' } } }
    ];
    return cases.map(props => { try { create(props); return 'accepted'; } catch (error) { return error.name; } });
  });
  expect(errors).toEqual(Array(12).fill('TypeError'));

  const field = await mount(page, { label: '<img src=x onerror=alert(1)>', value: ['<script>window.pwned = 1</script>', { type: 'richTextItem', text: '<b>x</b>' }] });
  await expect(field.locator('img, script, b')).toHaveCount(0);
  await expect(field.locator('.rt-value')).toHaveText('<script>window.pwned = 1</script><b>x</b>');
});

test('playground editor, links, code output, reset and source preset', async ({ page }) => {
  await page.fill('#item-text', 'on hold');
  await page.check('input[name="item-style"][value="STRONG"]');
  await page.selectOption('#item-color', 'CUSTOM');
  await page.fill('#item-hex', '#8056a3');
  await page.selectOption('#item-linkType', 'DYNAMIC_LINK');
  const item = page.locator('#preview .rt-item');
  await expect(item).toHaveText('on hold');
  expect(await item.evaluate(node => [getComputedStyle(node).fontWeight, getComputedStyle(node).color])).toEqual(['700', 'rgb(128, 86, 163)']);
  await page.locator('#preview button.rt-link').click();
  await expect(page.locator('#link-feedback')).toContainText('itemClicked');
  await expect(page.locator('#generated-code')).toContainText('style: "STRONG"');
  await expect(page.locator('#generated-code')).toContainText('link: a!dynamicLink(value: "itemClicked"');
  await page.selectOption('#code-type', 'angular');
  await expect(page.locator('#generated-code')).toContainText('(linkClick)="onLinkClick($event.key)"');

  await page.fill('#item-hex', '#zz');
  await expect(page.locator('#control-error')).toContainText('Invalid color');
  await expect(item).toHaveText('on hold');

  await page.selectOption('#property-value', 'links');
  await expect(page.locator('#item-editor')).toBeHidden();
  await page.locator('#preview a.rt-link').first().click();
  await expect(page).toHaveURL(/rich-text\.html/);
  await expect(page.locator('#link-feedback')).toContainText('https://example.com (new tab)');

  await page.selectOption('#code-type', 'sail');
  await page.fill('#property-label', 'Notes');
  await page.selectOption('#property-value', 'formatting');
  await expect(page.locator('#generated-code')).toContainText('label: "Notes"');
  await expect(page.locator('#generated-code')).toContainText('char(10)');

  await page.click('#reset');
  await expect(page.locator('#property-label')).toHaveValue('');
  await expect(page.locator('#preview .rt-value')).toHaveText('Lead qualified was updated today.');
  await expect(page.locator('#generated-code')).toHaveText(/^a!richTextDisplayField\(\n  value: \{ "Lead ", a!richTextItem\(text: "qualified"\), " was updated today\." \}\n\)$/);

  await page.click('#source-preset');
  await expect(page.locator('#preview .rt-label-text')).toHaveText('Last Name');
  await expect(page.locator('#preview .rt-value')).toHaveText('–');
});

test('catalog has no horizontal overflow and captures screenshots', async ({ page }, testInfo) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const preset of ['long', 'lists']) {
      await page.selectOption('#property-value', preset);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${width} ${preset}`).toBe(true);
    }
  }
  await page.selectOption('#property-value', 'formatting');
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.screenshot({ path: testInfo.outputPath('rich-text-desktop.png') });
  await page.locator('#variants').scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('rich-text-atlas.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#playground').scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('rich-text-mobile.png') });
});
