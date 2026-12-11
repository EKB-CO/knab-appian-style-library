const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => { await page.goto('/'); });

test('catalog loads without runtime errors and exposes every property', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.locator('#control-fields .control')).toHaveCount(19);
  await expect(page.locator('#property-reference tr')).toHaveCount(19);
  await expect(page.locator('#preview .sl-heading')).toHaveText('Lead details');
  await expect(page.locator('#variant-atlas .variant-card')).toHaveCount(57);
  expect(errors).toEqual([]);
});

test('all finite values render, and custom colors include transparent dividers', async ({ page }) => {
  const results = await page.evaluate(() => {
    const { spec, createSectionLayout } = AppianStyleLibrary;
    const failures = [];
    for (const [key, definition] of Object.entries(spec.properties)) {
      for (const value of definition.values || []) {
        try { const s = createSectionLayout({ label: 'Options', divider: 'BELOW', contents: 'Body', [key]: value }); document.body.append(s.element); if (s.element.hidden) failures.push(key); s.element.remove(); }
        catch (error) { failures.push(`${key}: ${error.message}`); }
      }
    }
    for (const color of ['#abc', '#AABBCC', '#abcd', '#AABBCC80']) {
      const s = createSectionLayout({ divider: 'BELOW', dividerColor: color }); document.body.append(s.element);
      if (getComputedStyle(s.element.querySelector('.sl-divider')).borderTopColor === 'rgba(0, 0, 0, 0)') failures.push(color);
      s.element.remove();
    }
    return failures;
  });
  expect(results).toEqual([]);
});

test('spacing and divider tokens map to computed CSS', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { createSectionLayout, spec } = AppianStyleLibrary;
    return spec.properties.marginBelow.values.map(value => {
      const s = createSectionLayout({ marginAbove: value, marginBelow: value, divider: 'BELOW', dividerWeight: 'THICK' });
      document.body.append(s.element); const css = getComputedStyle(s.element);
      const result = [css.marginTop, css.marginBottom, getComputedStyle(s.element.querySelector('.sl-divider')).borderTopWidth]; s.element.remove(); return result;
    });
  });
  expect(result).toEqual([0, 4, 7, 14, 28, 56].map(value => [`${value}px`, `${value}px`, '5px']));
});

test('all automatic heading tags and font weights follow Appian defaults', async ({ page }) => {
  const result = await page.evaluate(() => {
    return SectionLayoutSpec.properties.labelSize.values.map(size => {
      const s = AppianStyleLibrary.createSectionLayout({ label: 'Heading', labelSize: size }); document.body.append(s.element);
      const h = s.element.querySelector('.sl-heading'); const result = [h.tagName, getComputedStyle(h).fontWeight]; s.element.remove(); return result;
    });
  });
  expect(result).toEqual([['H1', '600'], ['H1', '600'], ['H2', '600'], ['H2', '700'], ['H3', '600'], ['H4', '700']]);
});

test('collapse supports Enter and Space, keeps focus and hides descendants', async ({ page }) => {
  await page.locator('#property-isCollapsible').check();
  const button = page.locator('#preview .sl-toggle');
  await button.focus(); await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  await expect(page.locator('#preview .sl-body')).toBeHidden();
  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(button).toBeFocused();
});

test('initial collapse only applies when collapsing is available', async ({ page }) => {
  await page.locator('#property-isInitiallyCollapsed').check();
  await expect(page.locator('#preview .sl-body')).toBeVisible();
  await page.locator('#property-isCollapsible').check();
  await expect(page.locator('#preview .sl-body')).toBeHidden();
});

test('showWhen false does not evaluate lazy contents or validations', async ({ page }) => {
  expect(await page.evaluate(() => {
    let evaluated = 0;
    const s = AppianStyleLibrary.createSectionLayout({ showWhen: false, contents: () => { evaluated++; }, validations: () => { evaluated++; } });
    document.body.append(s.element);
    const first = [evaluated, s.element.hidden, s.element.childElementCount];
    s.update({ showWhen: true }); s.element.remove(); return [first, evaluated];
  })).toEqual([[0, true, 0], 2]);
});

