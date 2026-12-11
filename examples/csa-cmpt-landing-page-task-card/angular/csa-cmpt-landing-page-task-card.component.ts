import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import {
  richTextIcon, richTextItem, type RichTextValue,
} from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';
import {
  AppianSideBySideItemComponent, AppianSideBySideLayoutComponent,
} from '../../../interface_components/side-by-side-layout/angular/side-by-side-layout.component';
import { AppianStampFieldComponent } from '../../../interface_components/stamp-field/angular/stamp-field.component';

/** Data shape for ri!task — the rule parameter of rule!CSA_CMPT_LandingPageTaskCard. */
export interface CsaTask {
  assignedDate: string;
  assignees: string;
  label: string;
}

/**
 * Angular conversion of the Appian interface rule!CSA_CMPT_LandingPageTaskCard.
 *
 * Accepts ri!task as the required `task` input.
 * Row 1: CHECK-SQUARE-O stamp + task label (STRONG, MEDIUM, preventWrapping).
 * Row 2: assignees (user icon, SECONDARY) + assignedDate (clock-o icon, SECONDARY).
 */
@Component({
  selector: 'csa-cmpt-landing-page-task-card',
  standalone: true,
  imports: [
    AppianCardLayoutComponent,
    AppianSideBySideLayoutComponent,
    AppianSideBySideItemComponent,
    AppianStampFieldComponent,
    AppianRichTextDisplayFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-card-layout
      shape="SEMI_ROUNDED"
      padding="STANDARD"
      marginBelow="LESS"
      [showBorder]="true"
      [style]="'#FFFFFF'"
    >
      <!-- Row 1: stamp + task label -->
      <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="LESS">
        <appian-side-by-side-item width="MINIMIZE">
          <appian-stamp-field icon="CHECK-SQUARE-O" backgroundColor="#2A3445" size="TINY" />
        </appian-side-by-side-item>
        <appian-side-by-side-item>
          <appian-rich-text-display-field
            labelPosition="COLLAPSED"
            marginBelow="NONE"
            [preventWrapping]="true"
            [value]="labelValue()"
          />
        </appian-side-by-side-item>
      </appian-side-by-side-layout>

      <!-- Row 2: assignees + assigned date -->
      <appian-side-by-side-layout alignVertical="MIDDLE">
        <appian-side-by-side-item>
          <appian-rich-text-display-field
            labelPosition="COLLAPSED"
            [preventWrapping]="true"
            [value]="assigneesValue()"
          />
        </appian-side-by-side-item>
        <appian-side-by-side-item width="MINIMIZE">
          <appian-rich-text-display-field
            labelPosition="COLLAPSED"
            [value]="dateValue()"
          />
        </appian-side-by-side-item>
      </appian-side-by-side-layout>
    </appian-card-layout>
  `,
})
export class CsaCmptLandingPageTaskCardComponent {
  /** ri!task — rule parameter. */
  readonly task = input.required<CsaTask>();

  protected readonly labelValue = computed<RichTextValue>(() => [
    richTextItem({ text: this.task().label, color: 'STANDARD', style: 'STRONG', size: 'MEDIUM' }),
  ]);

  protected readonly assigneesValue = computed<RichTextValue>(() => [
    richTextIcon({ icon: 'user', color: 'SECONDARY', size: 'SMALL' }),
    ' ',
    richTextItem({ text: this.task().assignees, size: 'SMALL', color: 'SECONDARY' }),
  ]);

  protected readonly dateValue = computed<RichTextValue>(() => [
    richTextIcon({ icon: 'clock-o', color: 'SECONDARY', size: 'SMALL' }),
    ' ',
    richTextItem({ text: this.task().assignedDate, color: 'SECONDARY', size: 'SMALL' }),
  ]);
}
