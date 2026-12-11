import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input,
  output,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../../shared/angular/appian-shared.types';
import {
  PARAGRAPH_FIELD_LABEL_POSITIONS, PARAGRAPH_FIELD_HEIGHTS, PARAGRAPH_FIELD_REFRESH_AFTERS, PARAGRAPH_FIELD_MARGIN_ABOVES, PARAGRAPH_FIELD_MARGIN_BELOWS, PARAGRAPH_FIELD_DEFAULTS as D, toValidationMessages, type InputValidations, type ParagraphFieldLabelPosition, type ParagraphFieldHeight, type ParagraphFieldRefreshAfter, type ParagraphFieldMarginAbove, type ParagraphFieldMarginBelow,
} from './paragraph.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!paragraphField` analog. One input per Appian parameter.
 * Handle (valueChange) for user edits; saveInto is not supported.
 * Styles come from ../paragraph.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-paragraph-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../../shared/appian-shared.css', '../paragraph.css'],
  host: {
    class: 'af-field pf-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-height]': 'height()',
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
        <textarea
          [id]="inputId"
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
        ></textarea>
        @if (showCharacterCount() && characterLimit() !== null) {
          <div class="pf-char-count" [attr.data-over]="v.charsOver ? '' : null">
            {{ v.charsRemaining }} characters remaining
          </div>
        }
        @if (v.messages.length) {
          <div class="pf-messages" [id]="messagesId" role="alert">
            @for (msg of v.messages; track $index) { <p class="pf-message">{{ msg }}</p> }
          </div>
        }
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianParagraphFieldComponent {
  readonly label = input<string>(D.label);
  readonly labelPosition = input<ParagraphFieldLabelPosition>(D.labelPosition);
  readonly instructions = input<string>(D.instructions);
  readonly helpTooltip = input<string>(D.helpTooltip);
  readonly placeholder = input<string>(D.placeholder);
  readonly value = input<string>(D.value);
  readonly required = input(D.required);
  readonly requiredMessage = input<string>(D.requiredMessage);
  readonly readOnly = input(D.readOnly);
  readonly disabled = input(D.disabled);
  readonly height = input<ParagraphFieldHeight>(D.height);
  readonly characterLimit = input<number | null>(D.characterLimit);
  readonly showCharacterCount = input(D.showCharacterCount);
  readonly refreshAfter = input<ParagraphFieldRefreshAfter>(D.refreshAfter);
  readonly validations = input<InputValidations>(D.validations);
  readonly validationGroup = input<string>(D.validationGroup);
  readonly showWhen = input(D.showWhen);
  readonly accessibilityText = input<string>(D.accessibilityText);
  readonly marginAbove = input<ParagraphFieldMarginAbove>(D.marginAbove);
  readonly marginBelow = input<ParagraphFieldMarginBelow>(D.marginBelow);

  readonly valueChange = output<string | null>();

  protected readonly id             = `pf-${++nextId}`;
  protected readonly inputId        = `${this.id}-input`;
  protected readonly labelId        = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly messagesId     = `${this.id}-messages`;
  protected readonly descriptionId  = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), PARAGRAPH_FIELD_LABEL_POSITIONS);
    check('height', this.height(), PARAGRAPH_FIELD_HEIGHTS);
    check('refreshAfter', this.refreshAfter(), PARAGRAPH_FIELD_REFRESH_AFTERS);
    check('marginAbove', this.marginAbove(), PARAGRAPH_FIELD_MARGIN_ABOVES);
    check('marginBelow', this.marginBelow(), PARAGRAPH_FIELD_MARGIN_BELOWS);
    const messages = toValidationMessages(this.validations());
    const describedBy = [
      this.instructions() ? this.instructionsId : null,
      messages.length ? this.messagesId : null,
      this.accessibilityText() ? this.descriptionId : null,
    ].filter(Boolean).join(' ') || null;
    const limit = this.characterLimit();
    const usedChars = this.value().length;
    return {
      labelPosition: this.labelPosition(),
      messages,
      ariaDescribedBy: describedBy,
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
      charsRemaining: limit !== null ? limit - usedChars : null,
      charsOver: limit !== null && usedChars > limit,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');

  protected onInput(event: Event): void {
    this.valueChange.emit((event.target as HTMLTextAreaElement).value);
  }
}
