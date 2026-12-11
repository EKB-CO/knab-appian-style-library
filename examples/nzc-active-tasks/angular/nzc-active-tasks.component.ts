import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import { AppianColumnLayoutComponent, AppianColumnsLayoutComponent } from '../../../interface_components/columns-layout/angular/columns-layout.component';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import { richTextIcon, richTextItem, type RichTextValue } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';
import { NzcUiComponentActiveTaskCardComponent } from '../../nzc-ui-component-active-task-card/angular/nzc-ui-component-active-task-card.component';
import { NzcUiComponentPagingComponent } from '../../nzc-ui-component-paging/angular/nzc-ui-component-paging.component';

/** Shape of a resolved task item used in this component's template. */
export interface NzcTaskItem {
  id: number;
  taskName: string;
  isRecordAction: boolean;
  recordActionId: number | null;
  assigneeType: string;
  plantName: string;
  dueDate: string;
  daysTilDue: number;
  isServiceRequest: boolean;
  caseId: number | null;
}

// Mock active-task data.
// In the live app these come from rule!NZC_GetActiveTasksByCaseID (record actions) and
// rule!NZC_GetTasksBySite (process-task links), merged and sorted by dueDate ascending.
const MOCK_TASKS: readonly NzcTaskItem[] = [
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

const BATCH_SIZE = 10;

/**
 * Angular conversion of the Appian interface NZC_ActiveTasks (version 3).
 * Shows a paginated list of active tasks for a case or the current user's site-level tasks.
 *
 * Notes:
 * - Live data comes from rule!NZC_GetActiveTasksByCaseID + rule!NZC_GetTasksBySite; mocked here.
 * - rule!NZC_UiComponent_ActiveTaskCard → NzcUiComponentActiveTaskCardComponent.
 * - rule!NZC_UiComponent_Paging → NzcUiComponentPagingComponent.
 * - a!refreshVariable with refreshAfter="RECORD_ACTION" / refreshInterval is not modelled.
 * - When case is null (dashboard view), the flat-list branch is always used (no scrollable card).
 * - Paging appears only when there are ≥ 10 tasks (BATCH_SIZE); the 3-task mock skips paging.
 */
@Component({
  selector: 'nzc-active-tasks',
  standalone: true,
  imports: [
    AppianCardLayoutComponent,
    AppianColumnsLayoutComponent,
    AppianColumnLayoutComponent,
    AppianRichTextDisplayFieldComponent,
    NzcUiComponentActiveTaskCardComponent,
    NzcUiComponentPagingComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-columns-layout spacing="NONE" alignVertical="MIDDLE">
      <appian-column-layout [width]="$any(columnWidth())">

        @if (tasks().length === 0) {
          <!-- Empty state: a!isNullOrEmpty(local!combinedTasks.data) branch -->
          <appian-rich-text-display-field [value]="emptyValue" align="CENTER" />

        } @else if (hasCase() && tasks().length > 3) {
          <!-- Scrollable card when a case is provided and > 3 tasks -->
          <appian-card-layout
            height="MEDIUM"
            style="STANDARD"
            padding="NONE"
            marginBelow="STANDARD"
            [showBorder]="false"
            [showShadow]="false"
          >
            @for (task of pagedTasks(); track task.id) {
              <nzc-ui-component-active-task-card
                [isRecordAction]="task.isRecordAction"
                [recordActionId]="task.recordActionId"
                [taskName]="task.taskName"
                [assigneeType]="task.assigneeType"
                [plantName]="task.plantName"
                [dueDate]="task.dueDate"
                [daysTilDue]="task.daysTilDue"
                [isServiceRequest]="task.isServiceRequest"
                [caseId]="task.caseId"
              />
            }
          </appian-card-layout>

        } @else {
          <!-- Flat list (case is null or ≤ 3 tasks) + empty spacer at the bottom -->
          @for (task of pagedTasks(); track task.id) {
            <nzc-ui-component-active-task-card
              [isRecordAction]="task.isRecordAction"
              [recordActionId]="task.recordActionId"
              [taskName]="task.taskName"
              [assigneeType]="task.assigneeType"
              [plantName]="task.plantName"
              [dueDate]="task.dueDate"
              [daysTilDue]="task.daysTilDue"
              [isServiceRequest]="task.isServiceRequest"
              [caseId]="task.caseId"
            />
          }
          <!-- a!richTextDisplayField() spacer -->
          <appian-rich-text-display-field />
        }

        @if (showPaging()) {
          <nzc-ui-component-paging
            [totalEvents]="tasks().length"
            [currentPageIndex]="currentPageIndex()"
            [batchSize]="batchSize"
            (pageChange)="currentPageIndex.set($event)"
          />
        }

      </appian-column-layout>
    </appian-columns-layout>
  `,
})
export class NzcActiveTasksComponent {
  /**
   * The NZC Case record. When null (dashboard view) the flat-list branch is used and tasks
   * come from the site-level query. In the live app this is a full record DTO.
   */
  readonly case = input<unknown>(null);
  /** Column width forwarded to the inner a!columnLayout. */
  readonly columnWidth = input<string>('AUTO');

  /** Mock task list (replace with a backend call in a real app). */
  protected readonly tasks = signal<NzcTaskItem[]>([...MOCK_TASKS]);
  protected readonly currentPageIndex = signal<number>(1);
  protected readonly batchSize = BATCH_SIZE;

  protected readonly hasCase = computed(() => this.case() !== null);
  protected readonly showPaging = computed(() => this.tasks().length >= this.batchSize);
  protected readonly pagedTasks = computed(() => {
    const start = this.currentPageIndex() - 1;
    return this.tasks().slice(start, start + this.batchSize);
  });

  protected readonly emptyValue: RichTextValue = [
    '\n',
    richTextIcon({ icon: 'clipboard-alt', size: 'EXTRA_LARGE', color: 'SECONDARY' }),
    '\n',
    richTextItem({ text: 'No tasks.' }),
    '\n\n',
  ];
}
