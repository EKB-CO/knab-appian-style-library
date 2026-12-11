import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import type { CardBarColor } from '../../../interface_components/card-layout/angular/card-layout.types';
import { AppianColumnLayoutComponent, AppianColumnsLayoutComponent } from '../../../interface_components/columns-layout/angular/columns-layout.component';
import { AppianRecordActionFieldComponent } from '../../../interface_components/record-action-field/angular/record-action-field.component';
import type { RecordActionEvent, RecordActionItem } from '../../../interface_components/record-action-field/angular/record-action-field.types';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import { richTextIcon, richTextItem, type RichTextValue } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';

// NZC_TASK_DUE_DATE_SEVERITY defaults: 0 = overdue threshold, 7 = warning threshold (days).
const OVERDUE_DAYS = 0;
const WARN_DAYS = 7;
// NZC_WARN_COLOR (amber) — same accent used in the live app.
const NZC_WARN_COLOR = '#E6A817' as const;
// NZC_ORIGINAL_CASE_MAXIMUM_ID — cases at or below this ID are locked in the demo.
const ORIGINAL_CASE_MAX_ID = 1000;

/**
 * Angular conversion of the Appian interface NZC_UiComponent_ActiveTaskCard (version 2).
 * Renders a shadow card for one active task with assignee info, due date and a skip button.
 *
 * Notes:
 * - a!recordActionField style="LINKS" is not supported by the library (TOOLBAR and SIDEBAR only).
 *   For unlocked record-action tasks the task name is shown as a STANDALONE rich-text link that
 *   emits takeAction when clicked — visually similar to the original text link style.
 * - Locked original demo cases (caseId ≤ 1000) render a lock icon and grey task name instead.
 * - NZC_ORIGINAL_CASE_MAXIMUM_ID mocked as 1000; NZC_TASK_DUE_DATE_SEVERITY mocked as [0, 7].
 * - Region flag images (a!documentImage rule!NZC_RegionImage) are not rendered; plant name is text.
 * - a!processTaskLink for non-record-action tasks becomes a plain STANDALONE rich-text link.
 */
