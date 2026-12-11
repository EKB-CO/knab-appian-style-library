import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { checkEnumValue as check, kebab } from '../../shared/angular/appian-shared.types';
import {
  SBS_ALIGN_VERTICAL, SBS_ITEM_WIDTHS, SBS_MARGINS, SBS_SPACINGS, SBS_STACK_WHEN,
  SIDE_BY_SIDE_ITEM_DEFAULTS as I, SIDE_BY_SIDE_LAYOUT_DEFAULTS as D,
  type SbsAlignVertical, type SbsItemWidth, type SbsMargin, type SbsSpacing, type SbsStackWhen,
} from './side-by-side-layout.types';

/** a!sideBySideItem: place inside appian-side-by-side-layout. `item` is projected content. */
@Component({
  selector: 'appian-side-by-side-item',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'sbs-item',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-width]': 'checkedWidth()',
  },
  template: `<ng-content />`,
})
export class AppianSideBySideItemComponent {
  readonly width = input<SbsItemWidth>(I.width);
  readonly showWhen = input(I.showWhen);
  protected readonly checkedWidth = computed(() => {
    check('width', this.width(), SBS_ITEM_WIDTHS);
    return this.width();
  });
}

/**
 * Angular binding of the Style library `a!sideBySideLayout` analog. One input per Appian parameter;
 * `items` are projected appian-side-by-side-item children. Styles come from ../side-by-side-layout.css.
 */
@Component({
  selector: 'appian-side-by-side-layout',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../side-by-side-layout.css',
  host: {
    class: 'sbs-layout',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-align-vertical]': 'view().alignVertical',
    '[attr.data-spacing]': 'view().spacing',
    '[attr.data-stack-phone]': 'stack("PHONE")',
    '[attr.data-stack-tablet-portrait]': 'stack("TABLET_PORTRAIT")',
    '[attr.data-stack-tablet-landscape]': 'stack("TABLET_LANDSCAPE")',
    '[attr.data-stack-desktop-narrow]': 'stack("DESKTOP_NARROW")',
    '[attr.data-stack-desktop]': 'stack("DESKTOP")',
    '[attr.data-stack-desktop-wide]': 'stack("DESKTOP_WIDE")',
    '[style.--sbs-margin-above]': 'view().marginAbove',
    '[style.--sbs-margin-below]': 'view().marginBelow',
  },
  template: `<ng-content />`,
})
export class AppianSideBySideLayoutComponent {
  readonly alignVertical = input<SbsAlignVertical>(D.alignVertical);
  readonly showWhen = input(D.showWhen);
  readonly spacing = input<SbsSpacing>(D.spacing);
  readonly marginAbove = input<SbsMargin>(D.marginAbove);
  readonly marginBelow = input<SbsMargin>(D.marginBelow);
  readonly stackWhen = input<SbsStackWhen | readonly SbsStackWhen[]>(D.stackWhen);

  protected readonly view = computed(() => {
    check('alignVertical', this.alignVertical(), SBS_ALIGN_VERTICAL);
    check('spacing', this.spacing(), SBS_SPACINGS);
    check('marginAbove', this.marginAbove(), SBS_MARGINS);
    check('marginBelow', this.marginBelow(), SBS_MARGINS);
    const value = this.stackWhen();
    const stackWhen: readonly string[] = typeof value === 'string' ? [value] : value;
    for (const width of stackWhen) check('stackWhen', width, SBS_STACK_WHEN);
    if (stackWhen.includes('NEVER') && stackWhen.length > 1) throw new TypeError('stackWhen NEVER cannot be combined with other values');
    return {
      alignVertical: this.alignVertical(),
      spacing: this.spacing(),
      stackWhen,
      marginAbove: `var(--sbs-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--sbs-space-${kebab(this.marginBelow())})`,
    };
  });

  protected stack(width: SbsStackWhen): '' | null {
    return this.view().stackWhen.includes(width) ? '' : null;
  }
}
