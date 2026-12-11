import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import { richTextIcon, richTextItem, type RichTextValue } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';

/**
 * Angular conversion of the Appian interface NZC_UiComponent_Paging (version 1).
 * Renders first / prev / next / last navigation icons with the current page range.
 *
 * SAIL: NZC_UiComponent_Paging used a!dynamicLink with saveInto to mutate ri!currentPageIndex.
 * Angular: pageChange emits the new 1-based start index; the parent updates its signal.
 *
 * Icon function links ((() => void) variant of RichTextLink) replace the dynamic links; the
 * rich-text-display-field renders them as clickable anchor elements.
 */
@Component({
  selector: 'nzc-ui-component-paging',
  standalone: true,
  imports: [AppianRichTextDisplayFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-rich-text-display-field
      labelPosition="COLLAPSED"
      marginAbove="STANDARD"
      align="RIGHT"
      [value]="pagingValue()"
    />
  `,
})
export class NzcUiComponentPagingComponent {
  readonly totalEvents = input<number>(0);
  readonly currentPageIndex = input<number>(1);
  readonly batchSize = input<number>(10);
  /** Emits the new 1-based start index when the user clicks a navigation icon. */
  readonly pageChange = output<number>();

  protected readonly pagingValue = computed<RichTextValue>(() => {
    const total = this.totalEvents();
    const idx = this.currentPageIndex();
    const batch = this.batchSize();
    const end = Math.min(idx + batch - 1, total);
    const hasNext = end < total;
    const hasPrev = idx > 1;
    const remaining = total % batch;
    const lastIdx = remaining === 0 ? total - batch + 1 : total - remaining + 1;

    // Function links: (() => void) is a valid RichTextLink variant that the library renders
    // as a clickable element and calls directly — no (linkClick) event needed.
    const goFirst = (): void => { this.pageChange.emit(1); };
    const goPrev = (): void => { this.pageChange.emit(Math.max(1, idx - batch)); };
    const goNext = (): void => { this.pageChange.emit(idx + batch); };
    const goLast = (): void => { this.pageChange.emit(lastIdx); };

    return [richTextItem({
      text: [
        richTextIcon({ icon: 'angle-double-left', link: hasPrev ? goFirst : undefined, linkStyle: 'STANDALONE', color: hasPrev ? 'ACCENT' : 'SECONDARY', size: 'MEDIUM' }),
        '  ',
        richTextIcon({ icon: 'angle-left', link: hasPrev ? goPrev : undefined, linkStyle: 'STANDALONE', color: hasPrev ? 'ACCENT' : 'SECONDARY', size: 'MEDIUM' }),
        ` ${idx} – ${end} of ${total} `,
        richTextIcon({ icon: 'angle-right', link: hasNext ? goNext : undefined, linkStyle: 'STANDALONE', color: hasNext ? 'ACCENT' : 'SECONDARY', size: 'MEDIUM' }),
        '  ',
        richTextIcon({ icon: 'angle-double-right', link: hasNext ? goLast : undefined, linkStyle: 'STANDALONE', color: hasNext ? 'ACCENT' : 'SECONDARY', size: 'MEDIUM' }),
      ],
      style: 'STRONG',
    })];
  });
}