@Component({
  selector: 'nzc-ui-component-active-task-card',
  standalone: true,
  imports: [
    AppianCardLayoutComponent,
    AppianColumnsLayoutComponent,
    AppianColumnLayoutComponent,
    AppianRichTextDisplayFieldComponent,
    AppianRecordActionFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-card-layout
      marginAbove="NONE"
      marginBelow="LESS"
      [showBorder]="false"
      [showShadow]="true"
      [decorativeBarPosition]="'START'"
      [decorativeBarColor]="barColor()"
    >
      <appian-columns-layout spacing="NONE" alignVertical="MIDDLE">

        <!-- 9X: task name + info + due-date row -->
        <appian-column-layout width="9X">
          @if (isLocked()) {
            <!-- Original locked demo case — cannot take action -->
            <appian-rich-text-display-field
              labelPosition="COLLAPSED"
              [value]="lockedValue()"
              tooltip="This task is locked. Create your own case to take action."
            />
          } @else {
            <!-- Task name as STANDALONE link (a!recordActionField style=LINKS → rich-text link) -->
            <appian-rich-text-display-field
              labelPosition="COLLAPSED"
              [value]="actionLinkValue()"
            />
          }

          <!-- Info + due-date in two sub-columns -->
          <appian-columns-layout spacing="NONE">
            <appian-column-layout>
              <appian-rich-text-display-field
                labelPosition="COLLAPSED"
                marginBelow="EVEN_LESS"
                [value]="infoValue()"
              />
            </appian-column-layout>
            <appian-column-layout>
              <appian-rich-text-display-field
                labelPosition="COLLAPSED"
                [value]="dueDateValue()"
              />
            </appian-column-layout>
          </appian-columns-layout>
        </appian-column-layout>

        <!-- 1X: skip icon button (a!recordActionField style=TOOLBAR display=ICON) -->
        <appian-column-layout width="1X">
          <appian-record-action-field
            [actions]="skipItems()"
            style="TOOLBAR"
            display="ICON"
            align="END"
            (action)="skipTask.emit($event)"
          />
        </appian-column-layout>

      </appian-columns-layout>
    </appian-card-layout>
  `,
})
export class NzcUiComponentActiveTaskCardComponent {
  /** True when this task is a record action (takeActionOnTasks). False for process-task links. */
  readonly isRecordAction = input<boolean>(false);
  /** NZC Task.id used for the record action identifier. */
  readonly recordActionId = input<number | null>(null);
  /** Display name of the task. */
  readonly taskName = input<string>('');
  /** Assignee category: 'POM' (plant operator) or 'CSO' (central sustainability officer). */
  readonly assigneeType = input<string>('CSO');
  /** Plant display name shown for POM tasks. */
  readonly plantName = input<string>('');
  /** Formatted due date string, e.g. "Dec 20, 2026". */
  readonly dueDate = input<string>('');
  /** Calendar days until the due date; negative values mean overdue. */
  readonly daysTilDue = input<number>(0);
  /** True when this is a service-request task (shows wrench icon). */
  readonly isServiceRequest = input<boolean>(false);
  /** Case ID — cases ≤ ORIGINAL_CASE_MAX_ID are locked in the demo data. */
  readonly caseId = input<number | null>(null);

  /** Emitted when the user activates the take-action link. */
  readonly takeAction = output<RecordActionEvent>();
  /** Emitted when the user clicks the skip icon button. */
  readonly skipTask = output<RecordActionEvent>();

  /** True when the task belongs to a locked original demo case. */
  protected readonly isLocked = computed(() => {
    const id = this.caseId();
    return this.isRecordAction() && id !== null && id <= ORIGINAL_CASE_MAX_ID;
  });

  /** Decorative bar: red if overdue, amber if due soon, invisible white otherwise. */
  protected readonly barColor = computed<CardBarColor>(() => {
    const days = this.daysTilDue();
    if (days < OVERDUE_DAYS) return 'NEGATIVE';
    if (days < WARN_DAYS) return NZC_WARN_COLOR as `#${string}`;
    return '#fff' as `#${string}`;
  });

  protected readonly lockedValue = computed<RichTextValue>(() => [
    richTextIcon({ icon: 'lock' }),
    ' ',
    richTextItem({ text: this.taskName(), color: 'SECONDARY' }),
  ]);

  /** Task name as a STANDALONE accent link; click emits takeAction. */
  protected readonly actionLinkValue = computed<RichTextValue>(() => {
    const id = this.recordActionId();
    return [richTextItem({
      text: this.taskName(),
      color: 'ACCENT',
      linkStyle: 'STANDALONE',
      link: () => { this.takeAction.emit({ action: 'takeActionOnTasks', identifier: id }); },
    })];
  });

  /** Small info row: service wrench / POM plant name / CSO leaf. */
  protected readonly infoValue = computed<RichTextValue>(() => {
    if (this.isServiceRequest()) {
      return [richTextItem({ text: [richTextIcon({ icon: 'tools' }), ' Service'], size: 'SMALL' })];
    }
    if (this.assigneeType() === 'POM') {
      return [richTextItem({ text: [richTextIcon({ icon: 'map-marker' }), ' ', this.plantName()], size: 'SMALL' })];
    }
    return [richTextItem({ text: [richTextIcon({ icon: 'leaf', color: 'ACCENT' }), ' CSO'], size: 'SMALL' })];
  });

  /** Due date row with an urgency icon when the task is overdue or nearly due. */
  protected readonly dueDateValue = computed<RichTextValue>(() => {
    const days = this.daysTilDue();
    const isOverdue = days < OVERDUE_DAYS;
    const isWarn = days < WARN_DAYS;
    const showIcon = isOverdue || isWarn;
    const icon = isOverdue ? 'exclamation-triangle' : 'clock-o';
    const iconColor: `#${string}` | 'NEGATIVE' = isOverdue ? 'NEGATIVE' : NZC_WARN_COLOR;
    return [richTextItem({
      text: [
        `Due: ${this.dueDate()} `,
        ...(showIcon ? [richTextIcon({ icon, color: iconColor })] : []),
      ],
      size: 'SMALL',
    })];
  });

  protected readonly skipItems = computed<RecordActionItem[]>(() => [{
    action: 'skipTask',
    identifier: this.recordActionId(),
    label: 'Skip',
    icon: 'forward',
  }]);
}
