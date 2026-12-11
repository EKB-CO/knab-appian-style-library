import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { checkEnumValue as check, kebab } from '../../shared/angular/appian-shared.types';
import {
  COLUMNS_ALIGN_VERTICAL, COLUMNS_LAYOUT_DEFAULTS as D, COLUMNS_MARGINS, COLUMNS_SPACINGS, COLUMNS_STACK_WHEN,
  COLUMN_LAYOUT_DEFAULTS as C, COLUMN_WIDTHS,
  type ColumnWidth, type ColumnsAlignVertical, type ColumnsMargin, type ColumnsSpacing, type ColumnsStackWhen,
} from './columns-layout.types';

/** a!columnLayout: place inside appian-columns-layout. `contents` is projected content. */
@Component({
  selector: 'appian-column-layout',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'col-column',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-width]': 'checkedWidth()',
  },
  template: `<div class="col-inner"><ng-content /></div>`,
})
export class AppianColumnLayoutComponent {
  readonly width = input<ColumnWidth>(C.width);
  readonly showWhen = input(C.showWhen);
  protected readonly checkedWidth = computed(() => {
    check('width', this.width(), COLUMN_WIDTHS);
    return this.width();
  });
}

/**
 * Angular binding of the Style library `a!columnsLayout` analog. One input per Appian parameter;
 * `columns` are projected appian-column-layout children. Styles come from ../columns-layout.css.
 */
@Component({
  selector: 'appian-columns-layout',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../columns-layout.css',
  host: {
    class: 'col-layout',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-align-vertical]': 'view().alignVertical',
    '[attr.data-spacing]': 'view().spacing',
    '[attr.data-show-dividers]': 'String(showDividers())',
    '[attr.data-stack-phone]': 'stack("PHONE")',
    '[attr.data-stack-tablet-portrait]': 'stack("TABLET_PORTRAIT")',
    '[attr.data-stack-tablet-landscape]': 'stack("TABLET_LANDSCAPE")',
    '[attr.data-stack-desktop-narrow]': 'stack("DESKTOP_NARROW")',
    '[attr.data-stack-desktop]': 'stack("DESKTOP")',
    '[attr.data-stack-desktop-wide]': 'stack("DESKTOP_WIDE")',
    '[style.--col-margin-above]': 'view().marginAbove',
    '[style.--col-margin-below]': 'view().marginBelow',
  },
  template: `<ng-content />`,
})
export class AppianColumnsLayoutComponent {
  readonly alignVertical = input<ColumnsAlignVertical>(D.alignVertical);
  readonly showWhen = input(D.showWhen);
  readonly marginBelow = input<ColumnsMargin>(D.marginBelow);
  readonly stackWhen = input<ColumnsStackWhen | readonly ColumnsStackWhen[]>(D.stackWhen);
  readonly showDividers = input(D.showDividers);
  readonly spacing = input<ColumnsSpacing>(D.spacing);
  readonly marginAbove = input<ColumnsMargin>(D.marginAbove);

  protected readonly String = String;

  protected readonly view = computed(() => {
    check('alignVertical', this.alignVertical(), COLUMNS_ALIGN_VERTICAL);
    check('marginBelow', this.marginBelow(), COLUMNS_MARGINS);
    check('marginAbove', this.marginAbove(), COLUMNS_MARGINS);
    check('spacing', this.spacing(), COLUMNS_SPACINGS);
    const value = this.stackWhen();
    const stackWhen: readonly string[] = typeof value === 'string' ? [value] : value;
    for (const width of stackWhen) check('stackWhen', width, COLUMNS_STACK_WHEN);
    if (stackWhen.includes('NEVER') && stackWhen.length > 1) throw new TypeError('stackWhen NEVER cannot be combined with other values');
    return {
      alignVertical: this.alignVertical(),
      spacing: this.spacing(),
      stackWhen,
      marginAbove: `var(--col-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--col-space-${kebab(this.marginBelow())})`,
    };
  });

  protected stack(width: ColumnsStackWhen): '' | null {
    return this.view().stackWhen.includes(width) ? '' : null;
  }
}
