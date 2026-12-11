import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import {
  APPIAN_LINK_RESOLVER, type AppianResolvedLink,
} from '../../../interface_components/shared/angular/appian-links';
import { AppianDropdownFieldComponent } from '../../../interface_components/inputs/dropdown/angular/dropdown.component';
import { AppianGridFieldComponent } from '../../../interface_components/grid-field/angular/grid-field.component';
import type { GridColumn } from '../../../interface_components/grid-field/angular/grid-field.types';
import { AppianSectionLayoutComponent } from '../../../interface_components/section-layout/angular/section-layout.component';

// ── Row type ─────────────────────────────────────────────────────────────────

type AnyRow = Record<string, unknown>;

// ── Grid config ───────────────────────────────────────────────────────────────

interface GridConfig {
  label: string;
  data: readonly AnyRow[];
  columns: GridColumn<AnyRow>[];
}

/** Record-link column (first column of every grid). */
function rlCol(label: string, field: string, recordType: string): GridColumn<AnyRow> {
  return {
    label, sortField: field,
    value: (row, identifier) => ({
      type: 'recordLink' as const,
      label: String(row[field] ?? ''),
      recordType,
      identifier,
    }),
  };
}

/** Plain text column. */
function textCol(label: string, field: string): GridColumn<AnyRow> {
  return { label, sortField: field, value: (row) => String(row[field] ?? '') };
}

// ── Mock data (live: a!recordData on each recordType) ─────────────────────────

const CASE_ROWS: AnyRow[] = [
  { caseNumber: 'CASE-001', title: 'Login issues on portal',         status: 'Open',        priority: 'High'   },
  { caseNumber: 'CASE-002', title: 'Billing discrepancy Q3',         status: 'In Progress', priority: 'Medium' },
  { caseNumber: 'CASE-003', title: 'Feature request: bulk export',   status: 'Closed',      priority: 'Low'    },
];

const TASK_ROWS: AnyRow[] = [
  { taskName: 'Follow up with Tech Solutions', status: 'Open',        dueDate: '10/15/2026' },
  { taskName: 'Send proposal to Global Inno.',  status: 'In Progress', dueDate: '10/20/2026' },
  { taskName: 'Schedule call with Apex Corp',  status: 'Completed',   dueDate: '10/10/2026' },
];

const LEAD_ROWS: AnyRow[] = [
  { leadId: 'CSA-001', firstName: 'James',  company: 'Tech Solutions Inc.',  score: 85 },
  { leadId: 'CSA-002', firstName: 'Maria',  company: 'Global Innovations',   score: 72 },
  { leadId: 'CSA-003', firstName: 'Robert', company: 'Apex Corp',            score: 91 },
];

const PROSPECT_ROWS: AnyRow[] = [
  { prospectId: 'P-001', needs: 'CRM integration',  leadId: 'CSA-001', isActive: true  },
  { prospectId: 'P-002', needs: 'Automated billing', leadId: 'CSA-002', isActive: true  },
  { prospectId: 'P-003', needs: 'Analytics suite',  leadId: 'CSA-003', isActive: false },
];

const ACTIVITY_ROWS: AnyRow[] = [
  { subject: 'Discovery call',   status: 'Completed', prospectId: 'P-001' },
  { subject: 'Demo presentation', status: 'Scheduled', prospectId: 'P-002' },
  { subject: 'Proposal review',  status: 'In Progress', prospectId: 'P-003' },
];

const STAKEHOLDER_ROWS: AnyRow[] = [
  { name: 'Alice Turner',  title: 'VP of Engineering', influenceLevel: 'High'   },
  { name: 'Bob Nguyen',    title: 'CTO',               influenceLevel: 'High'   },
  { name: 'Carol Morris',  title: 'Procurement Lead',  influenceLevel: 'Medium' },
];

const QUOTE_ROWS: AnyRow[] = [
  { quoteNumber: 'Q-2026-001', status: 'Draft',    totalAmount: '$12,500' },
  { quoteNumber: 'Q-2026-002', status: 'Sent',     totalAmount: '$8,750'  },
  { quoteNumber: 'Q-2026-003', status: 'Accepted', totalAmount: '$21,000' },
];

const PROPOSAL_ROWS: AnyRow[] = [
  { proposalId: 'PROP-001', status: 'Draft',     prospectId: 'P-001' },
  { proposalId: 'PROP-002', status: 'Submitted', prospectId: 'P-002' },
  { proposalId: 'PROP-003', status: 'Won',       prospectId: 'P-003' },
];

const CONTRACT_ROWS: AnyRow[] = [
  { contractId: 'CON-001', status: 'Active',   prospectId: 'P-001' },
  { contractId: 'CON-002', status: 'Pending',  prospectId: 'P-002' },
  { contractId: 'CON-003', status: 'Expired',  prospectId: 'P-003' },
];

const COMMENT_ROWS: AnyRow[] = [
  { commentId: 1, comment: 'Initial contact established.',       prospectId: 'P-001' },
  { commentId: 2, comment: 'Follow-up scheduled for next week.', prospectId: 'P-002' },
  { commentId: 3, comment: 'Demo went well, waiting on budget.',  prospectId: 'P-003' },
];

