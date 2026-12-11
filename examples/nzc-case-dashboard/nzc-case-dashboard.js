/*
 * HTML/CSS conversion of the Appian interface NZC_CaseDashboard (version 2) and its
 * sub-interfaces NZC_SectionWrapperUiComponent, NZC_ActiveTasks,
 * NZC_UiComponent_ActiveTaskCard, and NZC_UiComponent_Paging, built only from the
 * Style library.
 *
 * Sub-interface notes:
 *   - rule!NZC_SectionWrapperUiComponent → inlined as createSectionLayout (pure wrapper).
 *   - rule!NZC_ActiveTasks → createActiveTasks() helper below; data mocked.
 *   - rule!NZC_UiComponent_ActiveTaskCard → createActiveTaskCard() helper below.
 *   - rule!NZC_UiComponent_Paging → omitted (< BATCH_SIZE tasks in mock; no paging rendered).
 *   - rule!NZC_UiComponent_UserPhoto → username text (grid cells cannot host full components).
 *
 * Grid column notes:
 *   - a!gridField_24r3 is the 24.3-versioned form of a!gridField → createGridField.
 *   - a!progressBarField (planned) → percentage text "X%" or "No tasks added".
 *   - recordActions toolbar (newCase) and userFilters are not rendered by the library.
 *
 * Events: 'appian:link' (record links in grid), 'gf:search', 'gf:refresh' bubble from #app.
 */
