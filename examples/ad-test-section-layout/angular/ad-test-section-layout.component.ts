import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import { AppianHeaderContentLayoutComponent } from '../../../interface_components/header-content-layout/angular/header-content-layout.component';
import { AppianSectionLayoutComponent } from '../../../interface_components/section-layout/angular/section-layout.component';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import { richTextIcon, richTextItem, type RichTextValue } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';

const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';
const NEWLINE = '\n'; // char(10)

/**
 * Angular conversion of the Appian interface AD_test_section_layout
 * (_a-0000f0c2-ac45-8000-a1d3-011c48011c48_8944002, version 8), built only from the Style library.
 * Same interface as ../ad-test-section-layout.js. The host page supplies the Open Sans font and the
 * page background (see ../index.html).
 */
@Component({
  selector: 'app-ad-test-section-layout',
  standalone: true,
  imports: [
    AppianHeaderContentLayoutComponent, AppianCardLayoutComponent, AppianSectionLayoutComponent,
    AppianRichTextDisplayFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-header-content-layout>
      <appian-card-layout hclHeader height="TALL" [style]="'INFO'" [showShadow]="true" shape="ROUNDED"
                          decorativeBarPosition="START">
        <appian-rich-text-display-field [value]="headerValue" />
      </appian-card-layout>
      <appian-section-layout label="Label of Section Layout" marginBelow="MORE" labelFontWeight="SEMI_BOLD"
                             labelIcon="address-book" iconAltText="Alt. text" divider="BELOW" dividerWeight="MEDIUM">
        <appian-rich-text-display-field label="Label of Rich Text" labelPosition="ABOVE"
                                        helpTooltip="It is a Help Tooltip" instructions="Here are the instructions."
                                        [value]="value" tooltip="Tooltip" marginAbove="LESS" />
      </appian-section-layout>
    </appian-header-content-layout>
  `,
})
export class AdTestSectionLayoutComponent {
  protected readonly headerValue: RichTextValue = [
    richTextItem({ text: LOREM, size: 'MEDIUM_PLUS', color: 'STANDARD' }),
    NEWLINE,
    richTextItem({ text: LOREM, size: 'SMALL', color: 'WARN', style: 'STRONG' }),
  ];

  protected readonly value: RichTextValue = [
    richTextItem({ text: LOREM, size: 'MEDIUM', color: 'POSITIVE' }),
    NEWLINE,
    richTextItem({ text: LOREM, size: 'SMALL', color: 'NEGATIVE', style: 'EMPHASIS' }),
    NEWLINE,
    richTextIcon({ icon: 'file-pdf' }),
    NEWLINE,
    richTextIcon({ icon: 'file-pdf', size: 'LARGE_PLUS', color: 'WARN' }),
  ];
}
