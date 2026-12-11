import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input,
} from '@angular/core';
import { AppianFieldHelpComponent } from '../../shared/angular/appian-shared.components';
import { checkEnumValue as check, kebab } from '../../shared/angular/appian-shared.types';
import {
  IMAGE_FIELD_ALIGNS, IMAGE_FIELD_DEFAULTS as D, IMAGE_FIELD_LABEL_POSITIONS,
  IMAGE_FIELD_MARGIN_ABOVES, IMAGE_FIELD_MARGIN_BELOWS, IMAGE_FIELD_SIZES, IMAGE_FIELD_STYLES,
  toImageModels,
  type ImageFieldAlign, type ImageFieldImageResolver, type ImageFieldLabelPosition,
  type ImageFieldMarginAbove, type ImageFieldMarginBelow, type ImageFieldSize, type ImageFieldStyle,
} from './image-field.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!imageField` analog. One input per Appian parameter.
 * Pass a!webImage objects via `images`; for a!documentImage / a!userImage provide `imageResolver`.
 * Styles come from ../image-field.css; shared field chrome from shared/appian-shared.css.
 */
@Component({
  selector: 'appian-image-field',
  standalone: true,
  imports: [AppianFieldHelpComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../image-field.css'],
  host: {
    class: 'af-field imf-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-align]': 'view().align',
    '[attr.data-size]': 'size()',
    '[attr.data-style]': 'style()',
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
        <div class="imf-images"
             [attr.role]="label() || accessibilityText() ? 'group' : null"
             [attr.aria-labelledby]="label() ? labelId : null"
             [attr.aria-describedby]="accessibilityText() ? descriptionId : null">
          @for (img of v.imageModels; track $index) {
            <img class="imf-img" [src]="img.src" [alt]="img.alt" [attr.title]="img.caption || null" />
          }
        </div>
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianImageFieldComponent {
  readonly label           = input(D.label);
  readonly labelPosition   = input<ImageFieldLabelPosition>(D.labelPosition);
  readonly instructions    = input(D.instructions);
  readonly helpTooltip     = input(D.helpTooltip);
  readonly images          = input<unknown>(D.images);
  readonly showWhen        = input(D.showWhen);
  readonly size            = input<ImageFieldSize>(D.size);
  readonly isThumbnail     = input(D.isThumbnail);
  readonly style           = input<ImageFieldStyle>(D.style);
  readonly align           = input<ImageFieldAlign>(D.align);
  readonly accessibilityText = input(D.accessibilityText);
  readonly marginAbove     = input<ImageFieldMarginAbove>(D.marginAbove);
  readonly marginBelow     = input<ImageFieldMarginBelow>(D.marginBelow);

  /** Optional resolver for a!documentImage and a!userImage objects. */
  readonly imageResolver   = input<ImageFieldImageResolver | null>(null);

  protected readonly id             = `imf-${++nextId}`;
  protected readonly labelId        = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly descriptionId  = `${this.id}-description`;

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), IMAGE_FIELD_LABEL_POSITIONS);
    check('size', this.size(), IMAGE_FIELD_SIZES);
    check('style', this.style(), IMAGE_FIELD_STYLES);
    check('align', this.align(), IMAGE_FIELD_ALIGNS);
    check('marginAbove', this.marginAbove(), IMAGE_FIELD_MARGIN_ABOVES);
    check('marginBelow', this.marginBelow(), IMAGE_FIELD_MARGIN_BELOWS);
    return {
      labelPosition: this.labelPosition(),
      align: this.align(),
      imageModels: toImageModels(this.images(), this.imageResolver() ?? undefined),
      marginAbove: `var(--af-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--af-space-${kebab(this.marginBelow())})`,
    };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');
}
