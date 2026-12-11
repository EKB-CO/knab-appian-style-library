import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input,
} from '@angular/core';
import { checkEnumValue as check, isAppianHex, kebab } from '../../shared/angular/appian-shared.types';
import {
  BILLBOARD_LAYOUT_HEIGHTS, BILLBOARD_LAYOUT_MARGIN_BELOWS,
  BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_HORIZONTALS,
  BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_VERTICALS,
  BILLBOARD_LAYOUT_DEFAULTS as D,
  type BillboardLayoutHeight,
  type BillboardLayoutMarginBelow,
  type BillboardLayoutMarginAbove,
  type BillboardLayoutBackgroundMediaPositionHorizontal,
  type BillboardLayoutBackgroundMediaPositionVertical,
} from './billboard-layout.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!billboardLayout` analog. One input per Appian parameter.
 * Project overlay content (a!fullOverlay / a!columnOverlay / a!barOverlay) as `<ng-content>`.
 * `backgroundColor` accepts any valid CSS hex color (3 or 6 hex digits, with or without alpha).
 * Styles come from ../billboard-layout.css.
 */
@Component({
  selector: 'appian-billboard-layout',
  standalone: true,
  imports: [],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../billboard-layout.css'],
  host: {
    class: 'bbl-layout',
    '[attr.hidden]':          'showWhen() ? null : ""',
    '[attr.data-height]':     'height()',
    '[attr.data-bg-pos-h]':   'backgroundMediaPositionHorizontal()',
    '[attr.data-bg-pos-v]':   'backgroundMediaPositionVertical()',
    '[attr.aria-describedby]': 'accessibilityText() ? descriptionId : null',
    '[style.--bbl-bg]':          'view().bg',
    '[style.--bbl-bg-image]':    'view().bgImage',
    '[style.--bbl-margin-above]': 'view().marginAbove',
    '[style.--bbl-margin-below]': 'view().marginBelow',
  },
  template: `
    <div class="bbl-bg" aria-hidden="true"></div>
    <div class="bbl-overlay"><ng-content /></div>
    @if (accessibilityText()) {
      <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span>
    }
  `,
})
export class AppianBillboardLayoutComponent {
  readonly backgroundMedia  = input<unknown>(D.backgroundMedia);
  readonly backgroundColor  = input<string>(D.backgroundColor);
  readonly showWhen         = input(D.showWhen);
  readonly height           = input<BillboardLayoutHeight>(D.height);
  readonly marginBelow      = input<BillboardLayoutMarginBelow>(D.marginBelow);
  readonly overlay          = input<unknown>(D.overlay);
  readonly accessibilityText = input(D.accessibilityText);
  readonly marginAbove      = input<BillboardLayoutMarginAbove>(D.marginAbove);
  readonly backgroundMediaPositionHorizontal = input<BillboardLayoutBackgroundMediaPositionHorizontal>(D.backgroundMediaPositionHorizontal);
  readonly backgroundMediaPositionVertical   = input<BillboardLayoutBackgroundMediaPositionVertical>(D.backgroundMediaPositionVertical);

  protected readonly descriptionId = `bbl-${++nextId}-description`;

  protected readonly view = computed(() => {
    check('height',      this.height(),      BILLBOARD_LAYOUT_HEIGHTS);
    check('marginBelow', this.marginBelow(), BILLBOARD_LAYOUT_MARGIN_BELOWS);
    check('marginAbove', this.marginAbove(), BILLBOARD_LAYOUT_MARGIN_BELOWS);
    check('backgroundMediaPositionHorizontal', this.backgroundMediaPositionHorizontal(), BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_HORIZONTALS);
    check('backgroundMediaPositionVertical',   this.backgroundMediaPositionVertical(),   BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_VERTICALS);
    const bg = this.backgroundColor();
    // backgroundMedia accepts a URL string (a!webImage source) or an object with a `source` key.
    const media = this.backgroundMedia();
    const src = typeof media === 'string' ? media
              : (media != null && typeof (media as Record<string, unknown>)['source'] === 'string')
                ? (media as Record<string, unknown>)['source'] as string
                : null;
    return {
      bg:          isAppianHex(bg) ? bg : null,
      bgImage:     src ? `url(${src})` : null,
      marginAbove: `var(--bbl-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--bbl-space-${kebab(this.marginBelow())})`,
    };
  });
}