test('validation groups defer evaluation, match exactly, and disable collapse', async ({ page }) => {
  expect(await page.evaluate(() => {
    let count = 0; const { createSectionLayout, validateGroup } = AppianStyleLibrary;
    const s = createSectionLayout({ label: 'Group', isCollapsible: true, isInitiallyCollapsed: true, validationGroup: 'saveLead', validations: () => { count++; return ['An error']; }, contents: 'Body' });
    document.body.append(s.element);
    const initial = [count, s.element.querySelector('.sl-body').hidden];
    validateGroup(s.element, 'other'); const unmatched = count;
    validateGroup(s.element, 'saveLead');
    const final = [count, s.validationMessages, s.element.querySelector('.sl-body').hidden, !!s.element.querySelector('.sl-toggle')];
    s.element.remove(); return { initial, unmatched, final };
  })).toEqual({ initial: [0, true], unmatched: 0, final: [1, ['An error'], false, false] });
});

test('nested errors propagate and re-enable parent collapse after clearing', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { createSectionLayout } = AppianStyleLibrary;
    const child = createSectionLayout({ label: 'Child', validations: ['Inner error'] });
    const parent = createSectionLayout({ label: 'Parent', isCollapsible: true, isInitiallyCollapsed: true, contents: child.element });
    document.body.append(parent.element);
    const before = [parent.validationMessages, !!parent.element.querySelector(':scope > .sl-heading .sl-toggle'), parent.element.querySelector(':scope > .sl-errors').textContent];
    child.update({ validations: [] });
    const after = [parent.validationMessages, !!parent.element.querySelector(':scope > .sl-heading .sl-toggle')];
    child.update({ validations: ['Back again'] });
    const again = parent.validationMessages;
    child.update({ showWhen: false }); const hidden = parent.validationMessages;
    parent.element.remove(); return { before, after, again, hidden };
  })).toEqual({ before: [['Inner error'], false, 'Inner error'], after: [[], true], again: ['Back again'], hidden: [] });
});

test('label heading, icon alternative text, description and empty label are accessible', async ({ page }) => {
  await page.locator('#property-labelHeadingTag').selectOption('H5');
  await page.locator('#property-accessibilityText').fill('Supplemental section information');
  await page.locator('#property-labelIcon').fill('user');
  await page.locator('#property-iconAltText').fill('Lead contact');
  await expect(page.locator('#preview h5')).toHaveText('Lead details');
  await expect(page.locator('#preview [role="img"]')).toHaveAccessibleName('Lead contact');
  await expect(page.locator('#preview .sl-section')).toHaveAccessibleDescription('Supplemental section information');
  await page.locator('#property-label').fill('');
  await expect(page.locator('#preview .sl-heading')).toBeHidden();
  await expect(page.locator('#preview .sl-section')).not.toHaveAttribute('aria-labelledby');
});

test('untrusted text is escaped and invalid enum/type/group values are rejected', async ({ page }) => {
  expect(await page.evaluate(() => {
    const { createSectionLayout } = AppianStyleLibrary;
    const s = createSectionLayout({ label: '<img src=x onerror=alert(1)>', contents: '<script>bad()</script>', validations: [{ message: '<b>Error</b>' }] });
    const result = [s.element.querySelectorAll('img,script,b').length, s.element.textContent.includes('<b>Error</b>')];
    const invalid = [{ divider: 'CENTER' }, { showWhen: 'false' }, { validationGroup: 'two words' }, { labelColor: 'red' }, { labelColor: '#11223344' }, { dividerColor: '#12345' }, { unknown: true }];
    return [...result, invalid.every(props => { try { createSectionLayout(props); return false; } catch { return true; } })];
  })).toEqual([0, true, true]);
});

test('source preset, custom controls, validation preview and reset work', async ({ page }) => {
  await page.locator('#source-preset').click();
  await expect(page.locator('#property-label')).toHaveValue('Details');
  await expect(page.locator('#property-labelColor')).toHaveValue('STANDARD');
  await expect(page.locator('#property-marginBelow')).toHaveValue('MORE');
  await page.locator('#property-labelColor').fill('#8056A3');
  await page.locator('#property-validationGroup').fill('lead');
  await page.locator('#property-validations').fill('Test validation');
  await expect(page.locator('#preview .sl-errors')).toBeHidden();
  await page.locator('#validate').click();
  await expect(page.locator('#preview .sl-errors')).toHaveText('Test validation');
  await page.locator('#code-type').selectOption('html');
  await expect(page.locator('#generated-code')).toContainText('sl-section');
  await page.locator('#reset').click();
  await expect(page.locator('#property-labelColor')).toHaveValue('ACCENT');
  await expect(page.locator('#property-marginBelow')).toHaveValue('STANDARD');
});

test('mobile and desktop layouts have no document overflow', async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test('capture desktop and mobile catalog previews', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.screenshot({ path: testInfo.outputPath('section-layout-desktop.png'), fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: testInfo.outputPath('section-layout-mobile.png'), fullPage: false });
});