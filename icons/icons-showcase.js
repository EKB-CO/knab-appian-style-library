(function () {
  'use strict';
  const { spec, createRichTextIcon, createIndicatorIcon, createNewsEventIcon } = AppianIcons;
  const P = spec.richTextIcon;
  const $ = id => document.getElementById(id);
  const DEFAULTS = {
    icon: 'user', altText: '', caption: '', size: P.size.default, color: P.color.default, hex: '#1d659c',
    linkType: 'NONE', uri: 'https://example.com', openLinkIn: 'SAME_TAB', linkStyle: P.linkStyle.default, showWhen: true
  };
  const CONTROLS = [
    { key: 'icon', type: 'text', help: 'Standard icon key. Pick one from the gallery below.' },
    { key: 'altText', type: 'text', help: 'Empty makes an unlinked icon decorative.' },
    { key: 'caption', type: 'text', help: 'Tooltip on hover.' },
    { key: 'size', type: 'select', values: P.size.values },
    { key: 'color', type: 'select', values: [...P.color.values, 'CUSTOM'], labels: { CUSTOM: 'Custom hex…' } },
    { key: 'hex', type: 'text', label: 'color hex', help: '#RGB or #RRGGBB', showIf: s => s.color === 'CUSTOM' },
    { key: 'linkType', type: 'select', label: 'link', values: ['NONE', 'SAFE_LINK', 'DYNAMIC_LINK'], labels: { NONE: 'None', SAFE_LINK: 'a!safeLink', DYNAMIC_LINK: 'a!dynamicLink' } },
    { key: 'uri', type: 'text', label: 'link uri', help: 'http(s), mailto, tel or relative.', showIf: s => s.linkType === 'SAFE_LINK' },
    { key: 'openLinkIn', type: 'select', label: 'link openLinkIn', values: ['SAME_TAB', 'NEW_TAB'], showIf: s => s.linkType === 'SAFE_LINK' },
    { key: 'linkStyle', type: 'select', values: P.linkStyle.values, help: 'Applies when a link is set.' },
    { key: 'showWhen', type: 'checkbox' }
  ];
  let state = { ...DEFAULTS };
  let current = null;

  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null || value === false) continue;
      if (key === 'text') node.textContent = value; else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children);
    return node;
  }

  function buildControls() {
    const fields = $('control-fields');
    fields.append(el('datalist', { id: 'icon-options' }, ...spec.standard.map(key => el('option', { value: key }))));
    for (const c of CONTROLS) {
      const id = `property-${c.key}`;
      const title = el('span', { class: 'control-label' }, el('span', { text: c.label || c.key }));
      let input;
      if (c.type === 'select') input = el('select', { id }, ...c.values.map(v => el('option', { value: v, text: (c.labels && c.labels[v]) || v })));
      else if (c.type === 'checkbox') input = el('input', { id, type: 'checkbox' });
      else input = el('input', { id, type: 'text', list: c.key === 'icon' ? 'icon-options' : null, autocomplete: 'off', spellcheck: 'false' });
      const label = el('label', { class: c.type === 'checkbox' ? 'control control-boolean' : 'control', for: id, 'data-key': c.key }, title, input);
      if (c.help) label.append(el('small', { class: 'control-help', text: c.help }));
      input.addEventListener(c.type === 'text' ? 'input' : 'change', () => {
        state[c.key] = c.type === 'checkbox' ? input.checked : input.value;
        render();
      });
      fields.append(label);
    }
  }

  function syncControls() {
    for (const c of CONTROLS) {
      const input = $(`property-${c.key}`);
      if (c.type === 'checkbox') input.checked = state[c.key]; else if (input.value !== state[c.key]) input.value = state[c.key];
      input.closest('.control').hidden = c.showIf ? !c.showIf(state) : false;
    }
  }

  function toProps(s) {
    const props = { icon: s.icon.trim() || null };
    if (s.altText) props.altText = s.altText;
    if (s.caption) props.caption = s.caption;
    if (s.size !== P.size.default) props.size = s.size;
    const color = s.color === 'CUSTOM' ? s.hex.trim() : s.color;
    if (color !== P.color.default) props.color = color;
    if (s.linkType === 'SAFE_LINK') props.link = s.openLinkIn === 'NEW_TAB' ? { uri: s.uri, openLinkIn: 'NEW_TAB' } : s.uri;
    if (s.linkType === 'DYNAMIC_LINK') props.link = () => { $('link-feedback').textContent = 'Dynamic link activated.'; };
    if (s.linkType !== 'NONE' && s.linkStyle !== P.linkStyle.default) props.linkStyle = s.linkStyle;
    if (!s.showWhen) props.showWhen = false;
    return props;
  }

  function render() {
    syncControls();
    const props = toProps(state);
    let created;
    try { created = createRichTextIcon(props); }
    catch (error) {
      $('control-error').textContent = `${error.message}. The preview shows the last valid value.`;
      return;
    }
    $('control-error').textContent = '';
    $('link-feedback').textContent = '';
    current = { props, element: created.element };
    $('icon-preview').replaceChildren(created.element);
    renderCode();
  }

  const sailText = value => `"${String(value).replaceAll('"', '""')}"`;
  const htmlAttr = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

  function sail(props) {
    const args = [`icon: ${props.icon ? sailText(props.icon) : 'null'}`];
    for (const key of ['altText', 'caption', 'size', 'color']) if (props[key] !== undefined) args.push(`${key}: ${sailText(props[key])}`);
    if (state.linkType === 'SAFE_LINK') {
      args.push(`link: a!safeLink(uri: ${sailText(state.uri)}${state.openLinkIn === 'NEW_TAB' ? ', openLinkIn: "NEW_TAB"' : ''})`);
    }
    if (state.linkType === 'DYNAMIC_LINK') args.push('link: a!dynamicLink(saveInto: { /* your save */ })');
    if (props.linkStyle) args.push(`linkStyle: ${sailText(props.linkStyle)}`);
    if (props.showWhen === false) args.push('showWhen: false');
    return `a!richTextDisplayField(\n  value: a!richTextIcon(\n    ${args.join(',\n    ')}\n  )\n)`;
  }

  function angular(props) {
    const attrs = [props.icon ? `icon="${htmlAttr(props.icon)}"` : '[icon]="null"'];
    for (const key of ['altText', 'caption', 'size', 'color', 'linkStyle']) if (props[key] !== undefined) attrs.push(`${key}="${htmlAttr(props[key])}"`);
    if (state.linkType === 'SAFE_LINK') {
      attrs.push(state.openLinkIn === 'NEW_TAB'
        ? `[link]="{ uri: '${htmlAttr(state.uri.replaceAll('\\', '\\\\').replaceAll("'", "\\'"))}', openLinkIn: 'NEW_TAB' }"`
        : `link="${htmlAttr(state.uri)}"`);
    }
    if (state.linkType === 'DYNAMIC_LINK') attrs.push('[dynamicLink]="true"', '(linkClick)="onIconClick()"');
    if (props.showWhen === false) attrs.push('[showWhen]="false"');
    return `<appian-rich-text-icon\n  ${attrs.join('\n  ')}\n/>`;
  }

  function config(props) {
    const shown = { ...props };
    if (typeof shown.link === 'function') shown.link = '__DYNAMIC__';
    return `AppianIcons.createRichTextIcon(${JSON.stringify(shown, null, 2)})`.replace('"__DYNAMIC__"', '() => { /* handle click */ }');
  }

  function renderCode() {
    if (!current) return;
    const type = $('code-type').value;
    const { props, element } = current;
    $('generated-code').textContent = type === 'sail' ? sail(props) : type === 'angular' ? angular(props)
      : type === 'config' ? config(props) : (element.hidden ? '<!-- hidden: nothing renders -->' : element.outerHTML);
  }

  function selectIcon(key) {
    state.icon = key;
    render();
    $('playground').scrollIntoView();
    $('property-icon').focus({ preventScroll: true });
  }

  function buildStandardGallery() {
    const grid = $('standard-grid');
    const approximate = new Set(window.AppianIconSvgs.approximate);
    for (const key of spec.standard) {
      const alias = approximate.has(key);
      const tile = el('button', { type: 'button', class: 'icon-tile', 'data-key': key, 'data-kind': alias ? 'alias' : 'direct', title: alias ? 'Approximate: Appian-only drawing' : key },
        createRichTextIcon({ icon: key, size: 'LARGE' }).element, el('code', { text: key }));
      if (alias) tile.append(el('small', { class: 'alias-mark', 'aria-label': 'approximate glyph', text: '≈' }));
      tile.addEventListener('click', () => selectIcon(key));
      grid.append(tile);
    }
    const filter = () => {
      const query = $('icon-search').value.trim().toLowerCase().replace(/\s+/g, '-');
      const kind = $('icon-filter').value;
      let shown = 0;
      for (const tile of grid.children) {
        const visible = tile.dataset.key.includes(query) && (kind === 'all' || tile.dataset.kind === kind);
        tile.hidden = !visible;
        if (visible) shown++;
      }
      $('icon-count').textContent = `Showing ${shown} of ${spec.standard.length}`;
    };
    $('icon-search').addEventListener('input', filter);
    $('icon-filter').addEventListener('change', filter);
    filter();
  }

  function buildIndicatorGallery() {
    $('indicator-grid').append(...spec.indicator.map(def => el('div', { class: 'icon-tile icon-tile-static', 'data-key': def.key },
      createIndicatorIcon({ icon: def.key, altText: def.name }), el('code', { text: def.key }), el('span', { class: 'tile-name', text: def.name }))));
  }

  function buildNewsGallery() {
    const select = $('news-color');
    select.append(...spec.newsEventColors.map(color => el('option', { value: color, text: color })));
    select.value = spec.newsEventDefaultColor;
    const draw = () => $('news-grid').replaceChildren(...spec.newsEvent.map(def => el('div', { class: 'icon-tile icon-tile-static', 'data-key': def.key },
      createNewsEventIcon({ icon: def.key, color: select.value, altText: def.name }), el('code', { text: def.key }), el('span', { class: 'tile-name', text: def.name }))));
    select.addEventListener('change', draw);
    draw();
  }

  function buildReference() {
    const row = (name, type, def, description, values) => el('tr', {},
      el('td', {}, el('code', { text: name }), el('small', { text: type })),
      el('td', {}, el('code', { text: def === null ? 'null' : def === '' ? '""' : String(def) })),
      el('td', {}, description, values ? el('p', { text: values }) : ''));
    const rows = Object.entries(P).map(([key, d]) => row(`a!richTextIcon · ${key}`, d.type, d.default, d.description,
      d.values ? d.values.join(' · ') + (d.custom ? ' · #hex' : '') : null));
    rows.push(row('a!iconIndicator · icon', 'Text', null, `Indicator key. ${spec.indicator.length} keys; see the gallery.`, null));
    rows.push(row('a!iconNewsEvent · icon', 'Text', null, `News event key. ${spec.newsEvent.length} keys; see the gallery.`, null));
    rows.push(row('a!iconNewsEvent · color', 'Text', spec.newsEventDefaultColor, 'Tile color.', spec.newsEventColors.join(' · ')));
    $('property-reference').append(...rows);
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('count-standard').textContent = `${spec.standard.length} standard icons`;
    $('count-indicator').textContent = `${spec.indicator.length} indicator icons`;
    $('count-news').textContent = `${spec.newsEvent.length} news event icons`;
    buildControls();
    buildStandardGallery();
    buildIndicatorGallery();
    buildNewsGallery();
    buildReference();
    $('icon-preview').addEventListener('click', event => {
      const anchor = event.target.closest('a.ai-icon-link');
      if (!anchor) return;
      event.preventDefault();
      $('link-feedback').textContent = `Link to ${anchor.getAttribute('href')} (navigation disabled in the catalog).`;
    });
    $('reset').addEventListener('click', () => { state = { ...DEFAULTS }; render(); });
    $('code-type').addEventListener('change', renderCode);
    $('copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('generated-code').textContent); $('copy').textContent = 'Copied'; }
      catch { $('copy').textContent = 'Copy failed'; }
      setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
    });
    render();
  });
})();
