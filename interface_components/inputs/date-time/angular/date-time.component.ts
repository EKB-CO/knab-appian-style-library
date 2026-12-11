import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input,
  output,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../../shared/angular/appian-shared.types';
import {
  DATE_TIME_FIELD_LABEL_POSITIONS, DATE_TIME_FIELD_MARGIN_ABOVES, DATE_TIME_FIELD_MARGIN_BELOWS, DATE_TIME_FIELD_DEFAULTS as D, toValidationMessages, type InputValidations, type DateTimeFieldLabelPosition, type DateTimeFieldMarginAbove, type DateTimeFieldMarginBelow,
} from './date-time.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!dateTimeField` analog. One input per Appian parameter.
 * Handle (valueChange) for user edits; saveInto is not supported.
 * Styles come from ../date-time.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-date-time-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../../shared/appian-shared.css', '../date-time.css'],
  host: {
    class: 'af-field dtm-field',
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
          type="datetime-local"
          [id]="inputId"
          [value]="value() ?? ''"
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
          <div class="dtm-messages" [id]="messagesId" role="alert">
            @for (msg of v.messages; track $index) { <p class="dtm-message">{{ msg }}</p> }
          </div>
        }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianDateTimeFieldComponent {
  readonly label = input<string>(D.label);
  readonly labelPosition = input<DateTimeFieldLabelPosition>(D.labelPosition);
  readonly instructions = input<string>(D.instructions);
  readonly helpTooltip = input<string>(D.helpTooltip);
  readonly value = input<string | null>(D.value);
  readonly required = input(D.required);
  readonly requiredMessage = input<string>(D.requiredMessage);
  readonly readOnly = input(D.readOnly);
  readonly disabled = input(D.disabled);
  readonly validations = input<InputValidations>(D.validations);
  readonly validationGroup = input<string>(D.validationGroup);
  readonly showWhen = input(D.showWhen);
  readonly accessibilityText = input<string>(D.accessibilityText);
  readonly marginAbove = input<DateTimeFieldMarginAbove>(D.marginAbove);
  readonly marginBelow = input<DateTimeFieldMarginBelow>(D.marginBelow);

  readonly valueChange = output<string | null>();

  protected readonly id             = `dtm-${++nextId}`;
  protected readonly inputId        = `${this.id}-input`;
  protected readonly labelId        = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly messagesId     = `${this.id}-messages`;
  protected readonly descriptionId  = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), DATE_TIME_FIELD_LABEL_POSITIONS);
    check('marginAbove', this.marginAbove(), DATE_TIME_FIELD_MARGIN_ABOVES);
    check('marginBelow', this.marginBelow(), DATE_TIME_FIELD_MARGIN_BELOWS);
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
