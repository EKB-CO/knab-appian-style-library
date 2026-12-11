import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output, signal } from '@angular/core';
import { AppianStandardIconComponent } from '../../../icons/angular/icons.component';
import type { AppianLinkClick, AppianLinkModel } from './appian-links';

/** Help tooltip button used by field labels and grid headers (mirrors AppianShared.helpNode). */
@Component({
  selector: 'appian-field-help',
  standalone: true,
  imports: [AppianStandardIconComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../appian-shared.css',
  host: { class: 'af-help', '[attr.data-dismissed]': 'dismissed() ? "" : null', '(mouseleave)': 'dismissed.set(false)' },
  template: `
    <button type="button" class="af-help-button" aria-label="Help" [attr.aria-describedby]="helpId()"
            (keydown.escape)="dismissed.set(true)" (blur)="dismissed.set(false)">
      <svg appianIcon="question-circle" aria-hidden="true"></svg>
    </button>
    <span class="af-help-tip" role="tooltip" [id]="helpId()">{{ text() }}</span>
  `,
})
export class AppianFieldHelpComponent {
  readonly content = input.required<string>();
  readonly helpId = input.required<string>();
  protected readonly dismissed = signal(false);
  protected readonly text = computed(() => Array.from(this.content()).slice(0, 500).join(''));
}

/** Renders a normalized link: <a> for URLs, <button> for dynamic links (mirrors AppianLinks.render). */
@Component({
  selector: 'appian-link',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../appian-shared.css',
  host: { style: 'display: contents' },
  template: `
    @let link = model();
    @if (link.href !== undefined) {
      <a class="as-link" [attr.data-link-type]="link.type" [attr.href]="link.href"
         [attr.target]="link.newTab ? '_blank' : null" [attr.rel]="link.newTab ? 'noopener noreferrer' : null">{{ link.label }}</a>
    } @else {
      <button type="button" class="as-link" [attr.data-link-type]="link.type"
              (click)="linkClick.emit({ type: 'dynamicLink', value: link.value ?? null, label: link.label, event: $event })">{{ link.label }}</button>
    }
  `,
})
export class AppianLinkComponent {
  readonly model = input.required<AppianLinkModel>();
  readonly linkClick = output<AppianLinkClick>();
}
