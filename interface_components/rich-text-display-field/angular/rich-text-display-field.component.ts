import {
  ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, inject, input, output, signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { AppianIndicatorIconComponent, AppianRichTextIconComponent, AppianStandardIconComponent } from '../../../icons/angular/icons.component';
import type { IndicatorIconKey } from '../../../icons/angular/icons.data';
import type { AppianIconLink } from '../../../icons/angular/icons.types';
import { checkEnumValue as check, kebab } from '../../shared/angular/appian-shared.types';
import {
  RICH_TEXT_ALIGNS, RICH_TEXT_DISPLAY_FIELD_DEFAULTS as D, RICH_TEXT_HELP_TOOLTIP_MAX_LENGTH, RICH_TEXT_IMAGE_PROTOCOLS,
  RICH_TEXT_LABEL_POSITIONS, RICH_TEXT_MARGINS, buildRichTextBlocks, checkedRichTextUrl,
  type RichTextAlign, type RichTextLabelPosition, type RichTextMargin, type RichTextValue,
  type RtIconModel, type RtImageModel, type RtLinkModel,
} from './rich-text-display-field.types';

/** Emitted for a!dynamicLink links: `key` is the `{ dynamic: key }` value (null for function links). */
export interface RichTextLinkClick {
  readonly key: string | null;
  readonly event: MouseEvent;
}

/** Returns a URL for a!documentImage (non-indicator) and a!userImage. */
export type RichTextImageResolver = (image: Extract<RtImageModel, { kind: 'document' | 'user' }>) => string;

let nextId = 0;

/**
 * Angular binding of the Style library `a!richTextDisplayField` analog. One input per Appian
 * parameter; `value` takes the same plain objects as the vanilla renderer (see the builders in
 * rich-text-display-field.types.ts). Styles come from ../rich-text-display-field.css; icons also
 * need ../../../icons/icons.css, and indicator images also need Font Awesome Free 6.
 */
@Component({
  selector: 'appian-rich-text-display-field',
  standalone: true,
  imports: [NgTemplateOutlet, AppianRichTextIconComponent, AppianIndicatorIconComponent, AppianStandardIconComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../rich-text-display-field.css'],
  host: {
    class: 'rt-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.role]': 'showWhen() && (label() || describedBy()) ? "group" : null',
    '[attr.aria-labelledby]': 'showWhen() && label() ? labelId : null',
    '[attr.aria-describedby]': 'showWhen() ? describedBy() : null',
    '[attr.data-label-position]': 'labelPosition()',
    '[attr.data-align]': 'showWhen() ? align() : null',
    '[attr.data-prevent-wrapping]': 'showWhen() && preventWrapping() ? "" : null',
    '[style.--rt-margin-above]': 'margins().above',
    '[style.--rt-margin-below]': 'margins().below',
    '(mouseover)': 'revealTruncated($event)',
  },
  template: `
    @if (showWhen()) {
      @if (label() || help()) {
        <div class="rt-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">
          @if (label()) {<span class="rt-label-text" [id]="labelId">{{ label() }}</span>}
          @if (help(); as helpText) {
            <span class="rt-help" [attr.data-dismissed]="helpDismissed() ? '' : null" (mouseleave)="helpDismissed.set(false)">
              <button type="button" class="rt-help-button" aria-label="Help" [attr.aria-describedby]="helpId"
                      (keydown.escape)="helpDismissed.set(true)" (blur)="helpDismissed.set(false)"><svg appianIcon="question-circle"></svg></button>
              <span class="rt-help-tip" role="tooltip" [id]="helpId">{{ helpText }}</span>
            </span>
          }
        </div>
      }
      <div class="rt-body">
        <div class="rt-value" [attr.title]="tooltip() || null">
          @for (block of blocks(); track $index) {
            @if (block.kind === 'list') {
              <ng-container *ngTemplateOutlet="listTpl; context: { $implicit: block }" />
            } @else {
              <p class="rt-paragraph rt-line"><ng-container *ngTemplateOutlet="inlineTpl; context: { $implicit: block.children }" /></p>
            }
          }
        </div>
        @if (instructions()) {<div class="rt-instructions" [id]="instructionsId">{{ instructions() }}</div>}
      </div>
      @if (accessibilityText()) {<span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span>}
    }

    <ng-template #listTpl let-list>
      @if (list.ordered) {
        <ol class="rt-list" [attr.data-marker]="list.marker"><ng-container *ngTemplateOutlet="entriesTpl; context: { $implicit: list.entries }" /></ol>
      } @else {
        <ul class="rt-list" [attr.data-marker]="list.marker"><ng-container *ngTemplateOutlet="entriesTpl; context: { $implicit: list.entries }" /></ul>
      }
    </ng-template>

    <ng-template #entriesTpl let-entries>
      @for (entry of entries; track $index) {
        <li>
          @for (paragraph of entry.paragraphs; track $index) {
            <div class="rt-line"><ng-container *ngTemplateOutlet="inlineTpl; context: { $implicit: paragraph.children }" /></div>
          }
          @if (entry.nested) {<ng-container *ngTemplateOutlet="listTpl; context: { $implicit: entry.nested }" />}
        </li>
      }
    </ng-template>

    <ng-template #inlineTpl let-nodes>
      @for (node of nodes; track $index) {
        @switch (node.kind) {
          @case ('text') {<ng-container>{{ node.text }}</ng-container>}
          @case ('item') {
            @switch (node.item.link?.kind) {
              @case ('href') {
                <a class="rt-link" [attr.data-link-style]="node.item.linkStyle" [attr.href]="node.item.link.href"
                   [attr.target]="node.item.link.newTab ? '_blank' : null" [attr.rel]="node.item.link.newTab ? 'noopener noreferrer' : null"
                ><ng-container *ngTemplateOutlet="itemTpl; context: { $implicit: node }" /></a>
              }
              @case ('dynamic') {
                <button type="button" class="rt-link" [attr.data-link-style]="node.item.linkStyle" (click)="activate(node.item.link, $event)"
                ><ng-container *ngTemplateOutlet="itemTpl; context: { $implicit: node }" /></button>
              }
              @default {<ng-container *ngTemplateOutlet="itemTpl; context: { $implicit: node }" />}
            }
          }
          @case ('icon') {
            <appian-rich-text-icon [icon]="node.icon.icon" [altText]="node.icon.altText" [caption]="node.icon.caption"
              [size]="node.icon.size" [color]="node.icon.color" [linkStyle]="node.icon.linkStyle" [link]="iconLink(node.icon)"
              [dynamicLink]="node.icon.link?.kind === 'dynamic'" (linkClick)="activate(node.icon.link, $event)" />
          }
          @case ('image') {
            @if (node.image.kind === 'indicator') {
              <appian-indicator-icon class="rt-image" [icon]="indicatorKey(node.image)" [altText]="node.image.altText" [attr.title]="node.image.caption || null" />
            } @else {
              <img class="rt-image" [src]="imageSource(node.image)" [alt]="node.image.altText" [attr.title]="node.image.caption || null" />
            }
          }
        }
      }
    </ng-template>

    <ng-template #itemTpl let-node>
      <span class="rt-item" [attr.data-size]="node.item.size" [attr.data-color]="node.item.color" [style.--rt-item-color]="node.item.hexColor"
            [attr.data-weight]="node.item.weight" [attr.data-emphasis]="node.item.italic ? '' : null" [attr.data-decoration]="node.item.decoration"
      ><ng-container *ngTemplateOutlet="inlineTpl; context: { $implicit: node.children }" /></span>
    </ng-template>
  `,
})
export class AppianRichTextDisplayFieldComponent {
  readonly label = input(D.label);
  readonly labelPosition = input<RichTextLabelPosition>(D.labelPosition);
  readonly instructions = input(D.instructions);
  readonly align = input<RichTextAlign | null>(D.align);
  readonly value = input<RichTextValue>(D.value);
  readonly helpTooltip = input(D.helpTooltip);
  readonly accessibilityText = input(D.accessibilityText);
  readonly showWhen = input(D.showWhen);
  readonly preventWrapping = input(D.preventWrapping);
  readonly tooltip = input(D.tooltip);
  readonly marginAbove = input<RichTextMargin>(D.marginAbove);
  readonly marginBelow = input<RichTextMargin>(D.marginBelow);

  /** Library hook (not an Appian parameter): resolves a!documentImage ids and a!userImage users to URLs. */
  readonly imageResolver = input<RichTextImageResolver | null>(null);
  /** Fires when a dynamic link (item or icon) is activated. */
  readonly linkClick = output<RichTextLinkClick>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly id = ++nextId;
  protected readonly labelId = `rt-${this.id}-label`;
  protected readonly helpId = `rt-${this.id}-help`;
  protected readonly instructionsId = `rt-${this.id}-instructions`;
  protected readonly descriptionId = `rt-${this.id}-description`;
  protected readonly helpDismissed = signal(false);

  protected readonly margins = computed(() => {
    check('labelPosition', this.labelPosition(), RICH_TEXT_LABEL_POSITIONS);
    check('marginAbove', this.marginAbove(), RICH_TEXT_MARGINS);
    check('marginBelow', this.marginBelow(), RICH_TEXT_MARGINS);
    const align = this.align();
    if (align !== null) check('align', align, RICH_TEXT_ALIGNS);
    return { above: `var(--rt-space-${kebab(this.marginAbove())})`, below: `var(--rt-space-${kebab(this.marginBelow())})` };
  });

  /** Render model. Not evaluated while showWhen is false. */
  protected readonly blocks = computed(() => (this.showWhen() ? buildRichTextBlocks(this.value()) : []));

  protected readonly help = computed(() => {
    const text = this.helpTooltip();
    return text && this.labelPosition() !== 'COLLAPSED' ? Array.from(text).slice(0, RICH_TEXT_HELP_TOOLTIP_MAX_LENGTH).join('') : '';
  });

  protected readonly describedBy = computed(() =>
    [this.instructions() ? this.instructionsId : '', this.accessibilityText() ? this.descriptionId : ''].filter(Boolean).join(' ') || null,
  );

  protected iconLink(icon: RtIconModel): AppianIconLink | null {
    return icon.link?.kind === 'href' ? { uri: icon.link.href, openLinkIn: icon.link.newTab ? 'NEW_TAB' : 'SAME_TAB' } : null;
  }

  protected indicatorKey(image: RtImageModel): IndicatorIconKey {
    return (image.kind === 'indicator' ? image.icon : '') as IndicatorIconKey;
  }

  protected imageSource(image: RtImageModel): string {
    if (image.kind === 'web') return image.src;
    if (image.kind === 'indicator') return '';
    const resolver = this.imageResolver();
    const name = image.kind === 'user' ? 'a!userImage' : 'a!documentImage';
    if (!resolver) throw new TypeError(`${name} needs an imageResolver`);
    return checkedRichTextUrl(resolver(image), RICH_TEXT_IMAGE_PROTOCOLS, `${name} URL`);
  }

  protected activate(link: RtLinkModel | null, event: MouseEvent): void {
    if (link?.kind !== 'dynamic') return;
    link.onClick?.(event);
    this.linkClick.emit({ key: link.key, event });
  }

  /** preventWrapping: shows the full text of a truncated line as a tooltip. */
  protected revealTruncated(event: Event): void {
    if (!this.preventWrapping() || !(event.target instanceof Element)) return;
    const line = event.target.closest('.rt-line');
    if (!line || !this.host.contains(line)) return;
    if (line.scrollWidth > line.clientWidth) line.setAttribute('title', (line.textContent ?? '').trim());
    else line.removeAttribute('title');
  }
}
