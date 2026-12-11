import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { APPIAN_LINK_RESOLVER, type AppianResolvedLink } from '../../../interface_components/shared/angular/appian-links';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import { AppianColumnLayoutComponent, AppianColumnsLayoutComponent } from '../../../interface_components/columns-layout/angular/columns-layout.component';
import { AppianGridFieldComponent } from '../../../interface_components/grid-field/angular/grid-field.component';
import type { GridColumn } from '../../../interface_components/grid-field/angular/grid-field.types';
import { AppianHeaderContentLayoutComponent } from '../../../interface_components/header-content-layout/angular/header-content-layout.component';
import { AppianSectionLayoutComponent } from '../../../interface_components/section-layout/angular/section-layout.component';
import { NzcActiveTasksComponent } from '../../nzc-active-tasks/angular/nzc-active-tasks.component';

/** Flat record shape for one NZC Case row in the "All Cases" grid. */
export interface NzcCase {
  id: number;
  name: string;
  createdOn: string;
  createdBy: string;
  creatorDisplayName: string;
  statusLabel: string;
  statusId: number;
  priorityLabel: string;
  priorityId: number;
  caseTypeLabel: string;
  plantName: string;
  taskGroupName: string;
  completedTasksCount: number;
  totalTasksCount: number;
}

