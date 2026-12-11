import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { AppianStandardIconComponent } from '../../../icons/angular/icons.component';
import { AppianFieldHelpComponent } from '../../shared/angular/appian-shared.components';
import { checkEnumValue as check, isAppianHex, isDarkHex, kebab } from '../../shared/angular/appian-shared.types';
import {
  STAMP_ALIGNS, STAMP_BACKGROUNDS, STAMP_CONTENT_COLORS, STAMP_FIELD_DEFAULTS as D, STAMP_LABEL_POSITIONS, STAMP_MARGINS,
  STAMP_SHAPES, STAMP_SIZES,
  type StampAlign, type StampBackground, type StampContentColor, type StampLabelPosition, type StampMargin, type StampShape,
  type StampSize,
} from './stamp-field.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!stampField` analog. One input per Appian parameter.
 * Styles come from ../stamp-field.css.
 */
@Component({
  selector: 'appian-stamp-field',
  standalone: true,
  imports: [AppianFieldHelpComponent, AppianStandardIconComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../stamp-field.css'],
  host: {
    class: 'af-field sf-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-align]': 'view().align',
    '[style.--af-margin-above]': 'view().marginAbove',
    '[style.--af-margin-below]': 'view().marginBelow',
  },
  template: `
    @if (showWhen()) {
      @let v = view();
      @if (label() || showHelp()) {
        <div class="af-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">
          @if (label()) { <span class="af-label-text" [id]="labelId">{{ label() }}</span> }
          @if (showHelp()) { <appian-field-help [content]="helpTooltip()" [helpId]="id + '-help'" /> }
        </div>
      }
      <div class="af-body">
        <div class="sf-wrapper">
          <div class="sf-stamp" [attr.data-size]="v.size" [attr.data-shape]="v.shape" [attr.data-background]="v.background"
               [attr.data-content]="v.content" [attr.data-light]="v.light ? '' : null" [style.--sf-background]="v.backgroundHex"
               [style.--sf-content]="v.contentHex" [attr.title]="tooltip() || null">
            <div class="sf-contents">
              @if (text()) { <span class="sf-text">{{ text() }}</span> } @else if (v.icon) { <svg [appianIcon]="v.icon"></svg> }
            </div>
          </div>
        </div>
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianStampFieldComponent {
  readonly label = input(D.label);
  readonly labelPosition = input<StampLabelPosition>(D.labelPosition);
  readonly instructions = input(D.instructions);
  readonly helpTooltip = input(D.helpTooltip);
  readonly icon = input(D.icon);
  readonly text = input(D.text);
  readonly backgroundColor = input<StampBackground>(D.backgroundColor);
  readonly contentColor = input<StampContentColor>(D.contentColor);
  readonly size = input<StampSize>(D.size);
  readonly shape = input<StampShape>(D.shape);
  readonly align = input<StampAlign>(D.align);
  readonly tooltip = input(D.tooltip);
  readonly accessibilityText = input(D.accessibilityText);
  readonly showWhen = input(D.showWhen);
  readonly marginAbove = input<StampMargin>(D.marginAbove);
  readonly marginBelow = input<StampMargin>(D.marginBelow);

  protected readonly id = `sf-${++nextId}`;
  protected readonly labelId = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly descriptionId = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), STAMP_LABEL_POSITIONS);
    check('backgroundColor', this.backgroundColor(), STAMP_BACKGROUNDS, true);
    check('contentColor', this.contentColor(), STAMP_CONTENT_COLORS, true);
    check('size', this.size(), STAMP_SIZES);
    check('shape', this.shape(), STAMP_SHAPES);
    check('align', this.align(), STAMP_ALIGNS);
    check('marginAbove', this.marginAbove(), STAMP_MARGINS);
    check('marginBelow', this.marginBelow(), STAMP_MARGINS);
    const bg = this.backgroundColor();
    const content = this.contentColor();
    const bgHex = isAppianHex(bg) ? bg : null;
    return {
      labelPosition: this.labelPosition(),
      align: this.align(),
      size: this.size(),
      shape: this.shape(),
      background: bgHex ? null : bg,
      backgroundHex: bgHex,
      light: bgHex ? !isDarkHex(bgHex) : bg === 'SECONDARY' || bg === 'TRANSPARENT',
      content: isAppianHex(content) || content === 'STANDARD' ? null : content,
      contentHex: isAppianHex(content) ? content : null,
      icon: this.icon().toLowerCase(),
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');
}
