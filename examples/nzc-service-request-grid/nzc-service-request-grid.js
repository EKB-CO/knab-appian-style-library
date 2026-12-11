/*
 * HTML/CSS conversion of the Appian SAIL interface NZC Service Request grid
 * (a!gridField_24r3 with a!recordData source), built only from the Style library.
 * Record data is mocked. The page renders the full-width view (no ri!technician filter).
 *
 * Notes on SAIL features that cannot be represented in the library grid:
 *   - a!tagField in the UPDATED cell → plain recency text
 *   - a!imageField (equipment type image) → equipment type text
 *   - rule!NZC_UiComponent_UserPhoto in TECHNICIAN cell → technician name text
 *   - a!recordActionField in TECHNICIAN cell → dynamicLink ("Assign Tech")
 *   - userFilters (server-side record-type filters) → not supported
 *   - refreshAfter: "RECORD_ACTION" → listen to 'gf:refresh' and re-render externally
 *
 * Events: 'appian:link' (Assign Tech dynamic link), 'gf:search', 'gf:refresh' bubble from #app.
 */
(function () {
  'use strict';
  const { createGridField } = window.AppianGridField;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = window.AppianRichText;

  // NZC_ORIGINAL_SERVICE_REQUEST_MAXIMUM_ID: pre-loaded test data is locked
  const NZC_ORIGINAL_REQUEST_MAX_ID = 3;

  const requests = [
    {
      id: 1,
      title: 'Replace HVAC filter unit',
      createdOn: '09/15/2026',
      updatedOn: '10/01/2026',
      isComplete: true,
      daysSinceUpdate: 0,
      assignedTech: 'sarah.chen',
      installationId: 'INST-001',
      requestTypeIcon: 'wrench',
      requestTypeLabel: 'Maintenance',
      statusLabel: 'Resolved',
      customerName: 'Green Tower Corp',
      equipmentModel: 'Carrier 50XC',
      equipmentType: 'HVAC',
      installationDate: '03/15/2023',
      technicianName: 'Sarah Chen',
    },
    {
      id: 2,
      title: 'Boiler pressure drop diagnostic',
      createdOn: '09/22/2026',
      updatedOn: null,
      isComplete: false,
      daysSinceUpdate: 2,
      assignedTech: 'mike.torres',
      installationId: 'INST-002',
      requestTypeIcon: 'fire',
      requestTypeLabel: 'Repair',
      statusLabel: 'In Progress',
      customerName: 'Harbor View Hotel',
      equipmentModel: 'Viessmann Vitodens 200-W',
      equipmentType: 'Boiler',
      installationDate: '11/30/2021',
      technicianName: 'Mike Torres',
    },
    {
      id: 3,
      title: 'Solar panel inverter fault',
      createdOn: '10/02/2026',
      updatedOn: null,
      isComplete: false,
      daysSinceUpdate: 7,
      assignedTech: null,
      installationId: 'INST-003',
      requestTypeIcon: 'bolt',
      requestTypeLabel: 'Fault',
      statusLabel: 'Submitted',
      customerName: 'Riverside Retail Centre',
      equipmentModel: 'SolarEdge SE5000H',
      equipmentType: 'Solar',
      installationDate: '06/01/2024',
      technicianName: null,
    },
    {
      id: 4,
      title: 'Heat pump annual service',
      createdOn: '10/04/2026',
      updatedOn: null,
      isComplete: false,
      daysSinceUpdate: 0,
      assignedTech: 'sarah.chen',
      installationId: 'INST-004',
      requestTypeIcon: 'wrench',
      requestTypeLabel: 'Maintenance',
      statusLabel: 'In Progress',
      customerName: 'Peak Business Park',
      equipmentModel: 'Daikin Altherma 3H HT',
      equipmentType: 'Heat Pump',
      installationDate: '08/22/2022',
      technicianName: 'Sarah Chen',
    },
    {
      id: 5,
      title: 'Chiller compressor failure',
      createdOn: '10/05/2026',
      updatedOn: null,
      isComplete: false,
      daysSinceUpdate: 1,
      assignedTech: null,
      installationId: 'INST-005',
      requestTypeIcon: 'exclamation-triangle',
      requestTypeLabel: 'Emergency',
      statusLabel: 'Submitted',
      customerName: 'City Centre Mall',
      equipmentModel: 'Trane CGAF 200',
      equipmentType: 'Chiller',
      installationDate: '02/14/2020',
      technicianName: null,
    },
    {
      id: 6,
      title: 'Cooling tower cleaning & inspection',
      createdOn: '09/28/2026',
      updatedOn: '10/06/2026',
      isComplete: true,
      daysSinceUpdate: 4,
      assignedTech: 'mike.torres',
      installationId: 'INST-006',
      requestTypeIcon: 'search',
      requestTypeLabel: 'Inspection',
      statusLabel: 'Resolved',
      customerName: 'Waterfront Offices',
      equipmentModel: 'Evapco ATC-E 150',
      equipmentType: 'Cooling Tower',
      installationDate: '05/10/2019',
      technicianName: 'Mike Torres',
    },
  ];

  const adapters = {
    linkResolver: (link) => `#nzc-service-request/${encodeURIComponent(String(link.identifier))}`,
  };

  const updatedText = (row) => {
    if (row.isComplete) return row.updatedOn ?? row.createdOn;
    const d = row.daysSinceUpdate;
    if (d < 1) return 'Today';
    if (d === 1) return 'Yesterday';
    return `${d} days ago`;
  };

  const techCell = (row, identifier) => {
    if (row.assignedTech) return row.technicianName ?? row.assignedTech;
    if (row.id <= NZC_ORIGINAL_REQUEST_MAX_ID) return 'Assign Tech (locked)';
    // a!recordActionField(assignTech) → dynamicLink
    return { type: 'dynamicLink', label: 'Assign Tech', value: { action: 'assignTech', identifier } };
  };

  const grid = createGridField({
    data: requests,
    columns: [
      {
        // REQUEST: type label + title (record link) + customer + created date
        label: 'REQUEST',
        sortField: 'createdOn',
        width: 'MEDIUM_PLUS',
        value: (row, identifier) => [
          { type: 'recordLink', label: `${row.requestTypeLabel}  ${row.title}`, recordType: 'NZC Service Request', identifier },
          `  —  ${row.customerName ?? ''}  ·  ${row.createdOn}`,
        ],
      },
      {
        // Equipment type image column (a!imageField → text; library grid cannot render images in cells)
        label: '',
        width: 'NARROW',
        value: (row) => row.equipmentType ?? '',
      },
      {
        // INSTALLATION: model + installation date
        label: 'INSTALLATION',
        sortField: 'installationId',
        width: 'MEDIUM',
        value: (row) => `${row.equipmentModel ?? ''}  ·  In service since ${row.installationDate ?? ''}`,
      },
      {
        // TECHNICIAN: name, Assign Tech link, or locked indicator
        label: 'TECHNICIAN',
        width: 'NARROW_PLUS',
        align: 'CENTER',
        value: techCell,
      },
      {
        // STATUS: label text (a!richTextItem with statusIcon + statusColor → not representable in grid cells)
        label: 'STATUS',
        sortField: 'statusLabel',
        width: 'NARROW_PLUS',
        value: (row) => row.statusLabel,
      },
      {
        // UPDATED: date for complete; recency text for open (a!tagField → plain text)
        label: 'UPDATED',
        sortField: 'updatedOn',
        width: 'NARROW_PLUS',
        align: 'CENTER',
        value: updatedText,
      },
    ],
    initialSorts: [{ field: 'createdOn', ascending: false }],
    pageSize: 20,
    rowHeader: 1,
    showSearchBox: true,
    showRefreshButton: true,
    borderStyle: 'LIGHT',
    shadeAlternateRows: false,
    pagingControls: 'ROW_COUNT',
  }, adapters).element;

  document.getElementById('app').append(grid);
})();
