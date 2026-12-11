/*
 * HTML/CSS conversion of the Appian interface AD_ITSupportAdminDashboard
 * (019af7a5-5b49-4002-b06c-2d475df7aff8, version 2) and its card rules
 * AD_CMPT_LandingPageAlertCard / AD_CMPT_LandingPageTaskCard, built only from the Style library.
 * Record data (AD Request rows, the New Catalog Item action) is mocked with the values the live
 * page showed. Events: 'appian:link' (cards), 'bw:click' (Start), 'raf:action', 'gf:search',
 * 'gf:refresh' bubble from #app.
 */
(function () {
  'use strict';
  const { createSectionLayout } = window.AppianStyleLibrary;
  const { createCardLayout } = window.AppianCardLayout;
  const { createColumnsLayout } = window.AppianColumnsLayout;
  const { createHeaderContentLayout } = window.AppianHeaderContentLayout;
  const { createSideBySideLayout } = window.AppianSideBySideLayout;
  const { createButtonArrayLayout } = window.AppianButtonArrayLayout;
  const { createTagField } = window.AppianTagField;
  const { createStampField } = window.AppianStampField;
  const { createRecordActionField } = window.AppianRecordActionField;
  const { createGridField } = window.AppianGridField;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = window.AppianRichText;

  const alerts = [
    { userFullName: 'IT Support', label: 'High Priority Request', message: 'Urgent hardware request requires immediate attention', timestamp: '10/01/2026 01:19:11 PM EST' },
    { userFullName: 'System', label: 'Inventory Alert', message: 'MacBook Pro inventory is running low', timestamp: '10/06/2026 06:58:05 PM EST' },
  ];
  const links = [
    { icon: 'phone', label: 'Vendor Contacts' },
    { icon: 'file-text', label: 'Procurement Guidelines' },
    { icon: 'clipboard', label: 'Inventory Management' },
  ];
  const tasks = [
    { assignedDate: '09/30/2026 10:40:06 PM EST', assignees: 'IT Support Team', label: 'Process laptop request for John Smith' },
    { assignedDate: '09/29/2026 11:33:09 AM EST', assignees: 'Admin Team', label: 'Update catalog availability status' },
  ];
  // Mock AD Request records (the live employee usernames were empty).
  const requests = [
    { requestId: 1, employee: null, requestType: 'Software Installation', priority: 'Critical', status: 'Submitted' },
    { requestId: 2, employee: null, requestType: 'Incident Report', priority: 'Medium', status: 'Submitted' },
    { requestId: 3, employee: null, requestType: 'Incident Report', priority: 'Critical', status: 'Resolved' },
    { requestId: 4, employee: null, requestType: 'Service Request', priority: 'High', status: 'Cancelled' },
    { requestId: 5, employee: null, requestType: 'Hardware Request', priority: 'Low', status: 'Resolved' },
  ];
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

  // "Alerts 2" / "Tasks 2" heading row inside an unlabeled section.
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
    contents: [
      createSideBySideLayout({
        items: [{ width: 'MINIMIZE', item: richText([richTextItem({ text: 'IT Support Admin Dashboard', size: 'MEDIUM_PLUS' })], { marginBelow: 'NONE', align: 'LEFT' }) }],
        alignVertical: 'TOP',
      }).element,
      createButtonArrayLayout({ buttons: [{ label: 'Start', value: 'startProcess' }] }).element,
    ],
    padding: 'STANDARD',
    marginBelow: 'NONE',
    showBorder: false,
    style: '#2A3445',
    height: 'AUTO',
  }).element;

  const grid = createGridField({
    label: '',
    labelPosition: 'ABOVE',
    data: requests,
    columns: [
      { label: 'Request ID', sortField: 'requestId', value: (row, identifier) => ({ type: 'recordLink', label: String(row.requestId), recordType: 'AD Request', identifier }) },
      { label: 'Employee', sortField: 'employee', value: (row) => row.employee ?? '' },
      { label: 'Request Type', sortField: 'requestType', value: (row) => row.requestType },
      { label: 'Priority', sortField: 'priority', value: (row) => row.priority },
      { label: 'Status', sortField: 'status', value: (row) => row.status },
    ],
    initialSorts: [{ field: 'requestId', ascending: true }],
    pageSize: 5,
    rowHeader: 1,
    showSearchBox: true,
    showRefreshButton: true,
    searchPlaceholder: 'Search AD Requests',
    borderStyle: 'LIGHT',
    shadeAlternateRows: false,
    pagingControls: 'ROW_COUNT',
  }, adapters).element;

  const pending = labeledSection('Pending Requests', [createCardLayout({
    contents: [grid], shape: 'SEMI_ROUNDED', padding: 'LESS', marginBelow: 'STANDARD', showBorder: true, style: 'NONE', height: 'AUTO',
  }).element]);

  const quickAction = labeledSection('Quick Action', [createRecordActionField({
    actions: [{ action: 'newCatalogItem', label: 'New Catalog Item', icon: 'plus' }],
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
    { width: 'AUTO', contents: [pending] },
    { width: sideWidth(), contents: right },
  ];
  const columns = createColumnsLayout({ columns: columnsFor(), marginAbove: 'STANDARD', stackWhen: ['TABLET_PORTRAIT', 'PHONE'] }, adapters);
  narrowQuery.addEventListener('change', () => columns.update({ columns: columnsFor() }));

  const layout = createHeaderContentLayout({ header: [header], contents: [columns.element], backgroundColor: '#fbfbfb' }, adapters);
  document.getElementById('app').append(layout.element);
})();
