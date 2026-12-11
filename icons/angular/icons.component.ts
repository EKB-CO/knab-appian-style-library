import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  INDICATOR_ICONS, NEWS_EVENT_COLORS, NEWS_EVENT_ICONS,
  type IndicatorIconKey, type NewsEventColor, type NewsEventIconKey,
} from './icons.data';
import {
  ICON_OPEN_LINK_IN, RICH_TEXT_ICON_COLORS, RICH_TEXT_ICON_DEFAULTS as D, RICH_TEXT_ICON_LINK_STYLES,
  RICH_TEXT_ICON_SIZES, isIconHexColor, resolveStandardIcon, safeIconHref,
  type AppianIconLink, type RichTextIconColor, type RichTextIconLinkStyle, type RichTextIconSize,
} from './icons.types';

function check(name: string, value: string, values: readonly string[]): void {
  if (!values.includes(value)) throw new TypeError(`Invalid ${name}: ${value}`);
}

function a11y(altText: string): { role: string | null; label: string | null; hidden: string | null } {
  return altText ? { role: 'img', label: altText, hidden: null } : { role: null, label: null, hidden: 'true' };
}

/**
 * Inline SVG of an Appian standard icon, drawn like Appian's IconWidget (1em square, currentColor).
 * Usage: `<svg appianIcon="user"></svg>`. Styles come from ../icons.css (.ai-svg).
 */
@Component({
  selector: 'svg[appianIcon]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../icons.css',
  host: { class: 'ai-svg', '[attr.viewBox]': 'svg().viewBox', '[attr.data-icon]': 'appianIcon()', 'aria-hidden': 'true', focusable: 'false' },
  template: `<svg:path [attr.d]="svg().d" [attr.transform]="svg().transform" />`,
})
export class AppianStandardIconComponent {
  readonly appianIcon = input.required<string>();
  protected readonly svg = computed(() => {
    const svg = resolveStandardIcon(this.appianIcon());
    if (!svg) throw new TypeError(`Invalid icon: ${this.appianIcon()}`);
    return svg;
  });
}

/**
 * Angular binding of the Style library `a!richTextIcon` analog. One input per Appian parameter.
 * `link` maps a!safeLink (URL string or { uri, openLinkIn }); for a!dynamicLink / a!submitLink set
 * `[dynamicLink]="true"` and handle `(linkClick)`. Styles come from ../icons.css.
 */
