/**
 * Vanilla JS conversion of rule!ESC_CSAAllRecordsPage.
 * Depends on: AppianSectionLayout, AppianGridField (window globals).
 *
 * local!selectedRecord → native <select> element
 * choose(wherecontains(...)) → renders one AppianGridField per selection
 */
(function () {
  'use strict';

  // ── Mock data ──────────────────────────────────────────────────────────────

  const GRIDS = {
    Cases:       { label: 'CSA Cases',          recordType: 'CSA Case',
      columns: [{ label: 'Case Number', field: 'caseNumber', link: true }, { label: 'Title', field: 'title' }, { label: 'Status', field: 'status' }, { label: 'Priority', field: 'priority' }],
      data: [{ caseNumber: 'CASE-001', title: 'Login issues on portal', status: 'Open', priority: 'High' }, { caseNumber: 'CASE-002', title: 'Billing discrepancy Q3', status: 'In Progress', priority: 'Medium' }, { caseNumber: 'CASE-003', title: 'Feature request: bulk export', status: 'Closed', priority: 'Low' }] },
    Tasks:       { label: 'CSA Tasks',          recordType: 'CSA Task',
      columns: [{ label: 'Task', field: 'taskName', link: true }, { label: 'Status', field: 'status' }, { label: 'Due Date', field: 'dueDate' }],
      data: [{ taskName: 'Follow up with Tech Solutions', status: 'Open', dueDate: '10/15/2026' }, { taskName: 'Send proposal to Global Inno.', status: 'In Progress', dueDate: '10/20/2026' }, { taskName: 'Schedule call with Apex Corp', status: 'Completed', dueDate: '10/10/2026' }] },
    Leads:       { label: 'CSA Leads',          recordType: 'CSA Lead',
      columns: [{ label: 'Lead ID', field: 'leadId', link: true }, { label: 'Name', field: 'firstName' }, { label: 'Company', field: 'company' }, { label: 'Score', field: 'score' }],
      data: [{ leadId: 'CSA-001', firstName: 'James', company: 'Tech Solutions Inc.', score: 85 }, { leadId: 'CSA-002', firstName: 'Maria', company: 'Global Innovations', score: 72 }, { leadId: 'CSA-003', firstName: 'Robert', company: 'Apex Corp', score: 91 }] },
    Prospects:   { label: 'CSA Prospects',      recordType: 'CSA Prospect',
      columns: [{ label: 'Prospect ID', field: 'prospectId', link: true }, { label: 'Needs', field: 'needs' }, { label: 'Lead ID', field: 'leadId' }, { label: 'Active', field: 'isActive' }],
      data: [{ prospectId: 'P-001', needs: 'CRM integration', leadId: 'CSA-001', isActive: true }, { prospectId: 'P-002', needs: 'Automated billing', leadId: 'CSA-002', isActive: true }, { prospectId: 'P-003', needs: 'Analytics suite', leadId: 'CSA-003', isActive: false }] },
    Activities:  { label: 'CSA Activities',     recordType: 'CSA Activity',
      columns: [{ label: 'Subject', field: 'subject', link: true }, { label: 'Status', field: 'status' }, { label: 'Prospect ID', field: 'prospectId' }],
      data: [{ subject: 'Discovery call', status: 'Completed', prospectId: 'P-001' }, { subject: 'Demo presentation', status: 'Scheduled', prospectId: 'P-002' }, { subject: 'Proposal review', status: 'In Progress', prospectId: 'P-003' }] },
    Stakeholders:{ label: 'CSA Stakeholders',   recordType: 'CSA Stakeholder',
      columns: [{ label: 'Name', field: 'name', link: true }, { label: 'Title', field: 'title' }, { label: 'Influence', field: 'influenceLevel' }],
      data: [{ name: 'Alice Turner', title: 'VP of Engineering', influenceLevel: 'High' }, { name: 'Bob Nguyen', title: 'CTO', influenceLevel: 'High' }, { name: 'Carol Morris', title: 'Procurement Lead', influenceLevel: 'Medium' }] },
    Quotes:      { label: 'CSA Quotes',         recordType: 'CSA Quote',
      columns: [{ label: 'Quote Number', field: 'quoteNumber', link: true }, { label: 'Status', field: 'status' }, { label: 'Amount', field: 'totalAmount' }],
      data: [{ quoteNumber: 'Q-2026-001', status: 'Draft', totalAmount: '$12,500' }, { quoteNumber: 'Q-2026-002', status: 'Sent', totalAmount: '$8,750' }, { quoteNumber: 'Q-2026-003', status: 'Accepted', totalAmount: '$21,000' }] },
    Proposals:   { label: 'CSA Proposals',      recordType: 'CSA Proposal',
      columns: [{ label: 'Proposal ID', field: 'proposalId', link: true }, { label: 'Status', field: 'status' }, { label: 'Prospect ID', field: 'prospectId' }],
      data: [{ proposalId: 'PROP-001', status: 'Draft', prospectId: 'P-001' }, { proposalId: 'PROP-002', status: 'Submitted', prospectId: 'P-002' }, { proposalId: 'PROP-003', status: 'Won', prospectId: 'P-003' }] },
    Contracts:   { label: 'CSA Contracts',      recordType: 'CSA Contract',
      columns: [{ label: 'Contract ID', field: 'contractId', link: true }, { label: 'Status', field: 'status' }, { label: 'Prospect ID', field: 'prospectId' }],
      data: [{ contractId: 'CON-001', status: 'Active', prospectId: 'P-001' }, { contractId: 'CON-002', status: 'Pending', prospectId: 'P-002' }, { contractId: 'CON-003', status: 'Expired', prospectId: 'P-003' }] },
    Comments:    { label: 'CSA Comments',       recordType: 'CSA Comment',
      columns: [{ label: 'Comment ID', field: 'commentId', link: true }, { label: 'Comment', field: 'comment' }, { label: 'Prospect ID', field: 'prospectId' }],
      data: [{ commentId: 1, comment: 'Initial contact established.', prospectId: 'P-001' }, { commentId: 2, comment: 'Follow-up scheduled.', prospectId: 'P-002' }, { commentId: 3, comment: 'Demo went well.', prospectId: 'P-003' }] },
    'Case Types':      { label: 'CSA Case Types',          recordType: 'CSA Case Type',
      columns: [{ label: 'Type Name', field: 'typeName', link: true }, { label: 'Prefix', field: 'prefix' }, { label: 'Default Priority', field: 'defaultPriority' }],
      data: [{ typeName: 'Technical Support', prefix: 'TECH', defaultPriority: 'High' }, { typeName: 'Billing Issue', prefix: 'BILL', defaultPriority: 'Medium' }, { typeName: 'Feature Request', prefix: 'FEAT', defaultPriority: 'Low' }] },
    'Case Categories': { label: 'CSA Case Categories',     recordType: 'CSA Case Category',
      columns: [{ label: 'Category', field: 'categoryName', link: true }, { label: 'Default Priority', field: 'defaultPriority' }],
      data: [{ categoryName: 'Software', defaultPriority: 'High' }, { categoryName: 'Hardware', defaultPriority: 'Medium' }, { categoryName: 'Network', defaultPriority: 'High' }] },
    'Prospect Statuses':   { label: 'Prospect Statuses',       recordType: 'CSA Ref Prospect Status',
      columns: [{ label: 'Value', field: 'value', link: true }, { label: 'Sort Order', field: 'sortOrder' }],
      data: [{ value: 'New', sortOrder: 1 }, { value: 'Contacted', sortOrder: 2 }, { value: 'Qualified', sortOrder: 3 }, { value: 'Proposal', sortOrder: 4 }, { value: 'Closed Won', sortOrder: 5 }, { value: 'Closed Lost', sortOrder: 6 }] },
    'Activity Types':      { label: 'Activity Types',          recordType: 'CSA Ref Activity Type',
      columns: [{ label: 'Value', field: 'value', link: true }, { label: 'Sort Order', field: 'sortOrder' }],
      data: [{ value: 'Call', sortOrder: 1 }, { value: 'Email', sortOrder: 2 }, { value: 'Meeting', sortOrder: 3 }, { value: 'Demo', sortOrder: 4 }] },
    'Lead Classifications':{ label: 'Lead Classifications',     recordType: 'CSA Ref Lead Classification',
      columns: [{ label: 'Value', field: 'value', link: true }, { label: 'Sort Order', field: 'sortOrder' }],
      data: [{ value: 'Hot', sortOrder: 1 }, { value: 'Warm', sortOrder: 2 }, { value: 'Cold', sortOrder: 3 }] },
    'Lead Statuses':       { label: 'Lead Statuses',            recordType: 'CSA Ref Lead Status',
      columns: [{ label: 'Value', field: 'value', link: true }, { label: 'Sort Order', field: 'sortOrder' }],
      data: [{ value: 'New', sortOrder: 1 }, { value: 'Contacted', sortOrder: 2 }, { value: 'Qualified', sortOrder: 3 }, { value: 'Converted', sortOrder: 4 }, { value: 'Closed', sortOrder: 5 }] },
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  let selectedRecord = 'Cases';
  let gridContainer = null;

  function toRoute(recordType) {
    return recordType.toLowerCase().replace(/\s+/g, '-');
  }

  function renderGrid(container) {
    container.innerHTML = '';
    const cfg = GRIDS[selectedRecord];
    if (!cfg) return;

    const columns = cfg.columns.map((col) => ({
      label: col.label,
      sortField: col.field,
      value: col.link
        ? (row, identifier) => ({ type: 'recordLink', label: String(row[col.field] ?? ''), recordType: cfg.recordType, identifier })
        : (row) => String(row[col.field] ?? ''),
    }));

    const grid = AppianGridField.createGridField({
      label: cfg.label,
      labelPosition: 'ABOVE',
      data: cfg.data,
      columns,
      pageSize: 10,
      showSearchBox: true,
      showRefreshButton: true,
      borderStyle: 'LIGHT',
    }, {
      linkResolver: (link) => `#${toRoute(link.recordType)}/${link.identifier}`,
    });

    container.appendChild(grid.element);
  }

  function mount() {
    const root = document.getElementById('app');
    if (!root) return;

    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'max-width: 900px; margin: 24px auto; padding: 0 16px;';

    // Section + dropdown
    const section = AppianSectionLayout.createSectionLayout({
      label: 'All CSA Records',
      labelSize: 'MEDIUM',
      marginBelow: 'STANDARD',
      contents: [],
    });

    const dropWrap = document.createElement('div');
    dropWrap.style.cssText = 'margin-bottom: 14px;';

    const lbl = document.createElement('label');
    lbl.setAttribute('for', 'csa-record-select');
    lbl.textContent = 'Record Type';
    lbl.style.cssText = 'display:block;font-size:12px;font-weight:600;color:#616161;margin-bottom:4px;';

    const sel = document.createElement('select');
    sel.id = 'csa-record-select';
    sel.required = true;
    sel.style.cssText = 'width:100%;padding:7px 8px;border:1px solid #bdbdbd;border-radius:2px;font-size:14px;font-family:inherit;';

    Object.keys(GRIDS).forEach((opt) => {
      const option = document.createElement('option');
      option.value = opt;
      option.textContent = opt;
      if (opt === selectedRecord) option.selected = true;
      sel.appendChild(option);
    });

    dropWrap.appendChild(lbl);
    dropWrap.appendChild(sel);
    section.element.querySelector('.sl-contents')?.appendChild(dropWrap)
      || section.element.appendChild(dropWrap);

    wrapper.appendChild(section.element);

    // Grid container
    gridContainer = document.createElement('div');
    renderGrid(gridContainer);
    wrapper.appendChild(gridContainer);

    sel.addEventListener('change', (e) => {
      selectedRecord = e.target.value;
      renderGrid(gridContainer);
    });

    root.appendChild(wrapper);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
