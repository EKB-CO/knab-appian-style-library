import {
  ChangeDetectionStrategy, Component, DestroyRef, Injectable, ViewEncapsulation,
  computed, inject, input, output, signal, untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { AppianStandardIconComponent } from '../../../icons/angular/icons.component';
import {
  SECTION_AUTO_HEADING_TAGS, SECTION_DIVIDERS, SECTION_DIVIDER_COLORS, SECTION_DIVIDER_WEIGHTS,
  SECTION_FONT_WEIGHTS, SECTION_HEADING_TAGS, SECTION_LABEL_COLORS, SECTION_LABEL_SIZES,
  SECTION_LAYOUT_DEFAULTS as D, SECTION_MARGINS, isSectionHexColor, sectionMessages,
  type SectionDivider, type SectionDividerColor, type SectionDividerWeight, type SectionFontWeight,
  type SectionHeadingTag, type SectionLabelColor, type SectionLabelSize, type SectionMargin,
  type SectionValidations,
} from './section-layout.types';

/**
 * Activates Appian `validationGroup`s. Provided in root; add it to a form component's
 * `providers` to scope activation to that form (the equivalent of a submit button's
 * `validationGroup`).
 */
@Injectable({ providedIn: 'root' })
export class AppianValidationGroups {
  private readonly active = signal<ReadonlySet<string>>(new Set());

  activate(group: string): void {
    if (group && !this.active().has(group)) this.active.update((set) => new Set(set).add(group));
  }

  reset(group?: string): void {
    this.active.update((set) => {
      if (group === undefined) return new Set();
      const next = new Set(set);
      next.delete(group);
      return next;
    });
  }

  isActive(group: string): boolean {
    return this.active().has(group);
  }
}

const kebab = (value: string) => value.toLowerCase().replaceAll('_', '-');
const FONT_WEIGHTS: Record<SectionFontWeight, number> = { LIGHT: 300, REGULAR: 400, SEMI_BOLD: 600, BOLD: 700 };
let nextId = 0;

function check<T extends string>(name: string, value: string, values: readonly T[], hex?: 'hex' | 'hex-alpha'): void {
  if (!(values as readonly string[]).includes(value) && !(hex && isSectionHexColor(value, hex === 'hex-alpha'))) {
    throw new TypeError(`Invalid ${name}: ${value}`);
  }
}

/**
 * Angular binding of the Style library `a!sectionLayout` analog. One input per Appian
 * parameter; `contents` is projected content. Styles come from ../section-layout.css.
 */
@Component({
  selector: 'appian-section-layout',
  standalone: true,
  imports: [NgTemplateOutlet, AppianStandardIconComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../section-layout.css'],
  host: {
    class: 'sl-section',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.role]': 'showWhen() && label() ? "region" : null',
    '[attr.aria-labelledby]': 'showWhen() && label() ? headingId : null',
    '[attr.aria-describedby]': 'showWhen() && accessibilityText() ? descriptionId : null',
    '[attr.data-label-size]': 'labelSize()',
    '[attr.data-divider]': 'divider()',
    '[style.--sl-margin-above]': 'styles().marginAbove',
    '[style.--sl-margin-below]': 'styles().marginBelow',
    '[style.--sl-label-size]': 'styles().labelSize',
    '[style.--sl-label-weight]': 'styles().labelWeight',
    '[style.--sl-label-color]': 'styles().labelColor',
    '[style.--sl-divider-color]': 'styles().dividerColor',
    '[style.--sl-divider-weight]': 'styles().dividerWeight',
  },
  template: `
    @if (showWhen()) {
      <ul class="sl-errors" aria-live="polite" [hidden]="!validationMessages().length">
        @for (message of validationMessages(); track $index) { <li>{{ message }}</li> }
      </ul>
      <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span>
      @if (divider() === 'ABOVE') { <hr class="sl-divider" aria-hidden="true" /> }
      @if (label()) {
        @switch (headingTag()) {
          @case ('H1') { <h1 class="sl-heading" [id]="headingId"><ng-container *ngTemplateOutlet="heading" /></h1> }
          @case ('H2') { <h2 class="sl-heading" [id]="headingId"><ng-container *ngTemplateOutlet="heading" /></h2> }
          @case ('H3') { <h3 class="sl-heading" [id]="headingId"><ng-container *ngTemplateOutlet="heading" /></h3> }
          @case ('H4') { <h4 class="sl-heading" [id]="headingId"><ng-container *ngTemplateOutlet="heading" /></h4> }
          @case ('H5') { <h5 class="sl-heading" [id]="headingId"><ng-container *ngTemplateOutlet="heading" /></h5> }
          @case ('H6') { <h6 class="sl-heading" [id]="headingId"><ng-container *ngTemplateOutlet="heading" /></h6> }
        }
      }
    }
    <div class="sl-body" [id]="bodyId" [hidden]="!showWhen() || collapsed()"><ng-content /></div>
    @if (showWhen() && divider() === 'BELOW') { <hr class="sl-divider" aria-hidden="true" /> }

    <ng-template #heading>
      @if (canCollapse()) {
        <button type="button" class="sl-toggle" [attr.aria-expanded]="!collapsed()" [attr.aria-controls]="bodyId" (click)="toggle()">
          <span class="sl-chevron" aria-hidden="true"></span>
          <ng-container *ngTemplateOutlet="labelContent" />
        </button>
      } @else {
        <span class="sl-heading-content"><ng-container *ngTemplateOutlet="labelContent" /></span>
      }
    </ng-template>
    <ng-template #labelContent>
      @if (labelIcon()) {
        <span class="sl-label-icon" [attr.role]="iconAltText() ? 'img' : null"
              [attr.aria-label]="iconAltText() || null" [attr.aria-hidden]="iconAltText() ? null : 'true'">
          <ng-content select="[slLabelIcon]"><svg [appianIcon]="labelIcon()"></svg></ng-content>
        </span>
      }
      <span class="sl-label">{{ label() }}</span>
    </ng-template>
  `,
})
export class AppianSectionLayoutComponent {
  readonly label = input(D.label);
  readonly validations = input<SectionValidations>(D.validations);
  readonly validationGroup = input(D.validationGroup);
  readonly isCollapsible = input(D.isCollapsible);
  readonly isInitiallyCollapsed = input(D.isInitiallyCollapsed);
  readonly showWhen = input(D.showWhen);
  readonly divider = input<SectionDivider>(D.divider);
  readonly marginBelow = input<SectionMargin>(D.marginBelow);
  readonly accessibilityText = input(D.accessibilityText);
  readonly labelIcon = input(D.labelIcon);
  readonly iconAltText = input(D.iconAltText);
  readonly labelSize = input<SectionLabelSize>(D.labelSize);
  readonly labelHeadingTag = input<SectionHeadingTag | null>(D.labelHeadingTag);
  readonly labelColor = input<SectionLabelColor>(D.labelColor);
  readonly dividerColor = input<SectionDividerColor>(D.dividerColor);
  readonly dividerWeight = input<SectionDividerWeight>(D.dividerWeight);
  readonly marginAbove = input<SectionMargin>(D.marginAbove);
  readonly labelFontWeight = input<SectionFontWeight | null>(D.labelFontWeight);

  /** Library hook (not an Appian parameter): fires after the user toggles the section. */
  readonly toggled = output<{ collapsed: boolean }>();

  private readonly id = ++nextId;
  protected readonly headingId = `sl-${this.id}-heading`;
  protected readonly bodyId = `sl-${this.id}-body`;
  protected readonly descriptionId = `sl-${this.id}-description`;

  private readonly groups = inject(AppianValidationGroups);
  private readonly parent = inject(AppianSectionLayoutComponent, { optional: true, skipSelf: true });
  private readonly children = signal<readonly AppianSectionLayoutComponent[]>([]);

  protected readonly styles = computed(() => {
    check('divider', this.divider(), SECTION_DIVIDERS);
    check('marginAbove', this.marginAbove(), SECTION_MARGINS);
    check('marginBelow', this.marginBelow(), SECTION_MARGINS);
    check('labelSize', this.labelSize(), SECTION_LABEL_SIZES);
    check('labelColor', this.labelColor(), SECTION_LABEL_COLORS, 'hex');
    check('dividerColor', this.dividerColor(), SECTION_DIVIDER_COLORS, 'hex-alpha');
    check('dividerWeight', this.dividerWeight(), SECTION_DIVIDER_WEIGHTS);
    const tag = this.labelHeadingTag();
    if (tag !== null) check('labelHeadingTag', tag, SECTION_HEADING_TAGS);
    const fontWeight = this.labelFontWeight();
    if (fontWeight !== null) check('labelFontWeight', fontWeight, SECTION_FONT_WEIGHTS);
    if (/\s/.test(this.validationGroup())) throw new TypeError('validationGroup cannot contain spaces');
    if (this.labelIcon() && !/^[a-zA-Z0-9_-]+$/.test(this.labelIcon())) throw new TypeError('labelIcon must be an icon identifier');

    const size = this.labelSize();
    const labelColor = this.labelColor();
    const dividerColor = this.dividerColor();
    return {
      marginAbove: `var(--sl-space-${kebab(this.marginAbove())})`,
      marginBelow: `var(--sl-space-${kebab(this.marginBelow())})`,
      labelSize: `var(--sl-size-${kebab(size)})`,
      labelWeight: String(FONT_WEIGHTS[fontWeight ?? (size === 'MEDIUM' || size === 'EXTRA_SMALL' ? 'BOLD' : 'SEMI_BOLD')]),
      labelColor: labelColor.startsWith('#') ? labelColor : `var(--sl-${kebab(labelColor)})`,
      dividerColor: dividerColor.startsWith('#') ? dividerColor
        : `var(--sl-${dividerColor === 'SECONDARY' ? 'divider-secondary' : kebab(dividerColor)})`,
      dividerWeight: `var(--sl-line-${kebab(this.dividerWeight())})`,
    };
  });

  protected readonly headingTag = computed(() => this.labelHeadingTag() ?? SECTION_AUTO_HEADING_TAGS[this.labelSize()]);

  /** This section's own active messages (respects `showWhen` and `validationGroup`). */
  readonly ownErrors = computed(() => {
    const group = this.validationGroup();
    return this.showWhen() && (!group || this.groups.isActive(group)) ? sectionMessages(this.validations()) : [];
  });

  /** Own messages followed by nested sections' messages, in document order. */
  readonly validationMessages = computed((): string[] =>
    this.showWhen() ? [...this.ownErrors(), ...this.children().flatMap((child) => child.validationMessages())] : [],
  );

  protected readonly canCollapse = computed(() => this.isCollapsible() && !!this.label() && !this.validationMessages().length);

  // Plain field + tick signal: validations force expansion, and the section stays expanded
  // after they clear (same as the vanilla renderer). isInitiallyCollapsed is read once.
  private userCollapsed: boolean | null = null;
  private readonly toggles = signal(0);
  readonly collapsed = computed(() => {
    this.toggles();
    if (!this.canCollapse()) {
      this.userCollapsed = false;
      return false;
    }
    this.userCollapsed ??= untracked(() => this.isInitiallyCollapsed());
    return this.userCollapsed;
  });

  constructor() {
    const parent = this.parent;
    if (parent) {
      untracked(() => parent.children.update((list) => [...list, this]));
      inject(DestroyRef).onDestroy(() => parent.children.update((list) => list.filter((child) => child !== this)));
    }
  }

  protected toggle(): void {
    if (!this.canCollapse()) return;
    this.userCollapsed = !this.collapsed();
    this.toggles.update((n) => n + 1);
    this.toggled.emit({ collapsed: this.userCollapsed });
  }
}
