import { ChangeDetectionStrategy, Component } from '@angular/core';
import { signal } from '@angular/core';
import { AppianColumnsLayoutComponent, AppianColumnLayoutComponent } from '../../../interface_components/columns-layout/angular/columns-layout.component';
import { AppianParagraphFieldComponent } from '../../../interface_components/inputs/paragraph/angular/paragraph.component';
import { AppianDateFieldComponent } from '../../../interface_components/inputs/date/angular/date.component';
import { AppianTextFieldComponent } from '../../../interface_components/inputs/text/angular/text.component';

/**
 * Angular conversion of the test interface with columnsLayout, paragraphField, dateField, textField, and dateTimeField.
 * Local state uses signal() for reactive updates. The interface demonstrates field layouts, labels, help tooltips, and form validation.
 */
@Component({
  selector: 'app-ad-input-fields-test',
  standalone: true,
  imports: [
    AppianColumnsLayoutComponent,
    AppianColumnLayoutComponent,
    AppianParagraphFieldComponent,
    AppianDateFieldComponent,
    AppianTextFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Local variable state (unused in template but available for future binding) -->
    @let local1 = 1;

    <!-- First columnsLayout: Paragraph, Date fields, and DateTime fields -->
    <appian-columns-layout>
      <!-- Column 1: Paragraph Field -->
      <appian-column-layout>
        <appian-paragraph-field
          label="Paragraph"
          labelPosition="ABOVE"
          placeholder="Placeholder"
          instructions="Instructions"
          height="MEDIUM">
        </appian-paragraph-field>
      </appian-column-layout>

      <!-- Column 2: Date and DateTime Fields -->
      <appian-column-layout>
        <appian-date-field
          label="Date"
          labelPosition="ADJACENT"
          helpTooltip="Help Tooltip Date"
          instructions="Instructions Date"
          marginAbove="LESS"
          marginBelow="LESS">
        </appian-date-field>

        <!-- DateTime Field - using stub HTML until component is built -->
        <div class="af-field" [attr.data-label-position]="'ABOVE'">
          <label class="af-label">Date &amp; Time</label>
          <input type="datetime-local" class="af-input" />
        </div>
      </appian-column-layout>

      <!-- Column 3: Empty -->
      <appian-column-layout></appian-column-layout>
    </appian-columns-layout>

    <!-- Text Field -->
    <appian-text-field
      label="Text"
      labelPosition="ABOVE"
      helpTooltip="Help Tooltip Text"
      placeholder="Placeholder Text"
      instructions="Instructions Instructions Instructions"
      [characterLimit]="25"
      marginAbove="MORE"
      marginBelow="MORE"
      align="CENTER">
    </appian-text-field>

    <!-- Second columnsLayout: Date fields with different label positions -->
    <appian-columns-layout>
      <!-- Column 1: Date Field with ABOVE label -->
      <appian-column-layout>
        <appian-date-field
          label="Date"
          labelPosition="ABOVE">
        </appian-date-field>
      </appian-column-layout>

      <!-- Column 2: Date Field with JUSTIFIED label and disabled state -->
      <appian-column-layout>
        <appian-date-field
          label="Date"
          labelPosition="JUSTIFIED"
          [value]="todayValue()"
          [disabled]="true">
        </appian-date-field>
      </appian-column-layout>

      <!-- Column 3: Empty -->
      <appian-column-layout></appian-column-layout>
    </appian-columns-layout>

    <!-- Third columnsLayout: DateTime fields with different label positions -->
    <appian-columns-layout>
      <!-- Column 1: DateTime Field with ABOVE label - stub -->
      <appian-column-layout>
        <div class="af-field" [attr.data-label-position]="'ABOVE'">
          <label class="af-label">Date &amp; Time</label>
          <input type="datetime-local" class="af-input" />
        </div>
      </appian-column-layout>

      <!-- Column 2: DateTime Field with ADJACENT label, help tooltip, instructions, and read-only - stub -->
      <appian-column-layout>
        <div class="af-field" [attr.data-label-position]="'ADJACENT'">
          <div class="af-label">
            <label class="af-label-text">Date &amp; Time</label>
            <span class="af-help" data-help-content="hgv,jhv,j"></span>
          </div>
          <input type="datetime-local" class="af-input" [value]="nowValue()" readonly />
          <div class="af-instructions">lkj;lj;lhkhlkhjl</div>
        </div>
      </appian-column-layout>

      <!-- Column 3: Empty -->
      <appian-column-layout></appian-column-layout>
    </appian-columns-layout>
  `,
})
export class AdInputFieldsTestComponent {
  protected readonly todayValue = signal(this.getTodayISO());
  protected readonly nowValue = signal(this.getNowISO());

  private getTodayISO(): string {
    return new Date().toISOString().split('T')[0];
  }

  private getNowISO(): string {
    return new Date().toISOString().slice(0, 16);
  }
}
