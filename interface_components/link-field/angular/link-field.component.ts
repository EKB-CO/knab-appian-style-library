import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input, output } from '@angular/core';
import { APPIAN_LINK_RESOLVER, normalizeAppianLink, type AppianLink, type AppianLinkClick } from '../../shared/angular/appian-links';
import { AppianFieldHelpComponent, AppianLinkComponent } from '../../shared/angular/appian-shared.components';
import { checkEnumValue as check } from '../../shared/angular/appian-shared.types';
import {
  LINK_FIELD_ALIGNS, LINK_FIELD_DEFAULTS as D, LINK_FIELD_LABEL_POSITIONS,
  type LinkFieldAlign, type LinkFieldLabelPosition,
} from './link-field.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!linkField` analog. One input per Appian parameter.
 * Dynamic links emit `linkClick`; provide APPIAN_LINK_RESOLVER for recordLink and similar types.
 */
@Component({
  selector: 'appian-link-field',
  standalone: true,
  imports: [AppianFieldHelpComponent, AppianLinkComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../link-field.css'],
  host: {
    class: 'af-field lf-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-align]': 'checked().align',
    '[attr.data-label-position]': 'checked().labelPosition',
    '[attr.role]': 'showWhen() && (label() || describedBy()) ? "group" : null',
    '[attr.aria-labelledby]': 'showWhen() && label() ? labelId : null',
    '[attr.aria-describedby]': 'showWhen() ? describedBy() : null',
  },
  template: `
    @if (showWhen()) {
      @if (label() || showHelp()) {
        <div class="af-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">
          @if (label()) { <span class="af-label-text" [id]="labelId">{{ label() }}</span> }
          @if (showHelp()) { <appian-field-help [content]="helpTooltip()" [helpId]="helpId" /> }
        </div>
      }
      <div class="af-body">
        <p class="lf-links">
          @for (link of models(); track $index) { <appian-link [model]="link" (linkClick)="linkClick.emit($event)" /> }
        </p>
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianLinkFieldComponent {
  readonly label = input(D.label);
  readonly instructions = input(D.instructions);
  readonly links = input<AppianLink | readonly AppianLink[] | null>(D.links);
  readonly labelPosition = input<LinkFieldLabelPosition>(D.labelPosition);
  readonly align = input<LinkFieldAlign>(D.align);
  readonly helpTooltip = input(D.helpTooltip);
  readonly showWhen = input(D.showWhen);
  readonly accessibilityText = input(D.accessibilityText);

  /** Fires when a dynamicLink is activated (the vanilla 'appian:link' event). */
  readonly linkClick = output<AppianLinkClick>();

  private readonly resolver = inject(APPIAN_LINK_RESOLVER, { optional: true });
  private readonly id = `lf-${++nextId}`;
  protected readonly labelId = `${this.id}-label`;
  protected readonly helpId = `${this.id}-help`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly descriptionId = `${this.id}-description`;

  protected readonly checked = computed(() => {
    check('labelPosition', this.labelPosition(), LINK_FIELD_LABEL_POSITIONS);
    check('align', this.align(), LINK_FIELD_ALIGNS);
    return { labelPosition: this.labelPosition(), align: this.align() };
  });

  protected readonly models = computed(() => {
    const links = this.links();
    const list: readonly AppianLink[] = links == null ? [] : Array.isArray(links) ? links : [links as AppianLink];
    return list.map((link) => normalizeAppianLink(link, this.resolver)).filter((model) => model.showWhen);
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');
  protected readonly describedBy = computed(() =>
    [this.instructions() ? this.instructionsId : null, this.accessibilityText() ? this.descriptionId : null].filter(Boolean).join(' ') || null,
  );
}
