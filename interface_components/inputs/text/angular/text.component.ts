import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../../shared/angular/appian-shared.types';
import {
  TEXT_FIELD_ALIGNS, TEXT_FIELD_DEFAULTS as D, TEXT_FIELD_LABEL_POSITIONS, TEXT_FIELD_MARGINS,
  toValidationMessages,
  type InputValidations, type TextFieldAlign, type TextFieldLabelPosition, type TextFieldMargin,
} from './text.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!textField` analog. One input per Appian parameter.
 * Handle (valueChange) for user edits; saveInto is not supported.
 * Styles come from ../text.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-text-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../../shared/appian-shared.css', '../text.css'],
  host: {
    class: 'af-field ti-field',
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
          [id]="inputId"
          [type]="masked() ? 'password' : 'text'"
          [value]="value()"
          [placeholder]="placeholder()"
          [required]="required()"
          [readOnly]="readOnly()"
          [disabled]="disabled()"
          [maxLength]="characterLimit() ?? 999999"
          [attr.aria-labelledby]="label() ? labelId : null"
          [attr.aria-describedby]="v.ariaDescribedBy"
          [attr.aria-invalid]="v.messages.length ? 'true' : null"
          (input)="onInput($event)"
        />
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
        @if (v.messages.length) {
          <div class="ti-messages" [id]="messagesId" role="alert">
            @for (msg of v.messages; track $index) { <p class="ti-message">{{ msg }}</p> }
          </div>
        }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianTextFieldComponent {
  readonly label            = input(D.label);
  readonly labelPosition    = input<TextFieldLabelPosition>(D.labelPosition);
  readonly instructions     = input(D.instructions);
  readonly helpTooltip      = input(D.helpTooltip);
  readonly placeholder      = input(D.placeholder);
  readonly value            = input(D.value);
  readonly required         = input(D.required);
  readonly requiredMessage  = input(D.requiredMessage);
  readonly readOnly         = input(D.readOnly);
  readonly disabled         = input(D.disabled);
  readonly masked           = input(D.masked);
  readonly characterLimit   = input<number | null>(D.characterLimit);
  readonly align            = input<TextFieldAlign | null>(D.align);
  readonly validations      = input<InputValidations>(D.validations);
  readonly validationGroup  = input(D.validationGroup);
  readonly showWhen         = input(D.showWhen);
  readonly accessibilityText = input(D.accessibilityText);
  readonly marginAbove      = input<TextFieldMargin>(D.marginAbove);
  readonly marginBelow      = input<TextFieldMargin>(D.marginBelow);

  readonly valueChange = output<string>();

  protected readonly id            = `ti-${++nextId}`;
  protected readonly inputId       = `${this.id}-input`;
  protected readonly labelId       = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly messagesId    = `${this.id}-messages`;
  protected readonly descriptionId = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), TEXT_FIELD_LABEL_POSITIONS);
    if (this.align() !== null) check('align', this.align()!, TEXT_FIELD_ALIGNS);
    check('marginAbove', this.marginAbove(), TEXT_FIELD_MARGINS);
    check('marginBelow', this.marginBelow(), TEXT_FIELD_MARGINS);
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
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }
}
