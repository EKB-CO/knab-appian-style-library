import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output } from '@angular/core';
import { AppianStandardIconComponent } from '../../../icons/angular/icons.component';
import { checkEnumValue as check, isAppianHex, isDarkHex, kebab } from '../../shared/angular/appian-shared.types';
import {
  BUTTON_ARRAY_LAYOUT_DEFAULTS as D, BUTTON_COLORS, BUTTON_ICON_POSITIONS, BUTTON_LAYOUT_ALIGNS, BUTTON_LAYOUT_MARGINS,
  BUTTON_SIZES, BUTTON_STYLES, BUTTON_WIDGET_DEFAULTS as B, BUTTON_WIDTHS,
  type ButtonColor, type ButtonIconPosition, type ButtonLayoutAlign, type ButtonLayoutMargin, type ButtonSize,
  type ButtonStyle, type ButtonWidth,
} from './button-array-layout.types';

/**
 * Angular binding of the Style library `a!buttonWidget` analog. One input per supported Appian
 * parameter; `clicked` fires with `value` after `saveInto(value)` is called.
 */
@Component({
  selector: 'appian-button-widget',
  standalone: true,
  imports: [AppianStandardIconComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../button-array-layout.css'],
  host: {
    class: 'bw-wrapper',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-width]': 'view().width',
  },
  template: `
    @let v = view();
    <button type="button" class="bw-btn" [attr.data-style]="v.style" [attr.data-size]="v.size" [attr.data-color]="v.colorKey"
            [attr.data-light]="v.light ? '' : null" [style.--bw-color]="v.hex" [attr.data-icon-only]="v.iconOnly ? '' : null"
            [disabled]="disabled()" [attr.title]="tooltip() || null" [attr.aria-label]="v.ariaLabel" (click)="click()">
      <span class="bw-label">
        @if (icon() && iconPosition() === 'START') { <span class="bw-icon"><svg [appianIcon]="icon()"></svg></span> }
        @if (label()) { <span class="bw-text">{{ label() }}</span> }
        @if (icon() && iconPosition() === 'END') { <span class="bw-icon"><svg [appianIcon]="icon()"></svg></span> }
      </span>
      @if (accessibilityText() && !v.iconOnly) { <span class="af-sr-only"> {{ accessibilityText() }}</span> }
    </button>
  `,
})
export class AppianButtonWidgetComponent {
  readonly label = input(B.label);
  readonly style = input<ButtonStyle>(B.style);
  readonly color = input<ButtonColor>(B.color);
  readonly size = input<ButtonSize>(B.size);
  readonly width = input<ButtonWidth>(B.width);
  readonly icon = input(B.icon);
  readonly iconPosition = input<ButtonIconPosition>(B.iconPosition);
  readonly disabled = input(B.disabled);
  readonly tooltip = input(B.tooltip);
  readonly accessibilityText = input(B.accessibilityText);
  readonly showWhen = input(B.showWhen);
  readonly value = input<unknown>(B.value);
  readonly saveInto = input<((value: unknown) => void) | null>(B.saveInto);

  /** Fires with `value` when the button is clicked (the vanilla 'bw:click' event). */
  readonly clicked = output<unknown>();

  protected readonly view = computed(() => {
    check('style', this.style(), BUTTON_STYLES);
    check('color', this.color(), BUTTON_COLORS, true);
    check('size', this.size(), BUTTON_SIZES);
    check('width', this.width(), BUTTON_WIDTHS);
    check('iconPosition', this.iconPosition(), BUTTON_ICON_POSITIONS);
    const hex = isAppianHex(this.color()) ? this.color() : null;
    const iconOnly = !this.label() && !!this.icon();
    return {
      style: this.style(),
      size: this.size(),
      width: this.width(),
      colorKey: hex ? 'HEX' : this.color(),
      hex,
      light: !!hex && !isDarkHex(hex),
      iconOnly,
      ariaLabel: iconOnly ? this.accessibilityText() || this.tooltip() || this.icon() : null,
    };
  });

  protected click(): void {
    if (this.disabled()) return;
    this.saveInto()?.(this.value());
    this.clicked.emit(this.value());
  }
}

/**
 * Angular binding of the Style library `a!buttonArrayLayout` analog. One input per Appian parameter;
 * `buttons` are projected appian-button-widget children. Styles come from ../button-array-layout.css.
 */
@Component({
  selector: 'appian-button-array-layout',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../button-array-layout.css',
  host: {
    class: 'bal-layout',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-align]': 'view().align',
    '[attr.role]': 'accessibilityText() ? "group" : null',
    '[attr.aria-label]': 'accessibilityText() || null',
    '[style.--bal-margin-above]': 'view().marginAbove',
    '[style.--bal-margin-below]': 'view().marginBelow',
  },
  template: `@if (showWhen()) { <ng-content /> }`,
})
export class AppianButtonArrayLayoutComponent {
  readonly showWhen = input(D.showWhen);
  readonly align = input<ButtonLayoutAlign>(D.align);
  readonly marginBelow = input<ButtonLayoutMargin>(D.marginBelow);
  readonly accessibilityText = input(D.accessibilityText);
  readonly marginAbove = input<ButtonLayoutMargin>(D.marginAbove);

  protected readonly view = computed(() => {
    check('align', this.align(), BUTTON_LAYOUT_ALIGNS);
    check('marginBelow', this.marginBelow(), BUTTON_LAYOUT_MARGINS);
    check('marginAbove', this.marginAbove(), BUTTON_LAYOUT_MARGINS);
    return {
      align: this.align(),
      marginAbove: `var(--bal-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--bal-space-${kebab(this.marginBelow())})`,
    };
  });
}
