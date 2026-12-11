(function () {
  'use strict';
  const { createCardLayout, spec: CARD } = AppianCardLayout;
  const { createColumnsLayout, spec: COLUMNS } = AppianColumnsLayout;
  const { createHeaderContentLayout, spec: HCL } = AppianHeaderContentLayout;
  const { createGridField, spec: GRID } = AppianGridField;
  const { createLinkField, spec: LINK } = AppianLinkField;
  const { createSectionLayout } = AppianStyleLibrary;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = AppianRichText;
  const $ = id => document.getElementById(id);

  // Catalog adapters: record links resolve to in-page fragments; navigation is reported, not performed.
  const adapters = {
    linkResolver: link => `#${link.type}/${encodeURIComponent(link.identifier ?? link.label ?? '')}`,
    navigate: (href, newTab) => report(`Card link to ${href}${newTab ? ' (new tab)' : ''}.`),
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
  const report = message => { $('link-feedback').textContent = message; };
  const caption = (value, def) => `${Array.isArray(value) ? value.join(', ') : value}${JSON.stringify(value) === JSON.stringify(def) ? ' (default)' : ''}`;
  const text = (value, cls = 'layout-sample') => el('div', { class: cls, text: value });
  const card = (props = {}) => createCardLayout({ contents: text('Card contents'), ...props }, adapters).element;

  function addAtlas(target, title, variants, wide) {
    const grid = el('div', { class: wide ? 'atlas-grid atlas-wide' : 'atlas-grid' });
    for (const [name, build] of variants) grid.append(el('div', { class: 'variant-card' }, el('div', { class: 'variant-caption', text: name }), build()));
    $(target).append(el('div', { class: 'atlas-group' }, el('h3', { text: title }), grid));
  }

  // ---------- Sample data (invented) ----------

  const ACTIVITIES = [
    { subject: 'Intro call', assignedTo: 'Alex Morgan', status: 'Completed', due: '2026-03-02', score: 82 },
    { subject: 'Send pricing', assignedTo: 'Sam Lee', status: 'Open', due: '2026-03-09', score: null },
    { subject: 'Product demo', assignedTo: 'Alex Morgan', status: 'Scheduled', due: '2026-03-12', score: 64 },
    { subject: 'Security review', assignedTo: 'Riley Chen', status: 'Open', due: '2026-03-15', score: 71 },
    { subject: 'Reference check', assignedTo: 'Sam Lee', status: 'Completed', due: '2026-02-26', score: 90 },
    { subject: 'Contract draft', assignedTo: 'Jordan Park', status: 'Open', due: '2026-03-20', score: null },
    { subject: 'Kick-off planning', assignedTo: 'Riley Chen', status: 'Not started', due: '2026-03-28', score: 55 },
  ];
  const LEAD = { lastName: 'Morgan', score: 82, firstName: 'Alex', company: 'Northwind Traders', email: 'alex@example.com', status: 'Qualified' };
  const subjectColumn = { label: 'Subject', sortField: 'subject', value: (row, id) => ({ type: 'recordLink', label: row.subject, recordType: 'CSA Activity', identifier: id }) };
  const activityColumns = [
    subjectColumn,
    { label: 'Assigned To', sortField: 'assignedTo', value: row => row.assignedTo },
    { label: 'Status', sortField: 'status', value: row => row.status },
  ];

  // ---------- Source composition ----------

  function richField(label, value) {
    return createRichTextDisplayField({ label, value: value ?? '–', marginBelow: 'NONE' }).element;
  }
  function pair(left, right, marginAbove) {
    return createColumnsLayout({ marginAbove, marginBelow: 'NONE', columns: [{ contents: richField(...left) }, { contents: richField(...right) }] }, adapters).element;
  }
  function buildComposition() {
    const details = createCardLayout({
      shape: 'SEMI_ROUNDED', padding: 'STANDARD',
      contents: [
        pair(['Last Name', LEAD.lastName], ['Score', String(LEAD.score)]),
        pair(['First Name', LEAD.firstName], ['Company', LEAD.company], 'STANDARD'),
        pair(['Email', LEAD.email], ['Lead Status', LEAD.status], 'STANDARD'),
      ],
    }, adapters).element;
    const activity = createCardLayout({
      shape: 'SEMI_ROUNDED', padding: 'STANDARD',
      contents: createGridField({ label: 'Activity', labelPosition: 'COLLAPSED', data: ACTIVITIES, columns: activityColumns, pageSize: 5, rowHeader: 1, borderStyle: 'LIGHT', shadeAlternateRows: false }, adapters).element,
    }, adapters).element;
    // a!isPageWidth({"DESKTOP", "DESKTOP_WIDE"}) is evaluated once when the page loads.
    const desktop = matchMedia('(min-width: 1025px)').matches;
    const columns = createColumnsLayout({
      spacing: 'SPARSE', stackWhen: ['TABLET_PORTRAIT', 'PHONE'], marginAbove: desktop ? 'MORE' : 'STANDARD',
      columns: [
        { showWhen: desktop, contents: [] },
        { width: 'WIDE_PLUS', contents: [
          createSectionLayout({ label: 'Details', labelSize: 'MEDIUM', labelColor: 'STANDARD', marginBelow: 'MORE', contents: details }).element,
          createSectionLayout({ label: 'Activity', labelSize: 'MEDIUM', labelColor: 'STANDARD', marginBelow: 'MORE', contents: activity }).element,
        ] },
        { showWhen: desktop, contents: [] },
      ],
    }, adapters).element;
    const layout = createHeaderContentLayout({ backgroundColor: '#fbfbfb', contents: columns }, adapters).element;
    layout.id = 'composition-layout';
    $('composition-stage').append(layout);
  }

  // ---------- Card layout ----------

  function buildCards() {
    const F = CARD.properties;
    const t = 'atlas-card-layout';
    addAtlas(t, 'style', [...F.style.values, '#2E4053'].map(v => [caption(v, F.style.default), () => card({ style: v, contents: [text(`style: ${v}`), createLinkField({ label: '', links: { type: 'safeLink', label: 'Link', uri: 'https://example.com' } }).element] })]));
    addAtlas(t, 'shape', F.shape.values.map(v => [caption(v, F.shape.default), () => card({ shape: v, style: 'STANDARD' })]));
    addAtlas(t, 'padding', F.padding.values.map(v => [caption(v, F.padding.default), () => card({ padding: v, style: 'INFO' })]));
    addAtlas(t, 'showBorder · showShadow', [[true, false], [false, true], [true, true], [false, false]].map(([b, s]) => [`showBorder ${b} · showShadow ${s}`, () => card({ showBorder: b, showShadow: s })]));
    addAtlas(t, 'borderColor', [...F.borderColor.values, '#8056A3'].map(v => [caption(v, F.borderColor.default), () => card({ borderColor: v, borderWeight: 'MEDIUM' })]));
    addAtlas(t, 'borderWeight', F.borderWeight.values.map(v => [caption(v, F.borderWeight.default), () => card({ borderWeight: v, borderColor: 'ACCENT' })]));
    addAtlas(t, 'decorativeBarPosition', F.decorativeBarPosition.values.map(v => [caption(v, F.decorativeBarPosition.default), () => card({ decorativeBarPosition: v })]));
    addAtlas(t, 'decorativeBarColor', [...F.decorativeBarColor.values, '#FF7F50'].map(v => [caption(v, F.decorativeBarColor.default), () => card({ decorativeBarPosition: 'TOP', decorativeBarColor: v })]));
    addAtlas(t, 'height (overflow scrolls)', F.height.values.map(v => [caption(v, F.height.default), () => card({ height: v, contents: text('Fixed heights scroll overflowing content. '.repeat(6)) })]));
    addAtlas(t, 'link', [
      ['a!safeLink', () => card({ link: { type: 'safeLink', label: 'Example', uri: 'https://example.com' }, contents: text('Whole card is a link'), tooltip: 'Opens example.com' })],
      ['a!dynamicLink', () => card({ link: { type: 'dynamicLink', label: 'Open lead', value: 'lead-42' }, contents: text('Click or press Enter'), showShadow: true })],
      ['a!recordLink (linkResolver)', () => card({ link: { type: 'recordLink', label: 'Lead', recordType: 'CSA Lead', identifier: 42 }, contents: text('Resolved record link'), decorativeBarPosition: 'START' })],
    ]);
    addAtlas(t, 'marginAbove · marginBelow', F.marginBelow.values.map(v => [v, () => el('div', { class: 'margin-example' }, card({ marginAbove: v, marginBelow: v }))]));
  }

  // ---------- Columns layout ----------

  const box = label => text(label, 'layout-sample layout-box');
  function columns(props, specs) {
    return createColumnsLayout({ marginBelow: 'NONE', ...props, columns: specs.map(s => typeof s === 'string' ? { width: s, contents: box(s) } : s) }, adapters).element;
  }
  function buildColumns() {
    const F = COLUMNS.properties;
    const t = 'atlas-columns-layout';
    addAtlas(t, 'a!columnLayout · width', [
      ['AUTO · AUTO · AUTO', () => columns({}, ['AUTO', 'AUTO', 'AUTO'])],
      ['1X · 2X · 3X (relative)', () => columns({}, ['1X', '2X', '3X'])],
      ['EXTRA_NARROW · NARROW · NARROW_PLUS · AUTO', () => columns({}, ['EXTRA_NARROW', 'NARROW', 'NARROW_PLUS', 'AUTO'])],
      ['MEDIUM · MEDIUM_PLUS · AUTO', () => columns({}, ['MEDIUM', 'MEDIUM_PLUS', 'AUTO'])],
      ['WIDE · WIDE_PLUS · EXTRA_WIDE', () => columns({}, ['WIDE', 'WIDE_PLUS', 'EXTRA_WIDE'])],
    ], true);
    addAtlas(t, 'spacing (showDividers true)', F.spacing.values.map(v => [caption(v, F.spacing.default), () => columns({ spacing: v, showDividers: true }, ['AUTO', 'AUTO', 'AUTO'])]), true);
    addAtlas(t, 'alignVertical', F.alignVertical.values.map(v => [caption(v, F.alignVertical.default), () => columns({ alignVertical: v }, [{ contents: text('Tall column\nwith\nthree lines', 'layout-sample layout-box layout-tall') }, 'AUTO'])]));
    addAtlas(t, 'stackWhen', F.stackWhen.values.map(v => [caption([v], F.stackWhen.default), () => columns({ stackWhen: [v] }, ['AUTO', 'AUTO'])]));
    addAtlas(t, 'a!columnLayout · showWhen', [['second column showWhen false', () => columns({}, ['AUTO', { showWhen: false, contents: box('hidden') }, 'AUTO'])]]);
  }

  // ---------- Header content layout ----------

  function hcl(props) {
    const header = createCardLayout({ style: 'ACCENT', padding: 'STANDARD', contents: text('Header (billboard or card)') }, adapters).element;
    return createHeaderContentLayout({
      header, footer: text('Footer', 'layout-sample layout-footer'),
      contents: [richField('Contents', 'Page body'), createLinkField({ links: { type: 'dynamicLink', label: 'Dynamic link', value: 'hcl' } }, adapters).element],
      ...props,
    }, adapters).element;
  }
  function buildHeaderContent() {
    const F = HCL.properties;
    const t = 'atlas-header-content-layout';
    addAtlas(t, 'backgroundColor', [...F.backgroundColor.values, '#FBFBFB', '#2E4053'].map(v => [caption(v, F.backgroundColor.default), () => el('div', { class: 'hcl-frame' }, hcl({ backgroundColor: v }))]));
    addAtlas(t, 'contentsWidth', F.contentsWidth.values.map(v => [caption(v, F.contentsWidth.default), () => el('div', { class: 'hcl-frame' }, hcl({ contentsWidth: v, backgroundColor: '#F0F5F1', contents: box(`contentsWidth: ${v}`) }))]), true);
    addAtlas(t, 'contentsPadding', F.contentsPadding.values.map(v => [caption(v, F.contentsPadding.default), () => el('div', { class: 'hcl-frame' }, hcl({ contentsPadding: v, contents: box('Contents') }))]));
    addAtlas(t, 'isHeaderFixed (scroll the frame)', [false, true].map(v => [caption(v, F.isHeaderFixed.default), () => el('div', { class: 'hcl-frame hcl-scroll' }, hcl({ isHeaderFixed: v, contents: text('Scroll this frame. '.repeat(40)) }))]));
  }

  // ---------- Grid ----------

  function grid(props) {
    return createGridField({ label: 'Activities', data: ACTIVITIES, columns: activityColumns, pageSize: 5, ...props }, adapters).element;
  }
  function buildGrid() {
    const F = GRID.properties;
    const C = GRID.column.properties;
    const t = 'atlas-grid-field';
    const scoreColumns = [...activityColumns, { label: 'Score', sortField: 'score', align: 'END', value: row => row.score ?? '' }];
    const demo = grid({
      columns: scoreColumns, rowHeader: 1, selectable: true, initialSorts: [{ field: 'due', ascending: true }],
      instructions: 'Sort a column, change pages, or select rows. Empty scores always sort last.', helpTooltip: 'Client-side data',
    });
    demo.id = 'grid-demo';
    addAtlas(t, 'Interactive: sort, page, select', [['pageSize 5 · rowHeader 1 · selectable', () => demo]], true);
    addAtlas(t, 'borderStyle · spacing · shadeAlternateRows', [
      ...F.borderStyle.values.map(v => [caption(v, F.borderStyle.default), () => grid({ borderStyle: v, pageSize: 3 })]),
      ['DENSE · shadeAlternateRows', () => grid({ spacing: 'DENSE', shadeAlternateRows: true, pageSize: 3 })],
    ], true);
    addAtlas(t, 'selectionStyle', F.selectionStyle.values.map(v => [caption(v, F.selectionStyle.default), () => grid({ selectable: true, selectionStyle: v, selectionValue: [1], pageSize: 3 })]), true);
    addAtlas(t, 'selection rules', [
      ['maxSelections 2 · showSelectionCount ON', () => grid({ selectable: true, maxSelections: 2, showSelectionCount: 'ON', pageSize: 3 })],
      ['disableRowSelectionWhen status = Completed', () => grid({ selectable: true, disableRowSelectionWhen: row => row.status === 'Completed', pageSize: 3 })],
      ['selectionRequired (select, then clear)', () => grid({ selectable: true, selectionRequired: true, selectionRequiredMessage: 'Select at least one activity', pageSize: 3 })],
      ['validations', () => grid({ validations: ['Two activities are overdue'], pageSize: 3 })],
    ], true);
    addAtlas(t, 'height (sticky header)', ['SHORT', 'MEDIUM'].map(v => [caption(v, F.height.default), () => grid({ height: v, pageSize: 7 })]), true);
    addAtlas(t, 'a!gridColumn · width', [
      ['NARROW · AUTO · AUTO', () => grid({ columns: [{ ...activityColumns[0], width: 'NARROW' }, activityColumns[1], activityColumns[2]], pageSize: 3 })],
      ['1X · 3X · 1X (relative)', () => grid({ columns: activityColumns.map((c, i) => ({ ...c, width: i === 1 ? '3X' : '1X' })), pageSize: 3 })],
    ], true);
    addAtlas(t, 'a!gridColumn · backgroundColor · align', [...C.backgroundColor.values, '#2E4053'].map(v => [caption(v, C.backgroundColor.default), () => grid({ pageSize: 2, columns: [activityColumns[0], { label: 'Status', align: 'CENTER', backgroundColor: v, value: row => row.status }] })]));
    addAtlas(t, 'labelPosition · empty grid', [
      ...F.labelPosition.values.map(v => [caption(v, F.labelPosition.default), () => grid({ labelPosition: v, pageSize: 2, helpTooltip: 'Help', instructions: 'Instructions' })]),
      ['data: [] (emptyGridMessage)', () => grid({ data: [] })],
    ], true);
  }

  // ---------- Link field ----------

  function buildLinks() {
    const F = LINK.properties;
    const t = 'atlas-link-field';
    const links = [
      { type: 'safeLink', label: 'Website', uri: 'https://example.com' },
      { type: 'safeLink', label: 'New tab', uri: 'https://example.com', openLinkIn: 'NEW_TAB' },
      { type: 'dynamicLink', label: 'Dynamic', value: 'refresh' },
      { type: 'recordLink', label: 'Record', recordType: 'CSA Lead', identifier: 42 },
    ];
    const field = props => createLinkField({ label: 'Links', links, ...props }, adapters).element;
    addAtlas(t, 'link types', [
      ['a!safeLink', () => field({ links: links[0] })],
      ['a!safeLink openLinkIn NEW_TAB', () => field({ links: links[1] })],
      ['a!dynamicLink', () => field({ links: links[2] })],
      ['a!recordLink (linkResolver)', () => field({ links: links[3] })],
      ['mailto: and tel:', () => field({ links: [{ type: 'safeLink', label: 'Email', uri: 'mailto:alex@example.com' }, { type: 'safeLink', label: 'Call', uri: 'tel:+15550100' }] })],
      ['showWhen false on one link', () => field({ links: [links[0], { ...links[2], showWhen: false }, links[3]] })],
    ]);
    addAtlas(t, 'labelPosition', F.labelPosition.values.map(v => [caption(v, F.labelPosition.default), () => field({ labelPosition: v, helpTooltip: 'Help text', instructions: 'Instructions' })]));
    addAtlas(t, 'align', F.align.values.map(v => [caption(v, F.align.default), () => field({ align: v, links: links.slice(0, 2) })]));
    addAtlas(t, 'Inside rich text and dark cards', [
      ['richTextItem link (rich text field)', () => createRichTextDisplayField({ value: [richTextIcon({ icon: 'user', color: 'ACCENT' }), ' ', richTextItem({ text: 'Rich text link', link: 'https://example.com' })] }).element],
      ['CHARCOAL_SCHEME card', () => card({ style: 'CHARCOAL_SCHEME', contents: field({ links: links.slice(0, 3) }) })],
      ['NAVY_SCHEME header content', () => el('div', { class: 'hcl-frame' }, createHeaderContentLayout({ backgroundColor: 'NAVY_SCHEME', contents: field({ links: links.slice(0, 3) }) }, adapters).element)],
    ]);
  }

  // ---------- Reference ----------

  function buildReference() {
    const value = v => v === null ? 'null' : v === '' ? '""' : Array.isArray(v) ? `{${v.map(x => `"${x}"`).join(', ')}}` : String(v);
    const row = (name, d) => el('tr', {},
      el('td', {}, el('code', { text: name }), el('small', { text: d.type })),
      el('td', {}, el('code', { text: value(d.default) })),
      el('td', {}, d.values ? el('span', { text: d.values.join(' · ') + (d.custom ? ' · #hex' : '') }) : '', el('p', { text: d.description })));
    const groups = [
      ['a!cardLayout · ', CARD.properties], ['a!columnsLayout · ', COLUMNS.properties], ['a!columnLayout · ', COLUMNS.column.properties],
      ['a!headerContentLayout · ', HCL.properties], ['a!gridField · ', GRID.properties], ['a!gridColumn · ', GRID.column.properties], ['a!linkField · ', LINK.properties],
    ];
    for (const [prefix, definition] of groups) $('property-reference').append(...Object.entries(definition).map(([key, d]) => row(prefix + key, d)));
  }

  // ---------- Wiring ----------

  function wireEvents() {
    const main = $('main');
    main.addEventListener('click', event => {
      const anchor = event.target.closest('[data-demo] a[href]');
      if (!anchor) return;
      event.preventDefault();
      report(`Link to ${anchor.getAttribute('href')}${anchor.target === '_blank' ? ' (new tab)' : ''}.`);
    });
    main.addEventListener('appian:link', event => report(`Dynamic link “${event.detail.label}” activated with value ${JSON.stringify(event.detail.value)}.`));
    main.addEventListener('rt:link', () => report('Rich text dynamic link activated.'));
    main.addEventListener('gf:select', event => report(`Grid selection: [${event.detail.selection.join(', ')}].`));
    for (const name of ['gf:sort', 'gf:page']) {
      main.addEventListener(name, event => {
        const { startIndex, batchSize, sort } = event.detail.pagingInfo;
        report(`${name}: startIndex ${startIndex}, batchSize ${batchSize}, sort ${sort.map(s => `${s.field} ${s.ascending ? 'asc' : 'desc'}`).join(', ') || 'none'}.`);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireEvents();
    buildComposition();
    buildCards();
    buildColumns();
    buildHeaderContent();
    buildGrid();
    buildLinks();
    buildReference();
  });
})();