// Mock NZC Case records.
// In the live app these come from a!recordData on the NZC Case record type with
// relatedRecordData for nzcTaskGroup (filtered to the active task group).
// Record links in the Name column need a real route — override APPIAN_LINK_RESOLVER below.
const CASES: readonly NzcCase[] = [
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

/**
 * Angular conversion of the Appian interface NZC_CaseDashboard (version 2).
 * Case dashboard for POM and CSO sites.
 *
 * Layout:
 *   a!headerContentLayout (transparent) → 2-column layout
 *     column 1 (MEDIUM) — Active Tasks section: rule!NZC_SectionWrapperUiComponent wrapping
 *       rule!NZC_ActiveTasks → NzcActiveTasksComponent (mocked data)
 *     column 2 — All Cases section: rule!NZC_SectionWrapperUiComponent wrapping
 *       a!cardLayout + a!gridField_24r3 (a!gridField version 24.3)
 *
 * rule!NZC_SectionWrapperUiComponent is inlined as appian-section-layout (H2, STANDARD colour)
 * because it is a pure thin wrapper over a!sectionLayout with no extra logic.
 *
 * Grid column notes:
 * - Name column: a!richTextDisplayField(a!richTextItem with recordLink + sub-line) → record link.
 *   The sub-line (caseTypeIcon, createdOn) is omitted; grid cells accept text/links only.
 * - Priority / Status: a!richTextDisplayField(a!richTextIcon) → plain text label.
 * - User Photo column: rule!NZC_UiComponent_UserPhoto → username text (grid cells cannot host
 *   full components; a!imageField / a!userImage_26r2 would need a backend image resolver).
 * - Creator column: a!localVariables + user() + a!richTextImage flag → creator display name.
 * - Tasks Completed: a!progressBarField (planned, not in library) → "X%" text or "No tasks added".
 *   a!progressBarField cannot be used as a GridCellValue (cells accept text/links only).
 * - Count column: completedTasksCount/totalTasksCount or "-".
 * - a!gridField_24r3 (Appian 24.3 versioned form of a!gridField) → appian-grid-field.
 * - recordActions toolbar (a!recordActionItem newCase) is not shown; use a standalone
 *   appian-record-action-field beside the grid in a real integration.
 * - userFilters (Priority/Status/Plant/Completion Status) are not rendered by the library.
 */
@Component({
  selector: 'app-nzc-case-dashboard',
  standalone: true,
  imports: [
    AppianHeaderContentLayoutComponent,
    AppianColumnsLayoutComponent,
    AppianColumnLayoutComponent,
    AppianSectionLayoutComponent,
    AppianCardLayoutComponent,
    AppianGridFieldComponent,
    NzcActiveTasksComponent,
  ],
  providers: [
    {
      provide: APPIAN_LINK_RESOLVER,
      useValue: (link: AppianResolvedLink) => `#nzc-case/${encodeURIComponent(String(link['identifier']))}`,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-header-content-layout backgroundColor="TRANSPARENT">

      <appian-columns-layout [stackWhen]="['PHONE', 'TABLET_PORTRAIT']">

        <!-- Left column: Active Tasks (rule!NZC_SectionWrapperUiComponent + rule!NZC_ActiveTasks) -->
        <appian-column-layout width="MEDIUM">
          <appian-section-layout
            label="Active Tasks"
            labelHeadingTag="H2"
            labelColor="STANDARD"
          >
            <nzc-active-tasks [case]="null" columnWidth="MEDIUM" />
          </appian-section-layout>
        </appian-column-layout>

        <!-- Right column: All Cases (rule!NZC_SectionWrapperUiComponent + card + grid) -->
        <appian-column-layout>
          <appian-section-layout
            label="All Cases"
            labelHeadingTag="H2"
            labelColor="STANDARD"
          >
            <appian-card-layout
              height="AUTO"
              style="NONE"
              padding="STANDARD"
              marginBelow="STANDARD"
              [showBorder]="false"
              [showShadow]="true"
            >
              <appian-grid-field
                labelPosition="COLLAPSED"
                [data]="cases"
                [columns]="gridColumns"
                [initialSorts]="[{ field: 'priorityId', ascending: false }, { field: 'createdOn', ascending: true }]"
                [pageSize]="10"
                [rowHeader]="1"
                borderStyle="LIGHT"
                [showSearchBox]="true"
                [showRefreshButton]="true"
                searchPlaceholder="Search NZC Cases"
                (search)="search.emit($event)"
                (refresh)="refresh.emit()"
              />
            </appian-card-layout>
          </appian-section-layout>
        </appian-column-layout>

      </appian-columns-layout>

    </appian-header-content-layout>
  `,
})
export class NzcCaseDashboardComponent {
  /** Emitted when the user submits a grid search term. */
  readonly search = output<string>();
  /** Emitted when the user clicks the grid refresh button. */
  readonly refresh = output<void>();

  protected readonly cases = CASES;

  protected readonly gridColumns: GridColumn<NzcCase>[] = [
    {
      label: 'Name',
      sortField: 'name',
      value: (row, identifier) => ({
        type: 'recordLink',
        label: row.name,
        recordType: 'NZC Case',
        identifier,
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
      // rule!NZC_UiComponent_UserPhoto: a!imageField with a!userImage_26r2 / a!documentImage.
      // Grid cells cannot render full components; show the username as text instead.
      label: '',
      value: (row) => row.createdBy,
      align: 'END',
      width: 'ICON',
    },
    {
      label: 'Creator',
      sortField: 'createdBy',
      // Live: user(username, "lastName") & ", " & user(username, "firstName") + plant flag image.
      // Mocked: pre-formatted "Last, First — Plant Name".
      value: (row) => `${row.creatorDisplayName} — ${row.plantName}`,
      align: 'START',
      width: 'AUTO',
    },
    {
      label: 'Tasks Completed',
      // Live: a!progressBarField (planned, not in library; grid cells accept text only).
      // Fallback: percentage text or "No tasks added".
      value: (row) => {
        if (row.totalTasksCount === 0) return 'No tasks added';
        const pct = Math.round((row.completedTasksCount / row.totalTasksCount) * 100);
        return `${pct}%`;
      },
      align: 'START',
      width: 'NARROW_PLUS',
    },
    {
      label: '',
      // Live: a!richTextDisplayField "X/Y" or "-".
      value: (row) =>
        row.completedTasksCount !== 0
          ? `${row.completedTasksCount}/${row.totalTasksCount}`
          : '-',
      align: 'START',
      width: 'ICON',
    },
  ];
}
