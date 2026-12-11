import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, inject, input, output } from '@angular/core';
import { APPIAN_LINK_RESOLVER, APPIAN_NAVIGATOR, normalizeAppianLink, type AppianLink, type AppianLinkClick } from '../../shared/angular/appian-links';
import { checkEnumValue as check, kebab } from '../../shared/angular/appian-shared.types';
import {
  CARD_BAR_COLORS, CARD_BAR_POSITIONS, CARD_BORDER_COLORS, CARD_BORDER_WEIGHTS, CARD_DARK_STYLES, CARD_HEIGHTS,
  CARD_LAYOUT_DEFAULTS as D, CARD_SHAPES, CARD_SPACINGS, CARD_STYLES, isAppianHex, isDarkHex,
  type CardBarColor, type CardBarPosition, type CardBorderColor, type CardBorderWeight, type CardHeight,
  type CardShape, type CardSpacing, type CardStyle, type CardStyleName,
} from './card-layout.types';
const INTERACTIVE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
let nextId = 0;

/**
 * Angular binding of the Style library `a!cardLayout` analog. One input per Appian parameter;
 * `contents` is projected content. `link` makes the whole card activatable; dynamic links emit
 * `linkClick`, URL links navigate (override with APPIAN_NAVIGATOR). Styles come from ../card-layout.css.
 */
@Component({
  selector: 'appian-card-layout',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../card-layout.css'],
  host: {
    class: 'cl-card',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-style]': 'view().style',
    '[attr.data-dark]': 'view().dark ? "" : null',
    '[attr.data-height]': 'height()',
    '[attr.data-padding]': 'padding()',
    '[attr.data-shape]': 'shape()',
    '[attr.data-show-border]': 'String(showBorder())',
    '[attr.data-show-shadow]': 'String(showShadow())',
    '[attr.data-border-weight]': 'borderWeight()',
    '[attr.data-bar]': 'decorativeBarPosition()',
    '[attr.data-border-color]': 'view().borderColor',
    '[attr.data-bar-color]': 'view().barColor',
    '[attr.data-link]': 'model()?.type ?? null',
    '[attr.role]': 'model() ? (model()!.href !== undefined ? "link" : "button") : null',
    '[attr.tabindex]': 'model() ? 0 : null',
    '[attr.title]': 'tooltip() || null',
    '[attr.aria-describedby]': 'accessibilityText() ? descriptionId : null',
    '[style.--cl-bg]': 'view().bg',
    '[style.--cl-border-color]': 'view().borderHex',
    '[style.--cl-bar-color]': 'view().barHex',
    '[style.--cl-margin-above]': 'view().marginAbove',
    '[style.--cl-margin-below]': 'view().marginBelow',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <span class="cl-bar" aria-hidden="true"></span>
    <div class="cl-contents"><ng-content /></div>
    <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span>
  `,
})
export class AppianCardLayoutComponent {
  readonly link = input<AppianLink | null>(D.link);
  readonly height = input<CardHeight>(D.height);
  readonly style = input<CardStyle>(D.style);
  readonly showBorder = input(D.showBorder);
  readonly showShadow = input(D.showShadow);
  readonly tooltip = input(D.tooltip);
  readonly showWhen = input(D.showWhen);
  readonly marginBelow = input<CardSpacing>(D.marginBelow);
  readonly accessibilityText = input(D.accessibilityText);
  readonly padding = input<CardSpacing>(D.padding);
  readonly shape = input<CardShape>(D.shape);
  readonly marginAbove = input<CardSpacing>(D.marginAbove);
  readonly decorativeBarPosition = input<CardBarPosition>(D.decorativeBarPosition);
  readonly decorativeBarColor = input<CardBarColor>(D.decorativeBarColor);
  readonly borderColor = input<CardBorderColor>(D.borderColor);
  readonly borderWeight = input<CardBorderWeight>(D.borderWeight);

  /** Fires when a card with a dynamicLink is activated. */
  readonly linkClick = output<AppianLinkClick>();

  protected readonly String = String;
  protected readonly descriptionId = `cl-${++nextId}-description`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly resolver = inject(APPIAN_LINK_RESOLVER, { optional: true });
  private readonly navigator = inject(APPIAN_NAVIGATOR, { optional: true });

  protected readonly model = computed(() => {
    const link = this.link();
    const model = link == null ? null : normalizeAppianLink(link, this.resolver);
    return model && model.showWhen ? model : null;
  });

  protected readonly view = computed(() => {
    check('height', this.height(), CARD_HEIGHTS);
    check('style', this.style(), CARD_STYLES, true);
    check('marginBelow', this.marginBelow(), CARD_SPACINGS);
    check('marginAbove', this.marginAbove(), CARD_SPACINGS);
    check('padding', this.padding(), CARD_SPACINGS);
    check('shape', this.shape(), CARD_SHAPES);
    check('decorativeBarPosition', this.decorativeBarPosition(), CARD_BAR_POSITIONS);
    check('decorativeBarColor', this.decorativeBarColor(), CARD_BAR_COLORS, true);
    check('borderColor', this.borderColor(), CARD_BORDER_COLORS, true);
    check('borderWeight', this.borderWeight(), CARD_BORDER_WEIGHTS);
    const style = this.style();
    const hex = isAppianHex(style);
    const border = this.borderColor();
    const bar = this.decorativeBarColor();
    return {
      style: hex ? 'custom' : style,
      dark: hex ? isDarkHex(style) : CARD_DARK_STYLES.includes(style as CardStyleName),
      bg: hex ? style : null,
      borderColor: isAppianHex(border) ? 'custom' : border,
      borderHex: isAppianHex(border) ? border : null,
      barColor: isAppianHex(bar) ? 'custom' : bar,
      barHex: isAppianHex(bar) ? bar : null,
      marginAbove: `var(--cl-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--cl-space-${kebab(this.marginBelow())})`,
    };
  });

  protected onClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
    if (target && target !== this.host) return;
    this.activate(event);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const model = this.model();
    if (event.target !== this.host || !model) return;
    if (event.key === 'Enter' || (event.key === ' ' && model.href === undefined)) {
      event.preventDefault();
      this.activate(event);
    }
  }

  private activate(event: Event): void {
    const model = this.model();
    if (!model) return;
    if (model.href === undefined) {
      this.linkClick.emit({ type: 'dynamicLink', value: model.value ?? null, label: model.label, event });
    } else if (this.navigator) {
      this.navigator(model.href, !!model.newTab);
    } else if (model.newTab) {
      globalThis.open(model.href, '_blank', 'noopener,noreferrer');
    } else {
      globalThis.location.assign(model.href);
    }
  }
}
