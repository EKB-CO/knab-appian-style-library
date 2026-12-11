import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input,
  output,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../../shared/angular/appian-shared.types';
import {
  DROPDOWN_FIELD_LABEL_POSITIONS, DROPDOWN_FIELD_SEARCH_DISPLAYS, DROPDOWN_FIELD_MARGIN_ABOVES, DROPDOWN_FIELD_MARGIN_BELOWS, DROPDOWN_FIELD_DEFAULTS as D, toValidationMessages, toChoiceList, type InputValidations, type DropdownFieldLabelPosition, type DropdownFieldSearchDisplay, type DropdownFieldMarginAbove, type DropdownFieldMarginBelow,
} from './dropdown.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!dropdownField` analog. One input per Appian parameter.
 * Handle (valueChange) for user edits; saveInto is not supported.
 * searchDisplay is stored but not implemented — native <select> has no built-in search.
 * Styles come from ../dropdown.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-dropdown-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../../shared/appian-shared.css', '../dropdown.css'],
  host: {
    class: 'af-field dd-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-invalid]': 'view().messages.length ? "" : null',
    '[attr.data-showing-placeholder]': 'isShowingPlaceholder() ? "" : null',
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
        <select
          [id]="inputId"
          [disabled]="disabled()"
          [required]="required()"
          [attr.aria-labelledby]="label() ? labelId : null"
          [attr.aria-describedby]="v.ariaDescribedBy"
          [attr.aria-invalid]="v.messages.length ? 'true' : null"
          (change)="onChange($event)"
        >
          @if (placeholder()) {
            <option value="" [selected]="v.currentValue == null">{{ placeholder() }}</option>
          }
          @for (choice of v.choices; track choice.value + '-' + $index) {
            <option [value]="choice.value" [selected]="choice.selected">{{ choice.label }}</option>
          }
        </select>
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
        @if (v.messages.length) {
          <div class="dd-messages" [id]="messagesId" role="alert">
            @for (msg of v.messages; track $index) { <p class="dd-message">{{ msg }}</p> }
          </div>
        }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianDropdownFieldComponent {
  readonly label            = input<string>(D.label);
  readonly labelPosition    = input<DropdownFieldLabelPosition>(D.labelPosition);
  readonly instructions     = input<string>(D.instructions);
  readonly helpTooltip      = input<string>(D.helpTooltip);
  readonly placeholder      = input<string>(D.placeholder);
  readonly choiceLabels     = input<InputValidations>(D.choiceLabels);
  readonly choiceValues     = input<InputValidations>(D.choiceValues);
  readonly value            = input<unknown>(D.value);
  readonly required         = input(D.required);
  readonly requiredMessage  = input<string>(D.requiredMessage);
  readonly disabled         = input(D.disabled);
  readonly searchDisplay    = input<DropdownFieldSearchDisplay>(D.searchDisplay);
  readonly validations      = input<InputValidations>(D.validations);
  readonly validationGroup  = input<string>(D.validationGroup);
  readonly showWhen         = input(D.showWhen);
  readonly accessibilityText = input<string>(D.accessibilityText);
  readonly marginAbove      = input<DropdownFieldMarginAbove>(D.marginAbove);
  readonly marginBelow      = input<DropdownFieldMarginBelow>(D.marginBelow);

  readonly valueChange = output<string | null>();

  protected readonly id             = `dd-${++nextId}`;
  protected readonly inputId        = `${this.id}-input`;
  protected readonly labelId        = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly messagesId     = `${this.id}-messages`;
  protected readonly descriptionId  = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), DROPDOWN_FIELD_LABEL_POSITIONS);
    check('searchDisplay', this.searchDisplay(), DROPDOWN_FIELD_SEARCH_DISPLAYS);
    check('marginAbove', this.marginAbove(), DROPDOWN_FIELD_MARGIN_ABOVES);
    check('marginBelow', this.marginBelow(), DROPDOWN_FIELD_MARGIN_BELOWS);
    const messages = toValidationMessages(this.validations());
    const describedBy = [
      this.instructions() ? this.instructionsId : null,
      messages.length ? this.messagesId : null,
      this.accessibilityText() ? this.descriptionId : null,
    ].filter(Boolean).join(' ') || null;

    const labels = toChoiceList(this.choiceLabels());
    const values = toChoiceList(this.choiceValues());
    const currentValue = this.value() != null ? String(this.value()) : null;
    const choices = labels.map((label, i) => ({
      label,
      value: values[i] !== undefined ? values[i] : label,
      selected: currentValue !== null && (values[i] !== undefined ? values[i] : label) === currentValue,
    }));

    return {
      labelPosition: this.labelPosition(),
      messages,
      ariaDescribedBy: describedBy,
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
      choices,
      currentValue,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');

  protected readonly isShowingPlaceholder = computed(() =>
    !!this.placeholder() && this.value() == null,
  );

  protected onChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.valueChange.emit(val === '' ? null : val);
  }
}