const CASE_TYPE_ROWS: AnyRow[] = [
  { typeName: 'Technical Support', prefix: 'TECH', defaultPriority: 'High'   },
  { typeName: 'Billing Issue',     prefix: 'BILL', defaultPriority: 'Medium' },
  { typeName: 'Feature Request',   prefix: 'FEAT', defaultPriority: 'Low'    },
];

const CASE_CATEGORY_ROWS: AnyRow[] = [
  { categoryName: 'Software',    defaultPriority: 'High'   },
  { categoryName: 'Hardware',    defaultPriority: 'Medium' },
  { categoryName: 'Network',     defaultPriority: 'High'   },
];

const PROSPECT_STATUS_ROWS: AnyRow[] = [
  { value: 'New',         sortOrder: 1 },
  { value: 'Contacted',   sortOrder: 2 },
  { value: 'Qualified',   sortOrder: 3 },
  { value: 'Proposal',    sortOrder: 4 },
  { value: 'Closed Won',  sortOrder: 5 },
  { value: 'Closed Lost', sortOrder: 6 },
];

const ACTIVITY_TYPE_ROWS: AnyRow[] = [
  { value: 'Call',    sortOrder: 1 },
  { value: 'Email',   sortOrder: 2 },
  { value: 'Meeting', sortOrder: 3 },
  { value: 'Demo',    sortOrder: 4 },
];

const LEAD_CLASSIFICATION_ROWS: AnyRow[] = [
  { value: 'Hot',  sortOrder: 1 },
  { value: 'Warm', sortOrder: 2 },
  { value: 'Cold', sortOrder: 3 },
];

const LEAD_STATUS_ROWS: AnyRow[] = [
  { value: 'New',       sortOrder: 1 },
  { value: 'Contacted', sortOrder: 2 },
  { value: 'Qualified', sortOrder: 3 },
  { value: 'Converted', sortOrder: 4 },
  { value: 'Closed',    sortOrder: 5 },
];

// ── Grid config map (order matches SAIL choose() branches) ────────────────────

const GRID_CONFIGS: Record<string, GridConfig> = {
  'Cases': {
    label: 'CSA Cases', data: CASE_ROWS,
    columns: [
      rlCol('Case Number', 'caseNumber', 'CSA Case'),
      textCol('Title', 'title'), textCol('Status', 'status'), textCol('Priority', 'priority'),
    ],
  },
  'Tasks': {
    label: 'CSA Tasks', data: TASK_ROWS,
    columns: [
      rlCol('Task', 'taskName', 'CSA Task'),
      textCol('Status', 'status'), textCol('Due Date', 'dueDate'),
    ],
  },
  'Leads': {
    label: 'CSA Leads', data: LEAD_ROWS,
    columns: [
      rlCol('Lead ID', 'leadId', 'CSA Lead'),
      textCol('Name', 'firstName'), textCol('Company', 'company'), textCol('Score', 'score'),
    ],
  },
  'Prospects': {
    label: 'CSA Prospects', data: PROSPECT_ROWS,
    columns: [
      rlCol('Prospect ID', 'prospectId', 'CSA Prospect'),
      textCol('Needs', 'needs'), textCol('Lead ID', 'leadId'), textCol('Active', 'isActive'),
    ],
  },
  'Activities': {
    label: 'CSA Activities', data: ACTIVITY_ROWS,
    columns: [
      rlCol('Subject', 'subject', 'CSA Activity'),
      textCol('Status', 'status'), textCol('Prospect ID', 'prospectId'),
    ],
  },
  'Stakeholders': {
    label: 'CSA Stakeholders', data: STAKEHOLDER_ROWS,
    columns: [
      rlCol('Name', 'name', 'CSA Stakeholder'),
      textCol('Title', 'title'), textCol('Influence', 'influenceLevel'),
    ],
  },
  'Quotes': {
    label: 'CSA Quotes', data: QUOTE_ROWS,
    columns: [
      rlCol('Quote Number', 'quoteNumber', 'CSA Quote'),
      textCol('Status', 'status'), textCol('Amount', 'totalAmount'),
    ],
  },
  'Proposals': {
    label: 'CSA Proposals', data: PROPOSAL_ROWS,
    columns: [
      rlCol('Proposal ID', 'proposalId', 'CSA Proposal'),
      textCol('Status', 'status'), textCol('Prospect ID', 'prospectId'),
    ],
  },
  'Contracts': {
    label: 'CSA Contracts', data: CONTRACT_ROWS,
    columns: [
      rlCol('Contract ID', 'contractId', 'CSA Contract'),
      textCol('Status', 'status'), textCol('Prospect ID', 'prospectId'),
    ],
  },
  'Comments': {
    label: 'CSA Comments', data: COMMENT_ROWS,
    columns: [
      rlCol('Comment ID', 'commentId', 'CSA Comment'),
      textCol('Comment', 'comment'), textCol('Prospect ID', 'prospectId'),
    ],
  },
  'Case Types': {
    label: 'CSA Case Types', data: CASE_TYPE_ROWS,
    columns: [
      rlCol('Type Name', 'typeName', 'CSA Case Type'),
      textCol('Prefix', 'prefix'), textCol('Default Priority', 'defaultPriority'),
    ],
  },
  'Case Categories': {
    label: 'CSA Case Categories', data: CASE_CATEGORY_ROWS,
    columns: [
      rlCol('Category', 'categoryName', 'CSA Case Category'),
      textCol('Default Priority', 'defaultPriority'),
    ],
  },
  'Prospect Statuses': {
    label: 'Prospect Statuses', data: PROSPECT_STATUS_ROWS,
    columns: [rlCol('Value', 'value', 'CSA Ref Prospect Status'), textCol('Sort Order', 'sortOrder')],
  },
  'Activity Types': {
    label: 'Activity Types', data: ACTIVITY_TYPE_ROWS,
    columns: [rlCol('Value', 'value', 'CSA Ref Activity Type'), textCol('Sort Order', 'sortOrder')],
  },
  'Lead Classifications': {
    label: 'Lead Classifications', data: LEAD_CLASSIFICATION_ROWS,
    columns: [rlCol('Value', 'value', 'CSA Ref Lead Classification'), textCol('Sort Order', 'sortOrder')],
  },
  'Lead Statuses': {
    label: 'Lead Statuses', data: LEAD_STATUS_ROWS,
    columns: [rlCol('Value', 'value', 'CSA Ref Lead Status'), textCol('Sort Order', 'sortOrder')],
  },
};

