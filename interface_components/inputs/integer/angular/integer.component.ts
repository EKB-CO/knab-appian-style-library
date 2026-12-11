import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../../shared/angular/appian-shared.types';
import {
  INTEGER_FIELD_ALIGNS, INTEGER_FIELD_DEFAULTS as D, INTEGER_FIELD_LABEL_POSITIONS, INTEGER_FIELD_MARGINS,
  toValidationMessages,
  type InputValidations, type IntegerFieldAlign, type IntegerFieldLabelPosition, type IntegerFieldMargin,
} from './integer.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!integerField` analog. One input per Appian parameter.
 * `value` is a whole number or null. Handle (valueChange) for user edits; saveInto is not supported.
 * Styles come from ../integer.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-integer-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../../shared/appian-shared.css', '../integer.css'],
  host: {
    class: 'af-field ni-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-align]': 'view().align',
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
          type="number"
          step="1"
          inputmode="numeric"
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
          <div class="ni-messages" [id]="messagesId" role="alert">
            @for (msg of v.messages; track $index) { <p class="ni-message">{{ msg }}</p> }
          </div>
        }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianIntegerFieldComponent {
  readonly label            = input(D.label);
  readonly labelPosition    = input<IntegerFieldLabelPosition>(D.labelPosition);
  readonly instructions     = input(D.instructions);
  readonly helpTooltip      = input(D.helpTooltip);
  readonly placeholder      = input(D.placeholder);
  readonly value            = input<number | null>(D.value);
  readonly required         = input(D.required);
  readonly requiredMessage  = input(D.requiredMessage);
  readonly readOnly         = input(D.readOnly);
  readonly disabled         = input(D.disabled);
  readonly align            = input<IntegerFieldAlign | null>(D.align);
  readonly validations      = input<InputValidations>(D.validations);
  readonly validationGroup  = input(D.validationGroup);
  readonly showWhen         = input(D.showWhen);
  readonly accessibilityText = input(D.accessibilityText);
  readonly marginAbove      = input<IntegerFieldMargin>(D.marginAbove);
  readonly marginBelow      = input<IntegerFieldMargin>(D.marginBelow);

  readonly valueChange = output<number | null>();

  protected readonly id            = `ni-${++nextId}`;
  protected readonly inputId       = `${this.id}-input`;
  protected readonly labelId       = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly messagesId    = `${this.id}-messages`;
  protected readonly descriptionId = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), INTEGER_FIELD_LABEL_POSITIONS);
    if (this.align() !== null) check('align', this.align()!, INTEGER_FIELD_ALIGNS);
    check('marginAbove', this.marginAbove(), INTEGER_FIELD_MARGINS);
    check('marginBelow', this.marginBelow(), INTEGER_FIELD_MARGINS);
    const v = this.value();
    if (v !== null && !Number.isInteger(v)) throw new TypeError(`integer field value must be a whole number or null, got: ${v}`);
    const messages = toValidationMessages(this.validations());
    const describedBy = [
      this.instructions() ? this.instructionsId : null,
      messages.length ? this.messagesId : null,
      this.accessibilityText() ? this.descriptionId : null,
    ].filter(Boolean).join(' ') || null;
    return {
      labelPosition: this.labelPosition(),
      align: this.align() ?? null,
      messages,
      ariaDescribedBy: describedBy,
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');

  protected onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    if (raw === '') { this.valueChange.emit(null); return; }
    const n = Number(raw);
    this.valueChange.emit(Number.isInteger(n) ? n : null);
  }
}
