import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../../shared/angular/appian-shared.types';
import {
  DATE_FIELD_DEFAULTS as D, DATE_FIELD_LABEL_POSITIONS, DATE_FIELD_MARGINS,
  isIsoDate, toValidationMessages,
  type DateFieldLabelPosition, type DateFieldMargin, type InputValidations,
} from './date.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!dateField` analog. One input per Appian parameter.
 * `value` is an ISO 8601 date string (YYYY-MM-DD) or null.
 * Handle (valueChange) for user edits; saveInto is not supported.
 * Styles come from ../date.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-date-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../../shared/appian-shared.css', '../date.css'],
  host: {
    class: 'af-field dt-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-invalid]': 'view().messages.length ? "" : null',
    '[style.--af-margin-above]': 'view().marginAbove',
    '[style.--af-margin-below]': 'view().marginBelow',
  },
  template: `
    @if (showWhen()) {
      @let v = view();
      @if (label() || showHelp()) {
        <div class="af-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">
          @if (label()) { <label class="af-label-text" [for]="inputId" [id]="labelId">{{ label() }}</label> }
          @if (showHelp()) { <appian-field-help [content]="helpTooltip()" [helpId]="id + '-help'" /> }
        </div>
      }
      <div class="af-body">
        <input
          type="date"
          [id]="inputId"
          [value]="value() ?? ''"
          [placeholder]="placeholder()"
          [required]="required()"
          [readOnly]="readOnly()"
          [disabled]="disabled()"
          [attr.aria-labelledby]="label() ? labelId : null"
          [attr.aria-describedby]="v.ariaDescribedBy"
          [attr.aria-invalid]="v.messages.length ? 'true' : null"
          (input)="onInput($event)"
        />
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
        @if (v.messages.length) {
          <div class="dt-messages" [id]="messagesId" role="alert">
            @for (msg of v.messages; track $index) { <p class="dt-message">{{ msg }}</p> }
          </div>
        }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianDateFieldComponent {
  readonly label            = input(D.label);
  readonly labelPosition    = input<DateFieldLabelPosition>(D.labelPosition);
  readonly instructions     = input(D.instructions);
  readonly helpTooltip      = input(D.helpTooltip);
  readonly placeholder      = input(D.placeholder);
  readonly value            = input<string | null>(D.value);
  readonly required         = input(D.required);
  readonly requiredMessage  = input(D.requiredMessage);
  readonly readOnly         = input(D.readOnly);
  readonly disabled         = input(D.disabled);
  readonly validations      = input<InputValidations>(D.validations);
  readonly validationGroup  = input(D.validationGroup);
  readonly showWhen         = input(D.showWhen);
  readonly accessibilityText = input(D.accessibilityText);
  readonly marginAbove      = input<DateFieldMargin>(D.marginAbove);
  readonly marginBelow      = input<DateFieldMargin>(D.marginBelow);

  readonly valueChange = output<string | null>();

  protected readonly id            = `dt-${++nextId}`;
  protected readonly inputId       = `${this.id}-input`;
  protected readonly labelId       = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly messagesId    = `${this.id}-messages`;
  protected readonly descriptionId = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), DATE_FIELD_LABEL_POSITIONS);
    check('marginAbove', this.marginAbove(), DATE_FIELD_MARGINS);
    check('marginBelow', this.marginBelow(), DATE_FIELD_MARGINS);
    const v = this.value();
    if (v !== null && !isIsoDate(v)) throw new TypeError(`date field value must be YYYY-MM-DD or null, got: ${v}`);
    const messages = toValidationMessages(this.validations());
    const describedBy = [
      this.instructions() ? this.instructionsId : null,
      messages.length ? this.messagesId : null,
      this.accessibilityText() ? this.descriptionId : null,
    ].filter(Boolean).join(' ') || null;
    return {
      labelPosition: this.labelPosition(),
      messages,
      ariaDescribedBy: describedBy,
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');

  protected onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.valueChange.emit(raw || null);
  }
}