const RECORD_OPTIONS = Object.keys(GRID_CONFIGS) as string[];

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * Angular conversion of rule!ESC_CSAAllRecordsPage.
 *
 * local!selectedRecord → signal; choose(wherecontains(...)) → computed activeGrid.
 * a!dropdownField → appian-dropdown-field (library component, selector appian-dropdown-field).
 *
 * All record data is mocked; live queries need a backend REST endpoint per record type.
 */
@Component({
  selector: 'esc-csa-all-records-page',
  standalone: true,
  imports: [AppianDropdownFieldComponent, AppianSectionLayoutComponent, AppianGridFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: APPIAN_LINK_RESOLVER,
      useValue: (link: AppianResolvedLink) => {
        const rt = String(link['recordType'] ?? '').toLowerCase().replace(/\s+/g, '-');
        return `#${rt}/${link['identifier']}`;
      },
    },
  ],
  template: `
    <!-- a!sectionLayout(label: "All CSA Records", labelSize: "MEDIUM") -->
    <appian-section-layout label="All CSA Records" labelSize="MEDIUM" marginBelow="STANDARD">

      <!-- a!dropdownField → appian-dropdown-field -->
      <appian-dropdown-field
        label="Record Type"
        labelPosition="ABOVE"
        [choiceLabels]="recordOptions"
        [choiceValues]="recordOptions"
        [value]="selectedRecord()"
        [required]="true"
        searchDisplay="AUTO"
        (valueChange)="onDropdownChange($event)"
      />

    </appian-section-layout>

    <!-- choose(wherecontains(local!selectedRecord, local!recordOptions), ...) -->
    @if (activeGrid(); as g) {
      <appian-grid-field
        [label]="g.label"
        labelPosition="ABOVE"
        [data]="filteredData()"
        [columns]="g.columns"
        [pageSize]="10"
        [showSearchBox]="true"
        [showRefreshButton]="true"
        borderStyle="LIGHT"
        (search)="onSearch($event)"
        (refresh)="onRefresh()"
      />
    }
  `,
})
export class EscCsaAllRecordsPageComponent {
  /** Emits the grid search term so the host can wire backend calls if needed. */
  readonly search  = output<string>();
  /** Emits on grid refresh button click. */
  readonly refresh = output<void>();

  protected readonly recordOptions   = RECORD_OPTIONS;
  protected readonly selectedRecord  = signal<string>('Cases');
  protected readonly searchTerm      = signal<string>('');

  /** choose(wherecontains(...)) — maps selectedRecord to its GridConfig. */
  protected readonly activeGrid = computed<GridConfig | null>(
    () => GRID_CONFIGS[this.selectedRecord()] ?? null,
  );

  /** Client-side text filter over the active grid's mock rows (search within loaded data). */
  protected readonly filteredData = computed<readonly AnyRow[]>(() => {
    const grid = this.activeGrid();
    if (!grid) return [];
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return grid.data;
    return grid.data.filter((row) =>
      Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(term)),
    );
  });

  protected onDropdownChange(value: string | null): void {
    if (value) {
      this.selectedRecord.set(value);
      this.searchTerm.set('');   // reset search when switching record types
    }
  }

  protected onSearch(term: string): void {
    this.searchTerm.set(term);
    this.search.emit(term);
  }

  protected onRefresh(): void { this.refresh.emit(); }
}
