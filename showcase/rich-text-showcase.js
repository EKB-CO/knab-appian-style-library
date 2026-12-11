(function () {
  'use strict';
  const {
    spec, createRichTextDisplayField, richTextItem, richTextIcon, richTextImage, richTextBulletedList,
    richTextNumberedList, richTextListItem, webImage, documentImage, userImage, iconIndicator
  } = AppianRichText;
  const F = spec.properties;
  const I = spec.richTextItem;
  const $ = id => document.getElementById(id);
  const AVATAR = 'catalog-assets/avatar.svg';
  const adapters = { imageResolver: () => AVATAR };
  const BUILDERS = ['richTextItem', 'richTextIcon', 'richTextImage', 'richTextBulletedList', 'richTextNumberedList', 'richTextListItem', 'webImage', 'documentImage', 'userImage', 'iconIndicator'];
  const ITEM_DEFAULTS = {
    text: 'qualified', style: [], size: I.size.default, color: I.color.default, hex: '#8056a3',
    linkType: 'NONE', uri: 'https://example.com', openLinkIn: 'SAME_TAB', linkStyle: I.linkStyle.default, showWhen: true
  };
  let item = { ...ITEM_DEFAULTS, style: [] };
  let current = null;

  function itemProps() {
    const p = { text: item.text };
    if (item.style.length) p.style = item.style.length === 1 ? item.style[0] : [...item.style];
    if (item.size !== I.size.default) p.size = item.size;
    const color = item.color === 'CUSTOM' ? item.hex.trim() : item.color;
    if (color !== I.color.default) p.color = color;
    if (item.linkType === 'SAFE_LINK') p.link = item.openLinkIn === 'NEW_TAB' ? { uri: item.uri, openLinkIn: 'NEW_TAB' } : item.uri;
    if (item.linkType === 'DYNAMIC_LINK') p.link = { dynamic: 'itemClicked' };
    if (item.linkType !== 'NONE' && item.linkStyle !== I.linkStyle.default) p.linkStyle = item.linkStyle;
    if (!item.showWhen) p.showWhen = false;
    return p;
  }

  const LONG = 'Qualified lead from the spring campaign. Follow up with pricing details, the implementation timeline and references from similar companies in the region.';
  const PRESETS = {
    item: { label: 'Sentence with one rich text item', value: () => ['Lead ', richTextItem(itemProps()), ' was updated today.'] },
    source: { label: 'ESC_CSALeadSummary · empty value', value: () => '–' },
    formatting: {
      label: 'Paragraphs, sizes, styles, colors',
      value: () => [
        richTextItem({ text: 'Lead summary', size: 'MEDIUM_PLUS', style: 'SEMI_BOLD' }), '\n',
        'Score ', richTextItem({ text: '82', style: 'STRONG', color: 'POSITIVE' }), ' · previous ', richTextItem({ text: '64', style: 'STRIKETHROUGH', color: 'SECONDARY' }), '\n',
        richTextItem({ text: ['Nested items ', richTextItem({ text: 'combine', style: 'EMPHASIS' }), ' their styles'], style: 'UNDERLINE', color: 'ACCENT' }), '\n',
        richTextItem({ text: 'Updated 2 days ago', size: 'SMALL', color: 'SECONDARY' })
      ]
    },
    icons: {
      label: 'Rich text icons',
      value: () => [
        richTextIcon({ icon: 'user', color: 'ACCENT' }), ' Alex Morgan', '\n',
        richTextIcon({ icon: 'envelope', color: 'SECONDARY' }), ' ', richTextItem({ text: 'alex@example.com', link: 'mailto:alex@example.com' }), '\n',
        richTextItem({ text: [richTextIcon({ icon: 'check-circle', color: 'POSITIVE' }), ' Qualified'], color: 'POSITIVE', style: 'SEMI_BOLD' })
      ]
    },
    lists: {
      label: 'Numbered and bulleted lists',
      value: () => [
        richTextItem({ text: 'Next steps', style: 'STRONG' }),
        richTextNumberedList({
          items: [
            'Call the lead',
            richTextListItem({
              text: ['Send a ', richTextItem({ text: 'proposal', style: 'EMPHASIS' })],
              nestedList: richTextBulletedList({ items: ['Pricing', richTextListItem({ text: 'Timeline', nestedList: richTextBulletedList({ items: 'Q3 start' }) })] })
            }),
            'Schedule a follow-up'
          ]
        }),
        richTextItem({ text: 'align does not apply to lists.', size: 'SMALL', color: 'SECONDARY' })
      ]
    },
    links: {
      label: 'Safe links and dynamic links',
      value: () => [
        'Open the ', richTextItem({ text: 'lead record', link: { dynamic: 'openRecord' } }), ', the ',
        richTextItem({ text: 'company website', link: { uri: 'https://example.com', openLinkIn: 'NEW_TAB' } }), ' or call ',
        richTextItem({ text: '+1 555 0100', link: 'tel:+15550100' }), '.\n',
        richTextItem({ text: 'View all activity', link: { dynamic: 'viewActivity' }, linkStyle: 'STANDALONE', style: 'SEMI_BOLD' }), ' ',
        richTextIcon({ icon: 'pencil', altText: 'Edit lead', caption: 'Edit lead', link: { dynamic: 'editLead' } })
      ]
    },
    images: {
      label: 'Rich text images',
      value: () => [
        richTextImage({ image: documentImage({ document: iconIndicator('STATUS_OK'), altText: 'OK' }) }), ' Verified by ',
        richTextImage({ image: userImage({ user: 'alex.morgan', altText: 'Alex Morgan', caption: 'Alex Morgan' }) }), ' Alex Morgan', '\n',
        richTextImage({ image: webImage({ source: AVATAR, altText: 'Team avatar', caption: 'a!webImage' }) }), ' Team inbox'
      ]
    },
    long: { label: 'Long text (try preventWrapping)', value: () => [LONG, richTextBulletedList({ items: [LONG, 'Short item'] })] },
    empty: { label: 'Null', value: () => null }
  };

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === 'text') node.textContent = value; else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children);
    return node;
  }

  const options = (values, labels = {}) => values.map(v => el('option', { value: v, text: labels[v] || v }));
  const controlLabel = (name, type) => el('span', { class: 'control-label' }, el('span', { text: name }), type ? el('small', { text: type }) : '');

  // ---------- Controls ----------

  function buildFieldControls() {
    for (const [key, d] of Object.entries(F)) {
      const id = `property-${key}`;
      let input;
      if (key === 'value') input = el('select', { id }, ...Object.entries(PRESETS).map(([v, p]) => el('option', { value: v, text: p.label })));
      else if (d.type === 'Boolean') input = el('input', { id, type: 'checkbox' });
      else if (d.values) input = el('select', { id }, ...(d.default === null ? [el('option', { value: '', text: 'null (default)' })] : []), ...options(d.values));
      else input = el('input', { id, type: 'text', autocomplete: 'off' });
      input.name = key;
      input.title = d.description;
      const label = el('label', { class: d.type === 'Boolean' ? 'control control-boolean' : 'control', for: id }, controlLabel(key, key === 'value' ? 'Preset' : d.type), input);
      if (['value', 'labelPosition', 'helpTooltip', 'preventWrapping', 'showWhen', 'align'].includes(key)) label.append(el('small', { class: 'control-help', text: d.description }));
      $('control-fields').append(label);
      if (key === 'value') $('control-fields').append(buildItemEditor());
    }
  }

  const ITEM_CONTROLS = [
    { key: 'text', type: 'text', help: 'Use \\n for a new paragraph.' },
    { key: 'style', type: 'styles' },
    { key: 'size', type: 'select', values: I.size.values },
    { key: 'color', type: 'select', values: [...I.color.values, 'CUSTOM'], labels: { CUSTOM: 'Custom hex…' } },
    { key: 'hex', type: 'text', label: 'color hex', help: '#RGB or #RRGGBB', showIf: () => item.color === 'CUSTOM' },
    { key: 'linkType', type: 'select', label: 'link', values: ['NONE', 'SAFE_LINK', 'DYNAMIC_LINK'], labels: { NONE: 'None', SAFE_LINK: 'a!safeLink', DYNAMIC_LINK: 'a!dynamicLink' } },
    { key: 'uri', type: 'text', label: 'link uri', help: 'http(s), mailto, tel or relative.', showIf: () => item.linkType === 'SAFE_LINK' },
    { key: 'openLinkIn', type: 'select', label: 'link openLinkIn', values: spec.openLinkIn, showIf: () => item.linkType === 'SAFE_LINK' },
    { key: 'linkStyle', type: 'select', values: I.linkStyle.values, showIf: () => item.linkType !== 'NONE' },
    { key: 'showWhen', type: 'checkbox' }
  ];

  function buildItemEditor() {
    const group = el('fieldset', { id: 'item-editor', class: 'control-group' }, el('legend', { text: 'a!richTextItem' }));
    for (const c of ITEM_CONTROLS) {
      const id = `item-${c.key}`;
      if (c.type === 'styles') {
        const boxes = I.style.values.map(v => el('label', {}, el('input', { type: 'checkbox', name: 'item-style', value: v }), ` ${v}`));
        group.append(el('div', { class: 'control', id, role: 'group', 'aria-label': 'style', 'data-key': c.key }, controlLabel('style', 'List of Text'), el('div', { class: 'style-options' }, ...boxes), el('small', { class: 'control-help', text: 'The heaviest weight wins.' })));
        continue;
      }
      const input = c.type === 'select' ? el('select', { id }, ...options(c.values, c.labels))
        : c.type === 'checkbox' ? el('input', { id, type: 'checkbox' })
          : el('input', { id, type: 'text', autocomplete: 'off', spellcheck: 'false' });
      const label = el('label', { class: c.type === 'checkbox' ? 'control control-boolean' : 'control', for: id, 'data-key': c.key }, controlLabel(c.label || c.key), input);
      if (c.help) label.append(el('small', { class: 'control-help', text: c.help }));
      group.append(label);
    }
    return group;
  }

  function readControls() {
    for (const c of ITEM_CONTROLS) {
      if (c.type === 'styles') item.style = [...document.querySelectorAll('input[name="item-style"]:checked')].map(box => box.value);
      else if (c.type === 'checkbox') item[c.key] = $(`item-${c.key}`).checked;
      else item[c.key] = c.key === 'text' ? $('item-text').value.replaceAll('\\n', '\n') : $(`item-${c.key}`).value;
    }
  }

  function syncControls(fields) {
    for (const [key, value] of Object.entries(fields)) {
      const input = $(`property-${key}`);
      if (input.type === 'checkbox') input.checked = value; else input.value = value ?? '';
    }
    for (const c of ITEM_CONTROLS) {
      if (c.type === 'styles') { document.querySelectorAll('input[name="item-style"]').forEach(box => { box.checked = item.style.includes(box.value); }); continue; }
      const input = $(`item-${c.key}`);
      if (c.type === 'checkbox') input.checked = item[c.key]; else input.value = c.key === 'text' ? item.text.replaceAll('\n', '\\n') : item[c.key];
    }
    updateVisibility();
  }

  function updateVisibility() {
    $('item-editor').hidden = $('property-value').value !== 'item';
    for (const c of ITEM_CONTROLS) if (c.showIf) document.querySelector(`#item-editor [data-key="${c.key}"]`).hidden = !c.showIf();
  }

  function fieldProps() {
    const props = {};
    for (const [key, d] of Object.entries(F)) {
      if (key === 'value') continue;
      const input = $(`property-${key}`);
      const value = input.type === 'checkbox' ? input.checked : input.value === '' && d.default === null ? null : input.value;
      if (value !== d.default) props[key] = value;
    }
    const value = PRESETS[$('property-value').value].value();
    if (value !== null) props.value = value;
    return props;
  }

  function render() {
    readControls();
    updateVisibility();
    const props = fieldProps();
    try {
      const created = createRichTextDisplayField(props, adapters);
      current = { props, element: created.element };
      $('preview').replaceChildren(created.element);
      $('control-error').textContent = '';
      $('link-feedback').textContent = '';
    } catch (error) {
      $('control-error').textContent = `${error.message}. The preview shows the last valid value.`;
      return;
    }
    renderCode();
  }

  // ---------- Generated code ----------

  const sailString = value => `"${String(value).replaceAll('"', '""')}"`;
  const htmlAttr = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

  function code(value, mode, pad = '', key = '') {
    const next = `${pad}  `;
    if (value == null) return 'null';
    if (typeof value === 'boolean' || typeof value === 'number') return String(value);
    if (typeof value === 'string') {
      if (mode === 'js') return JSON.stringify(value);
      if (key === 'link') return `a!safeLink(uri: ${sailString(value)})`;
      return value.split(/\r?\n/)
        .flatMap((part, index) => [index ? 'char(10)' : null, part ? sailString(part) : null])
        .filter(Boolean)
        .join(' & ') || '""';
    }
    const block = (open, close, parts) => (parts.every(p => !p.includes('\n')) && parts.join(', ').length <= 70
      ? `${open}${parts.join(', ')}${close}` : `${open.trimEnd()}\n${parts.map(p => next + p).join(',\n')}\n${pad}${close.trimStart()}`);
    if (Array.isArray(value)) {
      const parts = value.map(v => code(v, mode, next, key));
      return mode === 'sail' ? block('{ ', ' }', parts) : block('[', ']', parts);
    }
    if (key === 'link' && mode === 'sail') {
      if ('dynamic' in value) return `a!dynamicLink(value: ${sailString(value.dynamic)}, saveInto: { /* your save */ })`;
      return `a!safeLink(uri: ${sailString(value.uri)}${value.openLinkIn ? `, openLinkIn: ${sailString(value.openLinkIn)}` : ''})`;
    }
    const { type, ...rest } = value;
    if (type === 'iconIndicator') return mode === 'sail' ? `a!iconIndicator(icon: ${sailString(value.icon)})` : `iconIndicator(${JSON.stringify(value.icon)})`;
    const parts = Object.entries(rest).map(([k, v]) => `${k}: ${code(v, mode, next, k)}`);
    if (!type) return block('{ ', ' }', parts);
    return mode === 'sail' ? block(`a!${type}(`, ')', parts) : block(`${type}({ `, ' })', parts);
  }

  function sail({ props }) {
    const args = Object.entries(props).map(([key, value]) => `${key}: ${code(value, 'sail', '  ', key)}`);
    return `a!richTextDisplayField(${args.length ? `\n  ${args.join(',\n  ')}\n` : ''})`;
  }

  const usedBuilders = text => BUILDERS.filter(name => new RegExp(`\\b${name}\\(`).test(text));
  const needsResolver = text => /\b(?:userImage|documentImage)\(\{/.test(text);

  function angular({ props }) {
    const attrs = [];
    let ts = '';
    for (const [key, value] of Object.entries(props)) {
      if (key === 'value') { attrs.push('[value]="value"'); ts = code(value, 'js'); }
      else if (typeof value === 'boolean') attrs.push(`[${key}]="${value}"`);
      else attrs.push(`${key}="${htmlAttr(value)}"`);
    }
    if (needsResolver(ts)) attrs.push('[imageResolver]="resolveImage"');
    if (ts.includes('dynamic:')) attrs.push('(linkClick)="onLinkClick($event.key)"');
    const template = `<appian-rich-text-display-field${attrs.length ? `\n  ${attrs.join('\n  ')}\n` : ' '}/>`;
    if (!ts) return template;
    const names = usedBuilders(ts);
    return `${template}\n\n// Component class${names.length ? `\n// import { ${names.join(', ')} } from '…/rich-text-display-field.types';` : ''}\nreadonly value: RichTextValue = ${ts};`;
  }

  function config({ props }) {
    const value = 'value' in props ? code(props.value, 'js', '  ') : '';
    const entries = Object.entries(props).map(([key, v]) => `  ${key}: ${key === 'value' ? value : JSON.stringify(v)}`);
    const names = usedBuilders(value);
    const head = names.length ? `const { ${names.join(', ')} } = AppianRichText;\n` : '';
    const extra = needsResolver(value) ? ', {\n  imageResolver: image => "/images/" + encodeURIComponent(image.user ?? image.document)\n}' : '';
    return `${head}const field = AppianRichText.createRichTextDisplayField(${entries.length ? `{\n${entries.join(',\n')}\n}` : '{}'}${extra});\nfield.element.addEventListener("rt:link", event => console.log(event.detail.key));\ndocument.querySelector("#mount").append(field.element);`;
  }

  function renderCode() {
    if (!current) return;
    const type = $('code-type').value;
    $('generated-code').textContent = type === 'sail' ? sail(current) : type === 'angular' ? angular(current)
      : type === 'config' ? config(current) : current.element.outerHTML;
  }

  // ---------- Variant atlas ----------

  function addAtlas(title, variants, wrapClass) {
    const grid = el('div', { class: 'atlas-grid' });
    for (const [name, props] of variants) {
      const field = createRichTextDisplayField(props, adapters).element;
      grid.append(el('div', { class: 'variant-card' }, el('div', { class: 'variant-caption', text: name }), wrapClass ? el('div', { class: wrapClass }, field) : field));
    }
    $('variant-atlas').append(el('div', { class: 'atlas-group' }, el('h3', { text: title }), grid));
  }

  const caption = (value, def) => `${value === null ? 'null' : value}${value === def ? ' (default)' : ''}`;
  function levels(List) {
    return List({ items: ['Level one', richTextListItem({ text: 'Level one', nestedList: List({ items: ['Level two', richTextListItem({ text: 'Level two', nestedList: List({ items: ['Level three', richTextListItem({ text: 'Level three', nestedList: List({ items: 'Level four repeats' }) })] }) })] }) })] });
  }

  function buildAtlas() {
    const base = { marginBelow: 'NONE' };
    addAtlas('labelPosition', F.labelPosition.values.map(v => [caption(v, F.labelPosition.default), { ...base, label: 'Label', labelPosition: v, helpTooltip: 'Help text', instructions: 'Instructions', value: 'Value text' }]));
    addAtlas('align', [null, ...F.align.values].map(v => [caption(v, F.align.default), { ...base, align: v, value: 'Aligned text' }]));
    addAtlas('a!richTextItem · size', I.size.values.map(v => [caption(v, I.size.default), { ...base, value: richTextItem({ text: 'Text size', size: v }) }]));
    addAtlas('a!richTextItem · color', [...I.color.values, '#8056A3'].map(v => [caption(v, I.color.default), { ...base, value: richTextItem({ text: 'Text color', color: v }) }]));
    addAtlas('a!richTextItem · style', I.style.values.map(v => [v, { ...base, value: richTextItem({ text: 'Text style', style: v }) }]));
    addAtlas('a!richTextItem · linkStyle', I.linkStyle.values.map(v => [caption(v, I.linkStyle.default), { ...base, value: ['Open ', richTextItem({ text: 'the report', link: 'https://example.com', linkStyle: v })] }]));
    addAtlas('a!richTextNumberedList / a!richTextBulletedList', [['a!richTextNumberedList', { ...base, value: levels(richTextNumberedList) }], ['a!richTextBulletedList', { ...base, value: levels(richTextBulletedList) }]]);
    addAtlas('a!richTextImage', [
      ['a!documentImage(a!iconIndicator)', { ...base, value: [richTextImage({ image: documentImage({ document: iconIndicator('STATUS_OK'), altText: 'OK' }) }), ' Indicator'] }],
      ['a!userImage (imageResolver)', { ...base, value: [richTextImage({ image: userImage({ user: 'alex.morgan', altText: 'Alex Morgan' }) }), ' User'] }],
      ['a!webImage', { ...base, value: [richTextImage({ image: webImage({ source: AVATAR, altText: 'Avatar' }) }), ' Web image'] }]
    ]);
    addAtlas('preventWrapping', [false, true].map(v => [caption(v, F.preventWrapping.default), { ...base, preventWrapping: v, value: LONG }]));
    addAtlas('marginAbove', F.marginAbove.values.map(v => [caption(v, F.marginAbove.default), { ...base, marginAbove: v, value: 'Field' }]), 'margin-example');
    addAtlas('marginBelow', F.marginBelow.values.map(v => [caption(v, F.marginBelow.default), { marginBelow: v, value: 'Field' }]), 'margin-example');
    addAtlas('showWhen', [true, false].map(v => [caption(v, F.showWhen.default), { ...base, showWhen: v, value: 'Visible field' }]));
  }

  // ---------- Reference ----------

  function buildReference() {
    const row = (name, d) => el('tr', {},
      el('td', {}, el('code', { text: name }), el('small', { text: d.type })),
      el('td', {}, el('code', { text: d.default === null ? 'null' : d.default === '' ? '""' : String(d.default) })),
      el('td', {}, d.values ? el('span', { text: d.values.join(' · ') + (d.custom ? ' · #hex' : '') }) : '', el('p', { text: d.description })));
    const groups = [['', F], ['a!richTextItem · ', I], ['a!richTextBulletedList · ', spec.richTextBulletedList], ['a!richTextNumberedList · ', spec.richTextNumberedList], ['a!richTextListItem · ', spec.richTextListItem], ['a!richTextImage · ', spec.richTextImage]];
    for (const [prefix, definition] of groups) $('property-reference').append(...Object.entries(definition).map(([key, d]) => row(prefix + key, d)));
  }

  // ---------- Wiring ----------

  function reset(fields = {}) {
    item = { ...ITEM_DEFAULTS, style: [] };
    const defaults = Object.fromEntries(Object.entries(F).filter(([key]) => key !== 'value').map(([key, d]) => [key, d.default]));
    syncControls({ ...defaults, value: 'item', ...fields });
    render();
  }

  function interceptLinks(container) {
    container.addEventListener('click', event => {
      const anchor = event.target.closest('a[href]');
      if (!anchor) return;
      event.preventDefault();
      $('link-feedback').textContent = `Link to ${anchor.getAttribute('href')}${anchor.target === '_blank' ? ' (new tab)' : ''}. Navigation is disabled in the catalog.`;
    });
    container.addEventListener('rt:link', event => {
      $('link-feedback').textContent = `Dynamic link activated: ${event.detail.key === null ? 'function' : `key “${event.detail.key}”`}.`;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    buildFieldControls();
    buildAtlas();
    buildReference();
    interceptLinks($('preview'));
    interceptLinks($('variant-atlas'));
    $('controls').addEventListener('submit', event => event.preventDefault());
    $('controls').addEventListener('input', render);
    $('code-type').addEventListener('change', renderCode);
    $('canvas').addEventListener('change', () => $('preview-canvas').classList.toggle('narrow', $('canvas').value === 'narrow'));
    $('reset').addEventListener('click', () => reset());
    $('source-preset').addEventListener('click', () => { reset({ label: 'Last Name', value: 'source' }); $('playground').scrollIntoView(); });
    $('copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('generated-code').textContent); $('copy').textContent = 'Copied'; }
      catch { $('copy').textContent = 'Copy failed'; }
      setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
    });
    reset({ label: 'Lead status' });
  });
})();