(function () {
  'use strict';

  const { createSectionLayout } = window.AppianStyleLibrary;
  const { createCardLayout } = window.AppianCardLayout;
  const { createColumnsLayout } = window.AppianColumnsLayout;
  const { createHeaderContentLayout } = window.AppianHeaderContentLayout;
  const { createGridField } = window.AppianGridField;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = window.AppianRichText;
  const { createRecordActionField } = window.AppianRecordActionField;

  const adapters = {
    linkResolver: (link) => `#nzc-case/${encodeURIComponent(String(link.identifier))}`,
  };

  // ── Mock data ────────────────────────────────────────────────────────────────

  // NZC active tasks (rule!NZC_GetActiveTasksByCaseID + rule!NZC_GetTasksBySite, mocked).
  const tasks = [
    {
      id: 1, taskName: 'Schedule maintenance service', isRecordAction: false, recordActionId: null,
      assigneeType: 'POM', plantName: 'Rotterdam Plant', dueDate: 'Dec 08, 2026', daysTilDue: -2,
      isServiceRequest: true, caseId: 2003,
    },
    {
      id: 2, taskName: 'Submit emissions data report', isRecordAction: true, recordActionId: 202,
      assigneeType: 'CSO', plantName: '', dueDate: 'Dec 12, 2026', daysTilDue: 2,
      isServiceRequest: false, caseId: 2002,
    },
    {
      id: 3, taskName: 'Conduct initial site assessment', isRecordAction: true, recordActionId: 203,
      assigneeType: 'POM', plantName: 'Amsterdam Plant', dueDate: 'Dec 20, 2026', daysTilDue: 10,
      isServiceRequest: false, caseId: 2001,
    },
  ];

  // NZC Case records for the "All Cases" grid (a!recordData mocked).
  const cases = [
    {
      id: 1001, name: 'Solar Panel Installation – Site A', createdOn: '11/15/2026 09:00am',
      createdBy: 'john.smith', creatorDisplayName: 'Smith, John',
      statusLabel: 'In Progress', statusId: 2, priorityLabel: 'High', priorityId: 1,
      caseTypeLabel: 'Solar', plantName: 'Amsterdam Plant',
      taskGroupName: 'Installation Phase', completedTasksCount: 3, totalTasksCount: 7,
    },
    {
      id: 1002, name: 'Carbon Offset Verification – Q4', createdOn: '11/20/2026 10:30am',
      createdBy: 'emma.brown', creatorDisplayName: 'Brown, Emma',
      statusLabel: 'Open', statusId: 1, priorityLabel: 'Medium', priorityId: 2,
      caseTypeLabel: 'Carbon', plantName: 'Rotterdam Plant',
      taskGroupName: 'Verification', completedTasksCount: 0, totalTasksCount: 4,
    },
    {
      id: 1003, name: 'Energy Audit – Building B', createdOn: '11/25/2026 02:15pm',
      createdBy: 'peter.jones', creatorDisplayName: 'Jones, Peter',
      statusLabel: 'Completed', statusId: 3, priorityLabel: 'Low', priorityId: 3,
      caseTypeLabel: 'Energy', plantName: 'Utrecht Plant',
      taskGroupName: 'Audit Review', completedTasksCount: 5, totalTasksCount: 5,
    },
    {
      id: 1004, name: 'Waste Reduction Initiative', createdOn: '12/01/2026 11:00am',
      createdBy: 'lisa.meyer', creatorDisplayName: 'Meyer, Lisa',
      statusLabel: 'In Progress', statusId: 2, priorityLabel: 'High', priorityId: 1,
      caseTypeLabel: 'Waste', plantName: 'Den Haag Plant',
      taskGroupName: 'Implementation', completedTasksCount: 1, totalTasksCount: 6,
    },
    {
      id: 1005, name: 'Green Procurement Review', createdOn: '12/05/2026 08:45am',
      createdBy: 'tom.bakker', creatorDisplayName: 'Bakker, Tom',
      statusLabel: 'Open', statusId: 1, priorityLabel: 'Medium', priorityId: 2,
      caseTypeLabel: 'Procurement', plantName: 'Eindhoven Plant',
      taskGroupName: 'Initial Review', completedTasksCount: 0, totalTasksCount: 3,
    },
  ];

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const richText = (value, extra = {}) =>
    createRichTextDisplayField({ labelPosition: 'COLLAPSED', value, ...extra }).element;

  // ── rule!NZC_UiComponent_ActiveTaskCard ──────────────────────────────────────

  const createActiveTaskCard = (task) => {
    const { isRecordAction, recordActionId, taskName, assigneeType, plantName,
            dueDate, daysTilDue, isServiceRequest, caseId } = task;

    // Locked: original demo cases (caseId ≤ 1000) cannot be acted on.
    const isLocked = isRecordAction && caseId !== null && caseId <= 1000;
    // Decorative bar: NEGATIVE (red) if overdue, amber if due within 7 days, invisible otherwise.
    const barColor = daysTilDue < 0 ? 'NEGATIVE' : (daysTilDue < 7 ? '#E6A817' : '#fff');

    // Task name element.
    const taskNameEl = isLocked
      ? richText(
          [richTextIcon({ icon: 'lock' }), ' ', richTextItem({ text: taskName, color: 'SECONDARY' })],
          { tooltip: 'This task is locked. Create your own case to take action.' }
        )
      : richText([richTextItem({ text: taskName, color: 'ACCENT', linkStyle: 'STANDALONE' })]);

    // Info line: service wrench / POM plant name / CSO leaf.
    let infoValue;
    if (isServiceRequest) {
      infoValue = [richTextItem({ text: [richTextIcon({ icon: 'tools' }), ' Service'], size: 'SMALL' })];
    } else if (assigneeType === 'POM') {
      infoValue = [richTextItem({ text: [richTextIcon({ icon: 'map-marker' }), ' ', plantName], size: 'SMALL' })];
    } else {
      infoValue = [richTextItem({ text: [richTextIcon({ icon: 'leaf', color: 'ACCENT' }), ' CSO'], size: 'SMALL' })];
    }

    // Due date line with optional urgency icon.
    const isOverdue = daysTilDue < 0;
    const isWarn = daysTilDue < 7;
    const icon = isOverdue ? 'exclamation-triangle' : 'clock-o';
    const iconColor = isOverdue ? 'NEGATIVE' : '#E6A817';
    const dueDateParts = [`Due: ${dueDate} `];
    if (isOverdue || isWarn) dueDateParts.push(richTextIcon({ icon, color: iconColor }));

    // Inner row: info left, due date right.
    const infoRow = createColumnsLayout({
      columns: [
        { contents: [richText(infoValue, { marginBelow: 'EVEN_LESS' })] },
        { contents: [richText([richTextItem({ text: dueDateParts, size: 'SMALL' })])] },
      ],
      spacing: 'NONE',
    }).element;

    // Skip icon button (a!recordActionField style=TOOLBAR display=ICON).
    const skipBtn = createRecordActionField({
      actions: [{ action: 'skipTask', identifier: recordActionId, label: 'Skip', icon: 'forward' }],
      style: 'TOOLBAR',
      display: 'ICON',
      align: 'END',
    }).element;

    return createCardLayout({
      contents: [
        createColumnsLayout({
          columns: [
            { width: '9X', contents: [taskNameEl, infoRow] },
            { width: '1X', contents: [skipBtn] },
          ],
          spacing: 'NONE',
          alignVertical: 'MIDDLE',
        }).element,
      ],
      marginAbove: 'NONE',
      marginBelow: 'LESS',
      showBorder: false,
      showShadow: true,
      decorativeBarPosition: 'START',
      decorativeBarColor: barColor,
    }).element;
  };

  // ── rule!NZC_ActiveTasks (simplified: flat list, paging omitted for ≤ 10 tasks) ──

  const createActiveTasks = (taskList, columnWidth) => {
    const spacer = createRichTextDisplayField({}).element;
    const contents = taskList.length === 0
      ? [richText(
          ['\n', richTextIcon({ icon: 'clipboard-alt', size: 'EXTRA_LARGE', color: 'SECONDARY' }),
           '\n', richTextItem({ text: 'No tasks.' }), '\n\n'],
          { align: 'CENTER' }
        )]
      : [...taskList.map(createActiveTaskCard), spacer];

    return createColumnsLayout({
      columns: [{ width: columnWidth || 'MEDIUM', contents }],
      spacing: 'NONE',
      alignVertical: 'MIDDLE',
    }).element;
  };

  // ── All Cases grid (a!gridField_24r3) ────────────────────────────────────────

  const grid = createGridField({
    labelPosition: 'COLLAPSED',
    data: cases,
    columns: [
      {
        label: 'Name',
        sortField: 'name',
        value: (row, identifier) => ({
          type: 'recordLink', label: row.name, recordType: 'NZC Case', identifier,
        }),
        width: 'AUTO',
      },
      {
        label: 'Priority',
        sortField: 'priorityId',
        value: (row) => row.priorityLabel,
        align: 'CENTER',
        width: 'NARROW_PLUS',
      },
      {
        label: 'Status',
        sortField: 'statusId',
        value: (row) => row.statusLabel,
        align: 'START',
        width: 'MEDIUM',
      },
      {
        // rule!NZC_UiComponent_UserPhoto simplified to username text.
        label: '',
        value: (row) => row.createdBy,
        align: 'END',
        width: 'ICON',
      },
      {
        label: 'Creator',
        sortField: 'createdBy',
        // Live: user() function + region flag image; mocked as "Last, First — Plant".
        value: (row) => `${row.creatorDisplayName} — ${row.plantName}`,
        align: 'START',
        width: 'AUTO',
      },
      {
        // Live: a!progressBarField (planned; not in library); grid cells accept text only.
        label: 'Tasks Completed',
        value: (row) => row.totalTasksCount === 0
          ? 'No tasks added'
          : `${Math.round((row.completedTasksCount / row.totalTasksCount) * 100)}%`,
        align: 'START',
        width: 'NARROW_PLUS',
      },
      {
        label: '',
        value: (row) => row.completedTasksCount !== 0
          ? `${row.completedTasksCount}/${row.totalTasksCount}`
          : '-',
        align: 'START',
        width: 'ICON',
      },
    ],
    initialSorts: [
      { field: 'priorityId', ascending: false },
      { field: 'createdOn', ascending: true },
    ],
    pageSize: 10,
    rowHeader: 1,
    borderStyle: 'LIGHT',
    showSearchBox: true,
    showRefreshButton: true,
    searchPlaceholder: 'Search NZC Cases',
  }, adapters).element;

  // ── Sections (rule!NZC_SectionWrapperUiComponent inlined as createSectionLayout) ──

  const activeTasksSection = createSectionLayout({
    label: 'Active Tasks',
    labelHeadingTag: 'H2',
    labelColor: 'STANDARD',
    contents: [createActiveTasks(tasks, 'MEDIUM')],
  }).element;

  const allCasesSection = createSectionLayout({
    label: 'All Cases',
    labelHeadingTag: 'H2',
    labelColor: 'STANDARD',
    contents: [
      createCardLayout({
        contents: [grid],
        height: 'AUTO',
        style: 'NONE',
        padding: 'STANDARD',
        marginBelow: 'STANDARD',
        showBorder: false,
        showShadow: true,
      }).element,
    ],
  }).element;

  // ── Main layout ───────────────────────────────────────────────────────────────

  const layout = createHeaderContentLayout({
    header: [],
    contents: [
      createColumnsLayout({
        columns: [
          { width: 'MEDIUM', contents: [activeTasksSection] },
          { width: 'AUTO', contents: [allCasesSection] },
        ],
        stackWhen: ['PHONE', 'TABLET_PORTRAIT'],
      }, adapters).element,
    ],
    backgroundColor: 'TRANSPARENT',
  }, adapters);

  document.getElementById('app').append(layout.element);
}());