@Component({
  selector: 'appian-rich-text-icon',
  standalone: true,
  imports: [NgTemplateOutlet, AppianStandardIconComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../icons.css',
  host: { class: 'ai-rich-text-icon', '[attr.hidden]': 'glyph() ? null : ""' },
  template: `
    @if (glyph()) {
      @if (dynamicLink()) {
        <button type="button" class="ai-icon-link" [attr.data-link-style]="linkStyle()" [attr.aria-label]="linkLabel()"
                (click)="linkClick.emit($event)"><ng-container *ngTemplateOutlet="iconTemplate" /></button>
      } @else if (target(); as t) {
        <a class="ai-icon-link" [attr.data-link-style]="linkStyle()" [attr.aria-label]="linkLabel()" [attr.href]="t.href"
           [attr.target]="t.newTab ? '_blank' : null" [attr.rel]="t.newTab ? 'noopener noreferrer' : null"><ng-container *ngTemplateOutlet="iconTemplate" /></a>
      } @else {
        <ng-container *ngTemplateOutlet="iconTemplate" />
      }
    }
    <ng-template #iconTemplate>
      <span class="ai-icon" [attr.data-size]="size()" [attr.data-color]="colorKeyword()" [style.--ai-icon-color]="hexColor()"
            [attr.title]="caption() || null" [attr.role]="iconA11y().role" [attr.aria-label]="iconA11y().label"
            [attr.aria-hidden]="iconA11y().hidden"><svg [appianIcon]="glyph()!"></svg></span>
    </ng-template>
  `,
})
export class AppianRichTextIconComponent {
  readonly icon = input<string | null>(D.icon);
  readonly altText = input<string>(D.altText);
  readonly caption = input<string>(D.caption);
  readonly size = input<RichTextIconSize>(D.size);
  readonly color = input<RichTextIconColor>(D.color);
  readonly link = input<AppianIconLink | null>(null);
  readonly dynamicLink = input<boolean>(false);
  readonly linkStyle = input<RichTextIconLinkStyle>(D.linkStyle);
  readonly showWhen = input<boolean>(D.showWhen);
  readonly linkClick = output<MouseEvent>();

  /** Validated icon key, or null when nothing should render. Throws on invalid values like SAIL does. */
  protected readonly glyph = computed(() => {
    const icon = this.icon();
    check('size', this.size(), RICH_TEXT_ICON_SIZES);
    check('linkStyle', this.linkStyle(), RICH_TEXT_ICON_LINK_STYLES);
    if (!isIconHexColor(this.color())) check('color', this.color(), RICH_TEXT_ICON_COLORS);
    if (!this.showWhen() || !icon) return null;
    if (!resolveStandardIcon(icon)) throw new TypeError(`Invalid icon: ${icon}`);
    return icon;
  });

  protected readonly target = computed(() => {
    const link = this.link();
    if (this.dynamicLink() || link == null || link === '') return null;
    if (typeof link === 'string') return { href: safeIconHref(link), newTab: false };
    if (link.openLinkIn != null) check('openLinkIn', link.openLinkIn, ICON_OPEN_LINK_IN);
    return { href: safeIconHref(link.uri), newTab: link.openLinkIn === 'NEW_TAB' };
  });

  protected readonly linked = computed(() => this.dynamicLink() || this.target() !== null);
  protected readonly colorKeyword = computed(() => (isIconHexColor(this.color()) || this.color() === 'STANDARD' ? null : this.color()));
  protected readonly hexColor = computed(() => (isIconHexColor(this.color()) ? this.color() : null));
  protected readonly iconA11y = computed(() => (this.linked() ? a11y('') : a11y(this.altText())));
  protected readonly linkLabel = computed(() => this.altText() || this.caption() || (this.icon() ?? '').replace(/[-_]+/g, ' '));
}

/** a!iconIndicator analog (16px status glyph). An empty altText makes it decorative. */
@Component({
  selector: 'appian-indicator-icon',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../icons.css',
  host: {
    class: 'ai-indicator',
    '[class.ai-harvey]': 'def().harvey !== undefined',
    '[class.ai-rating]': 'def().rating !== undefined',
    '[attr.data-icon]': 'def().key',
    '[attr.data-tone]': 'def().tone ?? null',
    '[attr.data-level]': 'def().rating ?? null',
    '[style.--ai-harvey-fill]': 'def().harvey === undefined ? null : def().harvey + "%"',
    '[attr.role]': 'labels().role',
    '[attr.aria-label]': 'labels().label',
    '[attr.aria-hidden]': 'labels().hidden',
  },
  template: `
    @if (def().glyph; as glyph) { <i [class]="glyph" aria-hidden="true"></i> }
    @if (def().rating; as rating) {
      @for (bar of bars; track bar) { <span [class.ai-on]="bar <= rating"></span> }
    }
  `,
})
export class AppianIndicatorIconComponent {
  readonly icon = input.required<IndicatorIconKey>();
  readonly altText = input<string>('');
  protected readonly bars = [1, 2, 3, 4, 5];
  protected readonly def = computed(() => {
    const def = INDICATOR_ICONS.find((item) => item.key === this.icon());
    if (!def) throw new TypeError(`Invalid icon: ${this.icon()}`);
    return def;
  });
  protected readonly labels = computed(() => a11y(this.altText()));
}

/** a!iconNewsEvent analog: white glyph on a colored tile. An empty altText makes it decorative. */
@Component({
  selector: 'appian-news-event-icon',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../icons.css',
  host: {
    class: 'ai-news',
    '[attr.data-icon]': 'def().key',
    '[attr.data-color]': 'checkedColor()',
    '[attr.role]': 'labels().role',
    '[attr.aria-label]': 'labels().label',
    '[attr.aria-hidden]': 'labels().hidden',
  },
  template: `<i [class]="def().glyph" aria-hidden="true"></i>`,
})
export class AppianNewsEventIconComponent {
  readonly icon = input.required<NewsEventIconKey>();
  readonly color = input<NewsEventColor>('BLUE');
  readonly altText = input<string>('');
  protected readonly def = computed(() => {
    const def = NEWS_EVENT_ICONS.find((item) => item.key === this.icon());
    if (!def) throw new TypeError(`Invalid icon: ${this.icon()}`);
    return def;
  });
  protected readonly checkedColor = computed(() => {
    check('color', this.color(), NEWS_EVENT_COLORS);
    return this.color();
  });
  protected readonly labels = computed(() => a11y(this.altText()));
}
