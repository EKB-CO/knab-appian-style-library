(function () {
  'use strict';
  const { createSectionLayout, validateGroup, spec } = AppianStyleLibrary;
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const controls = {};
  let current;
  function sampleContents(kind) {
    if (kind === 'empty') return null;
    if (kind === 'text') return make('p', '', 'Any arrangement of components and layouts can appear in the section body.');
    if (kind === 'nested') {
      return createSectionLayout({ label: 'Contact information', labelSize: 'SMALL', labelColor: 'STANDARD', divider: 'BELOW', contents: make('p', 'sample-nested-note', 'A nested section inherits the same component contract.') }).element;
    }
    if (kind === 'nested-errors') {
      return createSectionLayout({ label: 'Contact information', labelSize: 'SMALL', isCollapsible: true, isInitiallyCollapsed: true, validations: ['Enter an email address.'], contents: 'The inner error also appears above the outer section.' }).element;
    }
    const card = make('div', 'sample-card');
    if (kind === 'activity') {
      const table = make('table', 'sample-table');
      const caption = make('caption', 'sl-sr-only', 'Illustrative lead activity; not Appian data');
      const head = make('thead'); const row = make('tr');
      ['Subject', 'Assigned to', 'Status'].forEach(text => { const th = make('th', '', text); th.scope = 'col'; row.append(th); });
      head.append(row); const body = make('tbody');
      [['Discovery call', 'Sales team', 'Completed'], ['Send proposal', 'Account owner', 'In progress']].forEach(data => { const tr = make('tr'); data.forEach(text => tr.append(make('td', '', text))); body.append(tr); });
      table.append(caption, head, body); card.append(table); return card;
    }
    const dl = make('dl');
    [['Last name', 'Morgan'], ['Score', '82'], ['First name', 'Alex'], ['Company', 'Example Company'], ['Email', 'alex@example.com'], ['Lead status', 'Qualified']].forEach(([label, value]) => {
      const pair = make('div'); const dd = make('dd');
      if (label === 'Lead status') dd.append(make('span', 'sample-badge', value)); else dd.textContent = value;
      pair.append(make('dt', '', label), dd); dl.append(pair);
    });
    card.append(dl); return card;
  }
  function field(key, definition) {
    const wrapper = make('label', `control${definition.type === 'Boolean' ? ' control-boolean' : ''}`);
    const label = make('span', 'control-label'); label.append(make('span', '', key), make('small', '', definition.type)); wrapper.append(label);
    let input;
    if (key === 'contents') {
      input = make('select');
      for (const [value, text] of [['details', 'Details · sample content'], ['activity', 'Activity · sample table'], ['text', 'Plain text'], ['nested', 'Nested section'], ['nested-errors', 'Nested section with validation'], ['empty', 'Empty']]) { const option = make('option', '', text); option.value = value; input.append(option); }
    } else if (definition.type === 'Boolean') { input = make('input'); input.type = 'checkbox'; input.checked = definition.default; }
    else if (definition.values && !definition.custom) {
      input = make('select');
      if (definition.default === null) { const option = make('option', '', 'Automatic (Appian default)'); option.value = ''; input.append(option); }
      definition.values.forEach(value => { const option = make('option', '', value); option.value = value; input.append(option); });
      input.value = definition.default || '';
    } else if (key === 'validations') { input = make('textarea'); input.rows = 2; input.placeholder = 'One validation message per line'; }
    else { input = make('input'); input.type = 'text'; input.value = definition.default || ''; }
    if (definition.custom) {
      const list = make('datalist'); list.id = `${key}-values`;
      definition.values.forEach(value => { const option = make('option'); option.value = value; list.append(option); });
      input.setAttribute('list', list.id); wrapper.append(list);
    }
    input.id = `property-${key}`; input.name = key; input.title = definition.description;
    if (key === 'labelIcon') input.placeholder = 'e.g. address-card, user, info-circle';
    if (key === 'validationGroup') input.placeholder = 'e.g. leadDetails';
    wrapper.append(input);
    if (['labelHeadingTag', 'labelFontWeight', 'labelColor', 'dividerColor', 'validations', 'showWhen', 'isInitiallyCollapsed', 'accessibilityText', 'labelIcon'].includes(key)) wrapper.append(make('span', 'control-help', definition.description));
    controls[key] = input; $('control-fields').append(wrapper);
  }
  Object.entries(spec.properties).forEach(([key, definition]) => field(key, definition));
  function getProps() {
    const result = {};
    Object.entries(controls).forEach(([key, input]) => {
      if (key === 'contents') result.contents = () => sampleContents(input.value);
      else if (key === 'validations') result.validations = input.value.split('\n').filter(Boolean);
      else if (input.type === 'checkbox') result[key] = input.checked;
      else result[key] = input.value || spec.properties[key].default;
    });
    return result;
  }
  function updateCode() {
    if (!current) return;
    const props = current.properties;
    const config = Object.fromEntries(Object.entries(props).filter(([key, value]) => key !== 'contents' && value !== spec.properties[key].default && !(Array.isArray(value) && !value.length)));
    config.contents = `[DOM content: ${controls.contents.value}]`;
    if ($('code-type').value === 'html') $('generated-code').textContent = current.element.outerHTML.replaceAll('><', '>\n<');
    else if ($('code-type').value === 'sail') {
      const entries = Object.entries(config).map(([key, value]) => `  ${key}: ${key === 'contents' ? '{ /* add Appian components here */ }' : typeof value === 'boolean' ? `${value}()` : Array.isArray(value) ? `{ ${value.map(v => JSON.stringify(v)).join(', ')} }` : JSON.stringify(value)}`);
      $('generated-code').textContent = `a!sectionLayout(\n${entries.join(',\n')}\n)`;
    } else $('generated-code').textContent = `const section = AppianStyleLibrary.createSectionLayout(${JSON.stringify(config, null, 2).replace(/"contents": "[^"\n]*"/, '"contents": () => yourContentNode')});\ndocument.querySelector("#mount").append(section.element);`;
  }
  function updateState() {
    if (!current) return;
    const button = current.element.querySelector(':scope > .sl-heading .sl-toggle');
    $('preview-state').textContent = current.element.hidden ? 'Hidden · contents and validations not evaluated' : current.validationMessages.length ? `Expanded · ${current.validationMessages.length} validation message(s); collapse disabled` : button?.getAttribute('aria-expanded') === 'false' ? 'Collapsed' : 'Expanded';
    updateCode();
  }
  function render() {
    try {
      const next = createSectionLayout(getProps());
      current = next; $('preview').replaceChildren(current.element); $('control-error').textContent = '';
      $('validation-feedback').textContent = 'Grouped validations run only after a matching validation action.';
      updateState();
    } catch (error) { $('control-error').textContent = error.message; }
  }
  $('controls').addEventListener('submit', event => event.preventDefault());
  $('controls').addEventListener('input', render);
  $('preview').addEventListener('sl:toggle', updateState);
  $('code-type').addEventListener('change', updateCode);
  $('canvas').addEventListener('change', () => $('preview-canvas').classList.toggle('narrow', $('canvas').value === 'narrow'));
  $('reset').addEventListener('click', () => { $('controls').reset(); Object.entries(controls).forEach(([key, input]) => { if (input.type === 'checkbox') input.checked = spec.properties[key].default; else input.value = key === 'contents' ? 'details' : key === 'validations' ? '' : spec.properties[key].default ?? ''; }); render(); });
  $('validate').addEventListener('click', () => {
    if (!current || $('control-error').textContent) return;
    const group = controls.validationGroup.value;
    const errors = validateGroup(current.element, group);
    $('validation-feedback').textContent = `Validation action ${group ? `“${group}”` : '(ungrouped)'}: ${errors.length} error(s).`;
    updateState();
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('generated-code').textContent); $('copy').textContent = 'Copied'; }
    catch { $('copy').textContent = 'Select text to copy'; }
  });
  $('source-preset').addEventListener('click', () => { $('reset').click(); controls.label.value = 'Details'; controls.labelColor.value = 'STANDARD'; controls.marginBelow.value = 'MORE'; render(); $('playground').scrollIntoView(); });
  function addAtlas(key, values, config = {}) {
    const group = make('div', 'atlas-group'); group.append(make('h3', '', key)); const grid = make('div', 'atlas-grid');
    values.forEach(value => {
      const card = make('div', 'variant-card'); card.append(make('div', 'variant-caption', value === null ? 'AUTOMATIC (default)' : String(value)));
      const props = { label: 'Section heading', contents: make('p', '', 'Related content lives here.'), marginBelow: 'NONE', ...config, [key]: value };
      if (key.startsWith('margin')) { const wrap = make('div', 'margin-example'); wrap.append(createSectionLayout({ ...props, contents: null }).element); card.append(wrap); }
      else card.append(createSectionLayout(props).element);
      grid.append(card);
    }); group.append(grid); $('variant-atlas').append(group);
  }
  addAtlas('labelSize', spec.properties.labelSize.values);
  addAtlas('labelColor', [...spec.properties.labelColor.values, '#8056A3']);
  addAtlas('labelFontWeight', [null, ...spec.properties.labelFontWeight.values]);
  addAtlas('divider', spec.properties.divider.values);
  addAtlas('dividerWeight', spec.properties.dividerWeight.values, { divider: 'BELOW' });
  addAtlas('dividerColor', [...spec.properties.dividerColor.values, '#13665380'], { divider: 'BELOW' });
  addAtlas('marginAbove', spec.properties.marginAbove.values);
  addAtlas('marginBelow', spec.properties.marginBelow.values);
  addAtlas('labelHeadingTag', spec.properties.labelHeadingTag.values);
  addAtlas('isCollapsible', [false, true]);
  addAtlas('isInitiallyCollapsed', [false, true], { isCollapsible: true });
  addAtlas('showWhen', [true, false]);
  addAtlas('labelIcon', ['user', 'address-card', 'info-circle', 'briefcase', 'check-circle', 'star']);
  Object.entries(spec.properties).forEach(([key, definition]) => {
    const row = make('tr'); const name = make('td'); name.append(make('code', '', key), make('small', '', definition.type));
    const defaultText = definition.default === null ? 'Automatic / omitted' : Array.isArray(definition.default) ? '[]' : definition.default === '' ? 'Empty' : String(definition.default);
    const options = make('td'); options.append(make('span', '', [...(definition.values || []), ...(definition.custom ? [definition.custom === 'hex-alpha' ? 'Custom hex (alpha supported)' : 'Custom hex'] : [])].join(' · ') || 'Open value')); options.append(make('p', '', definition.description));
    row.append(name, make('td', '', defaultText), options); $('property-reference').append(row);
  });
  controls.label.value = 'Lead details'; render();
})();