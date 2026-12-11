import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output } from '@angular/core';
import { AppianButtonWidgetComponent } from '../../button-array-layout/angular/button-array-layout.component';
import { checkEnumValue as check } from '../../shared/angular/appian-shared.types';
import {
  RECORD_ACTION_ALIGNS, RECORD_ACTION_DISPLAYS, RECORD_ACTION_FIELD_DEFAULTS as D, RECORD_ACTION_ITEM_DEFAULTS, RECORD_ACTION_STYLES,
  type RecordActionAlign, type RecordActionDisplay, type RecordActionEvent, type RecordActionItem, type RecordActionStyle,
} from './record-action-field.types';

let nextId = 0;

/**
 * Angular binding of the Style library `a!recordActionField` analog (client-side actions).
 * `action` fires with { action, identifier } when an action button is clicked.
 */
@Component({
  selector: 'appian-record-action-field',
  standalone: true,
  imports: [AppianButtonWidgetComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../../button-array-layout/button-array-layout.css', '../record-action-field.css'],
  host: {
    class: 'af-field raf-field',
    'data-label-position': 'COLLAPSED',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-style]': 'view().style',
    '[attr.data-align]': 'view().align',
  },
  template: `
    @if (showWhen()) {
      <div class="af-body">
        <div class="raf-actions" [attr.aria-describedby]="accessibilityText() ? descriptionId : null">
          <div class="raf-inner">
            <div class="bal-layout" [attr.data-align]="view().align">
              @for (item of view().actions; track $index) {
                <appian-button-widget size="SMALL" color="SECONDARY" [width]="view().width" [label]="item.label" [icon]="item.icon"
                                      [tooltip]="item.tooltip" [accessibilityText]="item.accessibilityText" (clicked)="fire(item.source)" />
              }
            </div>
          </div>
        </div>
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianRecordActionFieldComponent {
  readonly actions = input<readonly RecordActionItem[] | null>(D.actions);
  readonly style = input<RecordActionStyle>(D.style);
  readonly display = input<RecordActionDisplay>(D.display);
  readonly align = input<RecordActionAlign>(D.align);
  readonly accessibilityText = input(D.accessibilityText);
  readonly showWhen = input(D.showWhen);

  /** Fires with { action, identifier } (the vanilla 'raf:action' event). */
  readonly action = output<RecordActionEvent>();

  protected readonly descriptionId = `raf-${++nextId}-description`;

  protected readonly view = computed(() => {
    check('style', this.style(), RECORD_ACTION_STYLES);
    check('display', this.display(), RECORD_ACTION_DISPLAYS);
    check('align', this.align(), RECORD_ACTION_ALIGNS);
    const display = this.display();
    const actions = (this.actions() ?? []).map((input) => {
      for (const key of Object.keys(input)) if (!(key in RECORD_ACTION_ITEM_DEFAULTS)) throw new TypeError(`Unknown record action item property: ${key}`);
      const item = { ...RECORD_ACTION_ITEM_DEFAULTS, ...input };
      return {
        source: item,
        label: display === 'ICON' ? '' : item.label,
        icon: display === 'LABEL' ? '' : item.icon,
        tooltip: display === 'ICON' ? item.label : '',
        accessibilityText: display === 'ICON' ? item.label : item.description ? `- ${item.description}` : '',
      };
    });
    return { style: this.style(), align: this.align(), width: this.style() === 'SIDEBAR' ? ('FILL' as const) : ('MINIMIZE' as const), actions };
  });

  protected fire(item: Required<RecordActionItem>): void {
    this.action.emit({ action: item.action, identifier: item.identifier });
  }
}
