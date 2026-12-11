import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { AppianFieldHelpComponent } from '../../shared/angular/appian-shared.components';
import { checkEnumValue as check, isAppianHex, isDarkHex, kebab } from '../../shared/angular/appian-shared.types';
import {
  TAG_COLORS, TAG_FIELD_ALIGNS, TAG_FIELD_DEFAULTS as D, TAG_FIELD_LABEL_POSITIONS, TAG_FIELD_MARGINS, TAG_FIELD_SIZES,
  TAG_ITEM_DEFAULTS,
  type TagFieldAlign, type TagFieldLabelPosition, type TagFieldMargin, type TagFieldSize, type TagItem,
} from './tag-field.types';

const NAMED: Record<string, string> = { ACCENT: '#1d659c', POSITIVE: '#117c00', NEGATIVE: '#b2002c', WARN: '#d97706', SECONDARY: '#dddddd' };
let nextId = 0;

/**
 * Angular binding of the Style library `a!tagField` analog. One input per Appian parameter;
 * `tags` takes a!tagItem objects. Styles come from ../tag-field.css.
 */
@Component({
  selector: 'appian-tag-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../tag-field.css'],
  host: {
    class: 'af-field tf-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-align]': 'view().align',
    '[attr.data-size]': 'view().size',
    '[style.--af-margin-above]': 'view().marginAbove',
    '[style.--af-margin-below]': 'view().marginBelow',
  },
  template: `
    @if (showWhen()) {
      @if (label() || showHelp()) {
        <div class="af-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">
          @if (label()) { <span class="af-label-text" [id]="labelId">{{ label() }}</span> }
          @if (showHelp()) { <appian-field-help [content]="helpTooltip()" [helpId]="id + '-help'" /> }
        </div>
      }
      <div class="af-body">
        <div class="tf-tags" [attr.role]="label() || describedBy() ? 'group' : null"
             [attr.aria-labelledby]="label() ? labelId : null" [attr.aria-describedby]="describedBy()">
          @for (tag of view().tags; track $index) {
            <span class="tf-tag" [attr.title]="tag.tooltip || tag.text" [attr.data-background]="tag.named"
                  [style.background]="tag.hex" [style.color]="tag.textColor" [attr.data-dark]="tag.dark ? '' : null">{{ tag.text }}</span>
          }
        </div>
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianTagFieldComponent {
  readonly label = input(D.label);
  readonly labelPosition = input<TagFieldLabelPosition>(D.labelPosition);
  readonly instructions = input(D.instructions);
  readonly helpTooltip = input(D.helpTooltip);
  readonly tags = input<readonly TagItem[] | null>(D.tags);
  readonly align = input<TagFieldAlign>(D.align);
  readonly size = input<TagFieldSize>(D.size);
  readonly accessibilityText = input(D.accessibilityText);
  readonly showWhen = input(D.showWhen);
  readonly marginAbove = input<TagFieldMargin>(D.marginAbove);
  readonly marginBelow = input<TagFieldMargin>(D.marginBelow);

  protected readonly id = `tf-${++nextId}`;
  protected readonly labelId = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly descriptionId = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), TAG_FIELD_LABEL_POSITIONS);
    check('align', this.align(), TAG_FIELD_ALIGNS);
    check('size', this.size(), TAG_FIELD_SIZES);
    check('marginAbove', this.marginAbove(), TAG_FIELD_MARGINS);
    check('marginBelow', this.marginBelow(), TAG_FIELD_MARGINS);
    const tags = (this.tags() ?? []).map((input) => {
      for (const key of Object.keys(input)) if (!(key in TAG_ITEM_DEFAULTS)) throw new TypeError(`Unknown tag item property: ${key}`);
      const tag = { ...TAG_ITEM_DEFAULTS, ...input };
      check('backgroundColor', tag.backgroundColor, TAG_COLORS, true);
      if (tag.textColor !== null && !isAppianHex(tag.textColor)) throw new TypeError(`Invalid textColor: ${tag.textColor}`);
      const hex = isAppianHex(tag.backgroundColor) ? tag.backgroundColor : null;
      return {
        show: tag.showWhen,
        text: String(tag.text ?? ''),
        tooltip: tag.tooltip,
        named: hex ? null : tag.backgroundColor,
        hex,
        textColor: tag.textColor,
        dark: !tag.textColor && isDarkHex(hex ?? NAMED[tag.backgroundColor]),
      };
    }).filter((tag) => tag.show);
    return {
      labelPosition: this.labelPosition(),
      align: this.align(),
      size: this.size(),
      tags,
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');
  protected readonly describedBy = computed(() => [
    this.instructions() ? this.instructionsId : null,
    this.accessibilityText() ? this.descriptionId : null,
  ].filter(Boolean).join(' ') || null);
}
