/*
 * HTML/CSS conversion of the Employee Request Dashboard SAIL interface
 * (../../reference/employee-request-dashboard.sail), built only from the Style library, without Appian access.
 * rule!AD_CMPT_LandingPageAlertCard / AD_CMPT_LandingPageTaskCard reuse the conversion in
 * ../ad-it-support-admin-dashboard/. AD Request records and the newRequest action are mocked.
 * Events: 'appian:link' (cards), 'raf:action', 'gf:search', 'gf:refresh' bubble from #app.
 */
(function () {
  'use strict';
  const { createSectionLayout } = window.AppianStyleLibrary;
  const { createCardLayout } = window.AppianCardLayout;
  const { createColumnsLayout } = window.AppianColumnsLayout;
  const { createHeaderContentLayout } = window.AppianHeaderContentLayout;
  const { createSideBySideLayout } = window.AppianSideBySideLayout;
  const { createTagField } = window.AppianTagField;
  const { createStampField } = window.AppianStampField;
  const { createRecordActionField } = window.AppianRecordActionField;
  const { createGridField } = window.AppianGridField;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = window.AppianRichText;

  const alerts = [
    { userFullName: 'John Smith', label: 'Request Update', message: 'Your laptop request has been approved and is being processed', timestamp: '09/06/2026 12:07:56 AM EST' },
    { userFullName: 'Sarah Johnson', label: 'Action Required', message: 'Please provide additional details for your software license request', timestamp: '09/02/2026 10:00:55 AM EST' },
  ];
  const links = [
    { icon: 'file-text', label: 'IT Request Guidelines' },
    { icon: 'list', label: 'Equipment Catalog' },
    { icon: 'phone', label: 'Support Contact' },
  ];
  const tasks = [
    { assignedDate: '08/21/2026 05:18:31 PM EST', assignees: 'John Smith', label: 'Complete request details for REQ-1234' },
    { assignedDate: '08/10/2026 06:42:13 PM EST', assignees: 'Sarah Johnson', label: 'Review approved equipment list' },
  ];
  const day = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  // Mock AD Request records (6 rows, so the 5-row page shows paging controls).
  const requests = [
    { requestId: 1, requestType: 'Hardware Request', description: 'Laptop replacement', status: 'Approved', submissionDate: day(2026, 8, 20) },
    { requestId: 2, requestType: 'Software Installation', description: 'Adobe Acrobat Pro license', status: 'Submitted', submissionDate: day(2026, 8, 28) },
    { requestId: 3, requestType: 'Service Request', description: 'VPN access for remote work', status: 'Resolved', submissionDate: day(2026, 7, 14) },
    { requestId: 4, requestType: 'Incident Report', description: 'Monitor flickers after docking', status: 'Submitted', submissionDate: day(2026, 9, 1) },
    { requestId: 5, requestType: 'Hardware Request', description: 'Second monitor for workstation', status: 'Submitted', submissionDate: day(2026, 9, 5) },
    { requestId: 6, requestType: 'Software Installation', description: 'Visio license renewal', status: 'Cancelled', submissionDate: day(2026, 6, 30) },
  ];
  // Appian's default en_US Date display (M/D/YYYY).
  const formatDate = (date) => `${date.getUTCMonth() + 1}/${date.getUTCDate()}/${date.getUTCFullYear()}`;
  const adapters = { linkResolver: (link) => `#ad-request/${encodeURIComponent(link.identifier)}` };

  const richText = (value, extra = {}) => createRichTextDisplayField({ labelPosition: 'COLLAPSED', value, ...extra }).element;

  // rule!AD_CMPT_LandingPageAlertCard
  const alertCard = (alert) => createCardLayout({
    contents: [createSideBySideLayout({
      items: [
        { width: 'MINIMIZE', item: createStampField({ icon: 'BELL', backgroundColor: 'ACCENT', size: 'TINY' }).element },
        { item: createRichTextDisplayField({ value: [
          richTextItem({ text: alert.userFullName, style: 'STRONG' }),
          richTextItem({ text: ` ${alert.message}` }),
          '\n',
          richTextItem({ text: alert.timestamp, color: 'SECONDARY' }),
        ] }).element },
      ],
      alignVertical: 'TOP',
    }).element],
    shape: 'SEMI_ROUNDED',
    marginBelow: 'STANDARD',
    link: { type: 'dynamicLink', label: alert.label, value: alert },
  }).element;

  // rule!AD_CMPT_LandingPageTaskCard
  const taskCard = (task) => createCardLayout({
    contents: [
      richText([richTextItem({ text: task.label, color: 'ACCENT', style: 'STRONG' })], { marginBelow: 'NONE', preventWrapping: true }),
      createSideBySideLayout({
        items: [
          { item: richText([richTextIcon({ icon: 'hand-o-right', color: 'SECONDARY', size: 'SMALL' }), ' ', richTextItem({ text: task.assignees, size: 'SMALL' })], { preventWrapping: true }) },
          { width: 'MINIMIZE', item: richText([richTextItem({ text: task.assignedDate, color: 'SECONDARY', size: 'SMALL' })]) },
        ],
        alignVertical: 'MIDDLE',
      }).element,
    ],
    shape: 'SEMI_ROUNDED',
    marginBelow: 'STANDARD',
    link: { type: 'dynamicLink', label: task.label, value: task },
  }).element;

  const countedSection = (title, items, card) => createSectionLayout({
    labelSize: 'MEDIUM',
    labelColor: 'STANDARD',
    labelHeadingTag: 'H2',
    contents: [
      createSideBySideLayout({
        items: [
          { width: 'MINIMIZE', item: richText([richTextItem({ text: title, style: 'STRONG', size: 'MEDIUM_PLUS' })]) },
          { width: 'MINIMIZE', item: createTagField({ labelPosition: 'COLLAPSED', tags: [{ text: items.length, backgroundColor: 'NEGATIVE' }], size: 'SMALL' }).element },
        ],
        alignVertical: 'MIDDLE',
      }).element,
      ...items.map(card),
    ],
    marginBelow: 'STANDARD',
  }).element;

  const labeledSection = (label, contents) => createSectionLayout({
    label, labelSize: 'MEDIUM', labelColor: 'STANDARD', labelHeadingTag: 'H2', contents, marginBelow: 'STANDARD',
  }).element;

  const header = createCardLayout({
    contents: [createSideBySideLayout({
      items: [{ width: 'MINIMIZE', item: richText([richTextItem({ text: 'Employee Request Dashboard', size: 'MEDIUM_PLUS' })], { marginBelow: 'NONE', align: 'LEFT' }) }],
      alignVertical: 'TOP',
    }).element],
    padding: 'STANDARD',
    marginBelow: 'NONE',
    showBorder: false,
    style: '#2A3445',
    height: 'AUTO',
  }).element;

  // refreshAfter: "RECORD_ACTION" -> the page reloads the grid after a raf:action completes.
  const grid = createGridField({
    label: '',
    labelPosition: 'ABOVE',
    data: requests,
    columns: [
      { label: 'Request ID', sortField: 'requestId', value: (row, identifier) => ({ type: 'recordLink', label: String(row.requestId), recordType: 'AD Request', identifier }) },
      { label: 'Request Type', sortField: 'requestType', value: (row) => row.requestType },
      { label: 'Description', sortField: 'description', value: (row) => row.description },
      { label: 'Status', sortField: 'status', value: (row) => row.status },
      { label: 'Submission Date', sortField: 'submissionDate', value: (row) => formatDate(row.submissionDate) },
    ],
    pageSize: 5,
    rowHeader: 1,
    showSearchBox: true,
    showRefreshButton: true,
    searchPlaceholder: 'Search AD Requests',
    borderStyle: 'LIGHT',
    shadeAlternateRows: false,
    pagingControls: 'ROW_COUNT',
  }, adapters).element;

  const recent = labeledSection('My Recent Requests', [createCardLayout({
    contents: [grid], shape: 'SEMI_ROUNDED', padding: 'LESS', marginBelow: 'STANDARD', showBorder: true, style: 'NONE', height: 'AUTO',
  }).element]);

  const quickAction = labeledSection('Quick Action', [createRecordActionField({
    actions: [{ action: 'newRequest', label: 'New Request', icon: 'plus' }],
    style: 'SIDEBAR',
    display: 'LABEL_AND_ICON',
    align: 'CENTER',
  }).element]);

  const quickLinks = labeledSection('Quick Links', links.map((link) => richText([
    richTextItem({ text: [richTextIcon({ icon: link.icon, color: 'ACCENT' }), ' ', link.label], color: 'ACCENT' }),
  ], { marginBelow: 'NONE', align: 'LEFT' })));

  const left = [countedSection('Alerts', alerts, alertCard), countedSection('Tasks', tasks, taskCard)];
  const right = [quickAction, quickLinks];

  // a!isPageWidth({"TABLET_LANDSCAPE", "DESKTOP_NARROW"}) -> 769–1280px (library breakpoints).
  const narrowQuery = window.matchMedia('(min-width: 769px) and (max-width: 1280px)');
  const sideWidth = () => (narrowQuery.matches ? 'NARROW' : 'NARROW_PLUS');
  const columnsFor = () => [
    { width: sideWidth(), contents: left },
    { width: 'AUTO', contents: [recent] },
    { width: sideWidth(), contents: right },
  ];
  const columns = createColumnsLayout({ columns: columnsFor(), marginAbove: 'STANDARD', stackWhen: ['TABLET_PORTRAIT', 'PHONE'] }, adapters);
  narrowQuery.addEventListener('change', () => columns.update({ columns: columnsFor() }));

  const layout = createHeaderContentLayout({ header: [header], contents: [columns.element], backgroundColor: '#fbfbfb' }, adapters);
  document.getElementById('app').append(layout.element);
})();
