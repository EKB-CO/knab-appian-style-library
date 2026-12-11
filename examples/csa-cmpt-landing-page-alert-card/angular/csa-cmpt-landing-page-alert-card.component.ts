import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import {
  richTextIcon, richTextItem, type RichTextValue,
} from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';

/** Data shape for ri!alert — the rule parameter of rule!CSA_CMPT_LandingPageAlertCard. */
export interface CsaAlert {
  userFullName: string;
  label: string;
  message: string;
  timestamp: string;
}

/**
 * Angular conversion of the Appian interface rule!CSA_CMPT_LandingPageAlertCard.
 *
 * Accepts ri!alert as the required `alert` input. Icon and accent colour
 * switch on the label value:
 *   "Follow-up Required"  → CLOCK-O / #C45C26
 *   anything else         → BELL    / #1F6F8B
 */
@Component({
  selector: 'csa-cmpt-landing-page-alert-card',
  standalone: true,
  imports: [AppianCardLayoutComponent, AppianRichTextDisplayFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-card-layout
      shape="SEMI_ROUNDED"
      padding="STANDARD"
      marginBelow="LESS"
      [showBorder]="true"
      [style]="'#FFFFFF'"
    >
      <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="value()" />
    </appian-card-layout>
  `,
})
export class CsaCmptLandingPageAlertCardComponent {
  /** ri!alert — rule parameter. */
  readonly alert = input.required<CsaAlert>();

  protected readonly value = computed<RichTextValue>(() => {
    const a = this.alert();
    const isFollowUp = a.label === 'Follow-up Required';
    return [
      richTextIcon({
        icon:  isFollowUp ? 'CLOCK-O' : 'BELL',
        color: isFollowUp ? '#C45C26' : '#1F6F8B',
        size:  'MEDIUM',
      }),
      richTextItem({ text: `  ${a.label}`, style: 'STRONG', size: 'MEDIUM' }),
      '\n',
      richTextItem({ text: a.userFullName, style: 'STRONG', color: 'SECONDARY', size: 'SMALL' }),
      richTextItem({ text: ` · ${a.message}`, size: 'SMALL' }),
      '\n',
      richTextItem({
        text: [
          richTextIcon({ icon: 'calendar', color: 'SECONDARY', size: 'SMALL' }),
          ` ${a.timestamp}`,
        ],
        color: 'SECONDARY',
        size:  'SMALL',
      }),
    ];
  });
}
