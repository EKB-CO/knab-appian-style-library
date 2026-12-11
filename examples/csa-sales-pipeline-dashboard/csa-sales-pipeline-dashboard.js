/*
 * Vanilla JS conversion of the Appian SAIL interface (CSA Sales Pipeline Dashboard).
 * Built only from Style library window globals.
 *
 * Library components used: AppianBillboardLayout, AppianImageField, AppianDropdownField,
 *   AppianSectionLayout, AppianCardLayout, AppianColumnsLayout, AppianSideBySideLayout,
 *   AppianTagField, AppianStampField, AppianGridField, AppianRichText.
 *
 * Sub-interfaces inlined from their SAIL source:
 *   - rule!CSA_CMPT_LandingPageAlertCard  → alertCard(alert)
 *   - rule!CSA_CMPT_LandingPageTaskCard   → taskCard(task)
 *   - rule!ESC_CSAAllRecordsPage          → createAllRecordsSection()
 *
 * Record data is mocked — live queries need a backend REST endpoint.
 */
(function () {
  'use strict';

  // ── Library constructors ──────────────────────────────────────────────────
  const { createBillboardLayout }                              = window.AppianBillboardLayout;
  const { createImageField }                                   = window.AppianImageField;
  const { createDropdownField }                                = window.AppianDropdownField;
  const { createSectionLayout }                                = window.AppianStyleLibrary;
  const { createCardLayout }                                   = window.AppianCardLayout;
  const { createColumnsLayout }                                = window.AppianColumnsLayout;
  const { createSideBySideLayout }                             = window.AppianSideBySideLayout;
  const { createTagField }                                     = window.AppianTagField;
  const { createStampField }                                   = window.AppianStampField;
  const { createGridField }                                    = window.AppianGridField;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = window.AppianRichText;

  // ── Mock data ─────────────────────────────────────────────────────────────

  const alerts = [
    { userFullName: 'John Doe',     label: 'New Lead Assignment', message: 'You have been assigned a new lead from Tech Solutions Inc.', timestamp: '09/27/2026 01:32:10 AM EST' },
    { userFullName: 'Jane Smith',   label: 'Follow-up Required',  message: 'Lead ABC Corp requires immediate follow-up',                  timestamp: '09/16/2026 09:06:55 PM EST' },
    { userFullName: 'Amanda Brown', label: 'New Lead Assignment', message: 'You have been assigned a new lead from Tech Solutions Inc.', timestamp: '09/29/2026 01:32:10 AM EST' },
    { userFullName: 'Adam Solomon', label: 'Follow-up Required',  message: 'Lead MM Corp requires immediate follow-up',                   timestamp: '10/15/2026 09:06:55 PM EST' },
  ];

  const tasks = [
    { assignedDate: '09/26/2026 03:37:37 AM EST', assignees: 'John Doe',       label: 'Follow up with Tech Solutions Inc.'           },
    { assignedDate: '10/01/2026 08:51:42 PM EST', assignees: 'Jane Smith',     label: 'Send proposal to Global Innovations'           },
    { assignedDate: '10/05/2026 10:15:00 AM EST', assignees: 'Michael Brown',  label: 'Schedule discovery call with Apex Corp'        },
    { assignedDate: '10/10/2026 01:20:30 PM EST', assignees: 'Emily Davis',    label: 'Review contract terms for Vertex LLC'          },
    { assignedDate: '10/14/2026 04:45:10 PM EST', assignees: 'John Doe',       label: 'Prepare demo presentation for Nexus Systems'   },
    { assignedDate: '10/18/2026 09:10:55 AM EST', assignees: 'Jane Smith',     label: 'Send pricing options to Quantum Industries'    },
    { assignedDate: '10/22/2026 11:30:00 AM EST', assignees: 'Michael Brown',  label: 'Finalize onboarding steps for Pinnacle Group'  },
  ];

  const links = [
    { icon: 'BOOK',       stampColor: '#1F6F8B', label: 'Sales Playbook',  subtitle: 'Talk tracks & discovery tips' },
    { icon: 'FILE-PDF-O', stampColor: '#C45C26', label: 'Pricing Guide',   subtitle: 'Packages & discount bands'    },
    { icon: 'LINE-CHART', stampColor: '#2A3445', label: 'Pipeline Report', subtitle: 'Weekly conversion view'       },
    { icon: 'USERS',      stampColor: '#3D5A5B', label: 'Team Directory',  subtitle: 'Owners & specialists'         },
  ];

  const kpis = [
    { icon: 'USER-PLUS',      label: 'Open Leads', value: '15',                   color: '#1F6F8B' },
    { icon: 'BRIEFCASE',      label: 'Prospects',  value: '15',                   color: '#2A3445' },
    { icon: 'BELL',           label: 'Alerts',     value: String(alerts.length),  color: '#C45C26' },
    { icon: 'CHECK-SQUARE-O', label: 'My Tasks',   value: String(tasks.length),   color: '#3D5A5B' },
  ];

  const leads = [
    { leadId: 'CSA-001', firstName: 'James',  company: 'Tech Solutions Inc.', status: 'New',        score: 85 },
    { leadId: 'CSA-002', firstName: 'Maria',  company: 'Global Innovations',  status: 'Contacted',  score: 72 },
    { leadId: 'CSA-003', firstName: 'Robert', company: 'Apex Corp',           status: 'Qualified',  score: 91 },
    { leadId: 'CSA-004', firstName: 'Susan',  company: 'Vertex LLC',          status: 'Proposal',   score: 68 },
    { leadId: 'CSA-005', firstName: 'Daniel', company: 'Nexus Systems',       status: 'New',        score: 55 },
    { leadId: 'CSA-006', firstName: 'Angela', company: 'Quantum Industries',  status: 'Contacted',  score: 79 },
    { leadId: 'CSA-007', firstName: 'Kevin',  company: 'Pinnacle Group',      status: 'Closed Won', score: 95 },
  ];

  // ── Helpers ───────────────────────────────────────────────────────────────

  const rt = (value, extra = {}) =>
    createRichTextDisplayField({ labelPosition: 'COLLAPSED', value, ...extra }).element;

  function sectionHeader({ icon, bgColor, stampSize, headingValue, tagCount, tagColor }) {
    const items = [
      { width: 'MINIMIZE', item: createStampField({ icon, backgroundColor: bgColor, size: stampSize }).element },
      { width: 'MINIMIZE', item: rt(headingValue) },
    ];
    if (tagCount != null) {
      items.push({ width: 'MINIMIZE', item: createTagField({ labelPosition: 'COLLAPSED', tags: [{ text: tagCount, backgroundColor: tagColor }], size: 'SMALL' }).element });
    }
    return createSideBySideLayout({ items, alignVertical: 'MIDDLE', spacing: 'STANDARD', marginBelow: 'STANDARD' }).element;
  }

  // ── rule!CSA_CMPT_LandingPageAlertCard ───────────────────────────────────
  // Icon and colour switch on label: "Follow-up Required" → CLOCK-O/#C45C26, else BELL/#1F6F8B.

  function alertCard(alert) {
    const isFollowUp = String(alert.label) === 'Follow-up Required';
    return createCardLayout({
      contents: [rt([
        richTextIcon({ icon: isFollowUp ? 'CLOCK-O' : 'BELL', color: isFollowUp ? '#C45C26' : '#1F6F8B', size: 'MEDIUM' }),
        richTextItem({ text: `  ${alert.label}`, style: 'STRONG', size: 'MEDIUM' }),
        '\n',
        richTextItem({ text: alert.userFullName, style: 'STRONG', color: 'SECONDARY', size: 'SMALL' }),
        richTextItem({ text: ` · ${alert.message}`, size: 'SMALL' }),
        '\n',
        richTextItem({
          text: [richTextIcon({ icon: 'calendar', color: 'SECONDARY', size: 'SMALL' }), ` ${alert.timestamp}`],
          color: 'SECONDARY', size: 'SMALL',
        }),
      ])],
      shape: 'SEMI_ROUNDED', padding: 'STANDARD', marginBelow: 'LESS', showBorder: true, style: '#FFFFFF',
    }).element;
  }

  // ── rule!CSA_CMPT_LandingPageTaskCard ────────────────────────────────────

  function taskCard(task) {
    const row1 = createSideBySideLayout({
      items: [
        { width: 'MINIMIZE', item: createStampField({ icon: 'CHECK-SQUARE-O', backgroundColor: '#2A3445', size: 'TINY' }).element },
        { item: rt([richTextItem({ text: task.label, color: 'STANDARD', style: 'STRONG', size: 'MEDIUM' })], { marginBelow: 'NONE' }) },
      ],
      alignVertical: 'MIDDLE', spacing: 'STANDARD', marginBelow: 'LESS',
    }).element;

    const row2 = createSideBySideLayout({
      items: [
        { item: rt([richTextIcon({ icon: 'user', color: 'SECONDARY', size: 'SMALL' }), ' ', richTextItem({ text: task.assignees, size: 'SMALL', color: 'SECONDARY' })]) },
        { width: 'MINIMIZE', item: rt([richTextIcon({ icon: 'clock-o', color: 'SECONDARY', size: 'SMALL' }), ' ', richTextItem({ text: task.assignedDate, color: 'SECONDARY', size: 'SMALL' })]) },
      ],
      alignVertical: 'MIDDLE',
    }).element;

    return createCardLayout({
      contents: [row1, row2],
      shape: 'SEMI_ROUNDED', padding: 'STANDARD', marginBelow: 'LESS', showBorder: true, style: '#FFFFFF',
    }).element;
  }

  // ── rule!ESC_CSAAllRecordsPage ────────────────────────────────────────────
  // choose(wherecontains(local!selectedRecord, local!recordOptions), grid1…grid16)
  // Implemented as a dropdown + single grid that swaps on selection change.

  function rlCol(label, field, recordType) {
    return { label, sortField: field, value: (row, id) => ({ type: 'recordLink', label: String(row[field] ?? ''), recordType, identifier: id }) };
  }
  function txCol(label, field) {
    return { label, sortField: field, value: (row) => String(row[field] ?? '') };
  }

  const ALL_RECORDS_GRIDS = {
    Cases:               { label: 'CSA Cases',                recordType: 'CSA Case',                   data: [{ caseNumber: 'CASE-001', title: 'Login issues on portal',         status: 'Open',        priority: 'High'    }, { caseNumber: 'CASE-002', title: 'Billing discrepancy Q3',         status: 'In Progress', priority: 'Medium'  }, { caseNumber: 'CASE-003', title: 'Feature request: bulk export',   status: 'Closed',      priority: 'Low'     }], columns: [rlCol('Case Number', 'caseNumber', 'CSA Case'), txCol('Title', 'title'), txCol('Status', 'status'), txCol('Priority', 'priority')] },
    Tasks:               { label: 'CSA Tasks',                recordType: 'CSA Task',                   data: [{ taskName: 'Follow up with Tech Solutions', status: 'Open', dueDate: '10/15/2026' }, { taskName: 'Send proposal to Global Inno.', status: 'In Progress', dueDate: '10/20/2026' }, { taskName: 'Schedule call with Apex Corp', status: 'Completed', dueDate: '10/10/2026' }],  columns: [rlCol('Task', 'taskName', 'CSA Task'), txCol('Status', 'status'), txCol('Due Date', 'dueDate')] },
    Leads:               { label: 'CSA Leads',                recordType: 'CSA Lead',                   data: [{ leadId: 'CSA-001', firstName: 'James', company: 'Tech Solutions Inc.', score: 85 }, { leadId: 'CSA-002', firstName: 'Maria', company: 'Global Innovations', score: 72 }, { leadId: 'CSA-003', firstName: 'Robert', company: 'Apex Corp', score: 91 }], columns: [rlCol('Lead ID', 'leadId', 'CSA Lead'), txCol('Name', 'firstName'), txCol('Company', 'company'), txCol('Score', 'score')] },
    Prospects:           { label: 'CSA Prospects',            recordType: 'CSA Prospect',               data: [{ prospectId: 'P-001', needs: 'CRM integration', leadId: 'CSA-001', isActive: true }, { prospectId: 'P-002', needs: 'Automated billing', leadId: 'CSA-002', isActive: true }, { prospectId: 'P-003', needs: 'Analytics suite', leadId: 'CSA-003', isActive: false }], columns: [rlCol('Prospect ID', 'prospectId', 'CSA Prospect'), txCol('Needs', 'needs'), txCol('Lead ID', 'leadId'), txCol('Active', 'isActive')] },
    Activities:          { label: 'CSA Activities',           recordType: 'CSA Activity',               data: [{ subject: 'Discovery call', status: 'Completed', prospectId: 'P-001' }, { subject: 'Demo presentation', status: 'Scheduled', prospectId: 'P-002' }, { subject: 'Proposal review', status: 'In Progress', prospectId: 'P-003' }], columns: [rlCol('Subject', 'subject', 'CSA Activity'), txCol('Status', 'status'), txCol('Prospect ID', 'prospectId')] },
    Stakeholders:        { label: 'CSA Stakeholders',         recordType: 'CSA Stakeholder',            data: [{ name: 'Alice Turner', title: 'VP of Engineering', influenceLevel: 'High' }, { name: 'Bob Nguyen', title: 'CTO', influenceLevel: 'High' }, { name: 'Carol Morris', title: 'Procurement Lead', influenceLevel: 'Medium' }], columns: [rlCol('Name', 'name', 'CSA Stakeholder'), txCol('Title', 'title'), txCol('Influence', 'influenceLevel')] },
    Quotes:              { label: 'CSA Quotes',               recordType: 'CSA Quote',                  data: [{ quoteNumber: 'Q-2026-001', status: 'Draft', totalAmount: '$12,500' }, { quoteNumber: 'Q-2026-002', status: 'Sent', totalAmount: '$8,750' }, { quoteNumber: 'Q-2026-003', status: 'Accepted', totalAmount: '$21,000' }], columns: [rlCol('Quote Number', 'quoteNumber', 'CSA Quote'), txCol('Status', 'status'), txCol('Amount', 'totalAmount')] },
    Proposals:           { label: 'CSA Proposals',            recordType: 'CSA Proposal',               data: [{ proposalId: 'PROP-001', status: 'Draft', prospectId: 'P-001' }, { proposalId: 'PROP-002', status: 'Submitted', prospectId: 'P-002' }, { proposalId: 'PROP-003', status: 'Won', prospectId: 'P-003' }], columns: [rlCol('Proposal ID', 'proposalId', 'CSA Proposal'), txCol('Status', 'status'), txCol('Prospect ID', 'prospectId')] },
    Contracts:           { label: 'CSA Contracts',            recordType: 'CSA Contract',               data: [{ contractId: 'CON-001', status: 'Active', prospectId: 'P-001' }, { contractId: 'CON-002', status: 'Pending', prospectId: 'P-002' }, { contractId: 'CON-003', status: 'Expired', prospectId: 'P-003' }], columns: [rlCol('Contract ID', 'contractId', 'CSA Contract'), txCol('Status', 'status'), txCol('Prospect ID', 'prospectId')] },
    Comments:            { label: 'CSA Comments',             recordType: 'CSA Comment',                data: [{ commentId: 1, comment: 'Initial contact established.', prospectId: 'P-001' }, { commentId: 2, comment: 'Follow-up scheduled.', prospectId: 'P-002' }, { commentId: 3, comment: 'Demo went well.', prospectId: 'P-003' }], columns: [rlCol('Comment ID', 'commentId', 'CSA Comment'), txCol('Comment', 'comment'), txCol('Prospect ID', 'prospectId')] },
    'Case Types':        { label: 'CSA Case Types',           recordType: 'CSA Case Type',              data: [{ typeName: 'Technical Support', prefix: 'TECH', defaultPriority: 'High' }, { typeName: 'Billing Issue', prefix: 'BILL', defaultPriority: 'Medium' }, { typeName: 'Feature Request', prefix: 'FEAT', defaultPriority: 'Low' }], columns: [rlCol('Type Name', 'typeName', 'CSA Case Type'), txCol('Prefix', 'prefix'), txCol('Default Priority', 'defaultPriority')] },
    'Case Categories':   { label: 'CSA Case Categories',      recordType: 'CSA Case Category',          data: [{ categoryName: 'Software', defaultPriority: 'High' }, { categoryName: 'Hardware', defaultPriority: 'Medium' }, { categoryName: 'Network', defaultPriority: 'High' }], columns: [rlCol('Category', 'categoryName', 'CSA Case Category'), txCol('Default Priority', 'defaultPriority')] },
    'Prospect Statuses': { label: 'Prospect Statuses',        recordType: 'CSA Ref Prospect Status',    data: [{ value: 'New', sortOrder: 1 }, { value: 'Contacted', sortOrder: 2 }, { value: 'Qualified', sortOrder: 3 }, { value: 'Closed Won', sortOrder: 5 }], columns: [rlCol('Value', 'value', 'CSA Ref Prospect Status'), txCol('Sort Order', 'sortOrder')] },
    'Activity Types':    { label: 'Activity Types',           recordType: 'CSA Ref Activity Type',      data: [{ value: 'Call', sortOrder: 1 }, { value: 'Email', sortOrder: 2 }, { value: 'Meeting', sortOrder: 3 }, { value: 'Demo', sortOrder: 4 }], columns: [rlCol('Value', 'value', 'CSA Ref Activity Type'), txCol('Sort Order', 'sortOrder')] },
    'Lead Classifications': { label: 'Lead Classifications',  recordType: 'CSA Ref Lead Classification', data: [{ value: 'Hot', sortOrder: 1 }, { value: 'Warm', sortOrder: 2 }, { value: 'Cold', sortOrder: 3 }], columns: [rlCol('Value', 'value', 'CSA Ref Lead Classification'), txCol('Sort Order', 'sortOrder')] },
    'Lead Statuses':     { label: 'Lead Statuses',            recordType: 'CSA Ref Lead Status',        data: [{ value: 'New', sortOrder: 1 }, { value: 'Contacted', sortOrder: 2 }, { value: 'Qualified', sortOrder: 3 }, { value: 'Closed', sortOrder: 5 }], columns: [rlCol('Value', 'value', 'CSA Ref Lead Status'), txCol('Sort Order', 'sortOrder')] },
  };
  const RECORD_OPTIONS = Object.keys(ALL_RECORDS_GRIDS);

  function createAllRecordsSection(adapters) {
    let selectedRecord = 'Cases';
    let currentGrid = null;
    const gridContainer = document.createElement('div');

    function renderGrid() {
      gridContainer.innerHTML = '';
      const cfg = ALL_RECORDS_GRIDS[selectedRecord];
      if (!cfg) return;
      currentGrid = createGridField({
        label: cfg.label, labelPosition: 'ABOVE',
        data: cfg.data, columns: cfg.columns,
        pageSize: 10, showSearchBox: true, showRefreshButton: true, borderStyle: 'LIGHT',
      }, { linkResolver: (link) => `#${link.recordType.toLowerCase().replace(/\s+/g, '-')}/${link.identifier}` });
      gridContainer.append(currentGrid.element);
    }

    const dropdown = createDropdownField({
      label: 'Record Type', labelPosition: 'ABOVE',
      choiceLabels: RECORD_OPTIONS, choiceValues: RECORD_OPTIONS,
      value: selectedRecord, required: true, searchDisplay: 'AUTO',
    });
    dropdown.element.addEventListener('input', (e) => {
      const val = e.target.value;
      if (val && val !== selectedRecord) { selectedRecord = val; renderGrid(); }
    });

    renderGrid();

    const section = createSectionLayout({
      label: 'All CSA Records', labelSize: 'MEDIUM', marginBelow: 'STANDARD',
      contents: [dropdown.element],
    });

    const wrapper = document.createDocumentFragment();
    wrapper.append(section.element, gridContainer);
    const container = document.createElement('div');
    container.append(section.element, gridContainer);
    return { element: container };
  }

  // ── Billboard ─────────────────────────────────────────────────────────────

  const billboardTitleValue = [
    richTextItem({ text: [richTextIcon({ icon: 'line-chart', color: '#F4A261', size: 'MEDIUM_PLUS' }), '  Customer Service Auto'], color: '#F4A261', size: 'MEDIUM', style: 'STRONG' }),
    '\n',
    richTextItem({ text: 'Sales Pipeline',  color: '#FFFFFF', size: 'LARGE',  style: 'STRONG' }),
    '\n',
    richTextItem({ text: 'Track leads, prospects, and follow-ups in one place.', color: '#E8EEF2', size: 'MEDIUM' }),
  ];

  const kpiSbsItems = kpis.flatMap((kpi) => [
    { width: 'MINIMIZE', item: createStampField({ icon: kpi.icon, backgroundColor: kpi.color, size: 'MEDIUM' }).element },
    { width: 'MINIMIZE', item: rt([richTextItem({ text: kpi.value, size: 'MEDIUM_PLUS', style: 'STRONG', color: 'STANDARD' }), '\n', richTextItem({ text: kpi.label + '   ' })]) },
  ]);

  // a!barOverlay(style:"DARK") — dark semi-transparent bar wrapping billboard contents
  const overlayBar = document.createElement('div');
  overlayBar.style.cssText = 'background:rgba(0,0,0,0.60);padding:16px 24px;width:100%;box-sizing:border-box';
  overlayBar.style.setProperty('--rt-color-standard',  '#ffffff');
  overlayBar.style.setProperty('--rt-color-secondary', 'rgba(255,255,255,0.72)');
  overlayBar.append(createSideBySideLayout({
    items: [{ item: rt(billboardTitleValue, { marginBelow: 'NONE' }) }, ...kpiSbsItems],
    alignVertical: 'MIDDLE', spacing: 'STANDARD', marginBelow: 'NONE',
  }).element);

  const billboard = createBillboardLayout({
    backgroundMedia: { type: 'webImage', source: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=80' },
    backgroundColor: '#2A3445',
    height: 'SHORT',
    marginBelow: 'NONE',
    overlay: overlayBar,
  });

  // ── Left column ───────────────────────────────────────────────────────────

  const alertsSection = createSectionLayout({
    contents: [
      sectionHeader({ icon: 'BELL', bgColor: '#C45C26', stampSize: 'EXTRA_TINY', headingValue: [richTextItem({ text: 'Alerts', style: 'STRONG', size: 'MEDIUM_PLUS' })], tagCount: alerts.length, tagColor: '#C45C26' }),
      ...alerts.map(alertCard),
    ],
    marginAbove: 'NONE', marginBelow: 'STANDARD',
  }).element;

  const tasksSection = createSectionLayout({
    contents: [
      sectionHeader({ icon: 'CHECK-SQUARE-O', bgColor: '#2A3445', stampSize: 'TINY', headingValue: [richTextItem({ text: 'Tasks', style: 'STRONG', size: 'MEDIUM_PLUS' })], tagCount: tasks.length, tagColor: '#2A3445' }),
      ...tasks.map(taskCard),
    ],
    marginBelow: 'STANDARD',
  }).element;

  // ── Centre column ─────────────────────────────────────────────────────────

  const leadsAdapters = { linkResolver: (link) => `#csa-lead/${encodeURIComponent(String(link.identifier))}` };

  const recentLeadsCard = createCardLayout({
    contents: [
      createImageField({ labelPosition: 'COLLAPSED', images: { type: 'webImage', source: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&q=80', altText: 'Sales team collaborating' }, size: 'LARGE', isThumbnail: false }).element,
      createGridField({
        labelPosition: 'COLLAPSED', data: leads,
        columns: [
          { label: 'Lead ID',  sortField: 'leadId',    value: (row, id) => ({ type: 'recordLink', label: row.leadId,    recordType: 'CSA Lead', identifier: id }) },
          { label: 'Name',     sortField: 'firstName', value: (row) => row.firstName },
          { label: 'Company',  sortField: 'company',   value: (row) => row.company   },
          { label: 'Status',   sortField: 'status',    value: (row) => row.status    },
          { label: 'Score',    sortField: 'score',     value: (row) => String(row.score) },
        ],
        pageSize: 5, rowHeader: 1, showSearchBox: true, showRefreshButton: true,
        borderStyle: 'LIGHT', shadeAlternateRows: true, pagingControls: 'ROW_COUNT',
        searchPlaceholder: 'Search CSA Leads',
      }, leadsAdapters).element,
    ],
    shape: 'SEMI_ROUNDED', padding: 'LESS', marginBelow: 'STANDARD',
    showBorder: true, style: '#FFFFFF', decorativeBarPosition: 'START', decorativeBarColor: '#1F6F8B',
  }).element;

  const recentLeadsSection = createSectionLayout({
    contents: [
      sectionHeader({ icon: 'USERS', bgColor: '#1F6F8B', stampSize: 'EXTRA_TINY', headingValue: [richTextItem({ text: 'Recent Leads', style: 'STRONG', size: 'MEDIUM_PLUS' }), '\n', richTextItem({ text: 'Newest opportunities across your pipeline', color: 'SECONDARY', size: 'SMALL' })], tagCount: null }),
      recentLeadsCard,
    ],
    marginBelow: 'STANDARD',
  }).element;

  // rule!ESC_CSAAllRecordsPage
  const allRecordsInner = createAllRecordsSection();
  const allRecordsSection = createSectionLayout({
    contents: [
      sectionHeader({ icon: 'DATABASE', bgColor: '#3D5A5B', stampSize: 'TINY', headingValue: [richTextItem({ text: 'All CSA Records', style: 'STRONG', size: 'MEDIUM_PLUS' }), '\n', richTextItem({ text: 'Browse every record type from one place', color: 'SECONDARY', size: 'SMALL' })], tagCount: null }),
    ],
    marginBelow: 'STANDARD',
  });
  // Append the all-records component (section + grid) after the header section
  const centreInner = document.createElement('div');
  centreInner.append(recentLeadsSection, allRecordsSection.element, allRecordsInner.element);

  // ── Right column ──────────────────────────────────────────────────────────

  const quickLinksSection = createSectionLayout({
    contents: [
      sectionHeader({ icon: 'BOLT', bgColor: '#F4A261', stampSize: 'EXTRA_TINY', headingValue: [richTextItem({ text: 'Quick Links', style: 'STRONG', size: 'MEDIUM_PLUS' })], tagCount: null }),
      ...links.map((link) =>
        createCardLayout({
          contents: [createSideBySideLayout({
            items: [
              { width: 'MINIMIZE', item: createStampField({ icon: link.icon, backgroundColor: link.stampColor, size: 'SMALL' }).element },
              { item: rt([richTextItem({ text: link.label, style: 'STRONG', size: 'MEDIUM' }), '\n', richTextItem({ text: link.subtitle, color: 'SECONDARY', size: 'SMALL' })]) },
            ],
            alignVertical: 'MIDDLE', spacing: 'STANDARD',
          }).element],
          shape: 'SEMI_ROUNDED', padding: 'STANDARD', marginBelow: 'LESS', showBorder: true, style: '#FFFFFF',
        }).element
      ),
    ],
    marginBelow: 'STANDARD',
  }).element;

  const teamCard = createCardLayout({
    contents: [
      createImageField({ labelPosition: 'COLLAPSED', images: { type: 'webImage', source: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80', altText: 'Team planning session' }, size: 'LARGE', isThumbnail: false }).element,
      rt([richTextItem({ text: "This week's focus", style: 'STRONG', size: 'MEDIUM' }), '\n', richTextItem({ text: 'Prioritize follow-ups on high-score leads and move qualified prospects toward proposal.', color: 'SECONDARY', size: 'SMALL' })], { marginAbove: 'STANDARD' }),
    ],
    shape: 'SEMI_ROUNDED', padding: 'STANDARD', showBorder: true, style: '#F7F5F2',
    decorativeBarPosition: 'TOP', decorativeBarColor: '#1F6F8B',
  }).element;

  // ── Responsive columns ────────────────────────────────────────────────────

  const narrowQuery = window.matchMedia('(min-width: 769px) and (max-width: 1280px)');
  const sideWidth = () => (narrowQuery.matches ? 'NARROW' : 'NARROW_PLUS');
  const columnsFor = () => [
    { width: sideWidth(), contents: [alertsSection, tasksSection]           },
    { width: 'AUTO',      contents: [centreInner]                           },
    { width: sideWidth(), contents: [quickLinksSection, teamCard]           },
  ];

  const columns = createColumnsLayout(
    { columns: columnsFor(), marginAbove: 'STANDARD', stackWhen: ['TABLET_PORTRAIT', 'PHONE'] },
    leadsAdapters,
  );
  narrowQuery.addEventListener('change', () => columns.update({ columns: columnsFor() }));

  // ── Mount ─────────────────────────────────────────────────────────────────
  function mount() { document.getElementById('app').append(billboard.element, columns.element); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
