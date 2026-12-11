import {
  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input, linkedSignal, output, signal,
} from '@angular/core';
import { AppianStandardIconComponent } from '../../../icons/angular/icons.component';
import { AppianButtonWidgetComponent } from '../../button-array-layout/angular/button-array-layout.component';
import { APPIAN_LINK_RESOLVER, isAppianLink, normalizeAppianLink, type AppianLinkClick, type AppianLinkModel } from '../../shared/angular/appian-links';
import { AppianFieldHelpComponent, AppianLinkComponent } from '../../shared/angular/appian-shared.components';
import { checkEnumValue as check, isAppianHex, isDarkHex } from '../../shared/angular/appian-shared.types';
import {
  GRID_BORDER_STYLES, GRID_COLUMN_ALIGNS, GRID_COLUMN_BACKGROUNDS, GRID_COLUMN_DEFAULTS, GRID_COLUMN_WIDTHS,
  GRID_FIELD_DEFAULTS as D, GRID_HEIGHTS, GRID_LABEL_POSITIONS, GRID_PAGING_CONTROLS, GRID_SELECTION_COUNTS, GRID_SELECTION_STYLES, GRID_SPACINGS,
  sortGridRows,
  type GridBorderStyle, type GridCellItem, type GridColumn, type GridHeight, type GridLabelPosition, type GridPagingControls, type GridPagingInfo,
  type GridSelectionCount, type GridSelectionStyle, type GridSortInfo, type GridSpacing, type GridValidations,
} from './grid-field.types';

type CellPart = { text: string } | { link: AppianLinkModel };
const HIGHLIGHT_ONLY: readonly string[] = ['ROW_HIGHLIGHT', 'SUBTLE_HIGHLIGHT'];
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [role="link"], [tabindex]';
let nextId = 0;

function checkSorts(value: readonly GridSortInfo[] | null, key: string): GridSortInfo[] {
  for (const sort of value ?? []) {
    if (!sort || typeof sort.field !== 'string' || typeof sort.ascending !== 'boolean') throw new TypeError(`${key} items must be { field, ascending }`);
  }
  return (value ?? []).map(({ field, ascending }) => ({ field, ascending }));
}

/** Text a cell value shows, used by the search box. */
function cellText(raw: unknown): string {
  const items = Array.isArray(raw) ? raw : [raw];
  return items.map((item) => (item == null || item === false ? '' : isAppianLink(item) ? String(item.label ?? '') : String(item))).join(' ');
}

/**
 * Angular binding of the Style library `a!gridField` analog (read-only grid, client-side data).
 * One input per Appian parameter. Row identifiers are 1-based indexes in `data`.
 * `selectionChange` / `pagingChange` fire alongside the optional selectionSaveInto / pagingSaveInto
 * functions; dynamic links in cells emit `linkClick`. The search box filters rows on the client
 * (`search` fires with the text); the refresh button only emits `refresh`. Styles come from
 * ../grid-field.css.
 */
@Component({
  selector: 'appian-grid-field',
  standalone: true,
  imports: [AppianFieldHelpComponent, AppianLinkComponent, AppianStandardIconComponent, AppianButtonWidgetComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['../../shared/appian-shared.css', '../../button-array-layout/button-array-layout.css', '../grid-field.css'],
  host: {
    class: 'af-field gf-field',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-label-position]': 'view().labelPosition',
    '[attr.data-spacing]': 'spacing()',
    '[attr.data-height]': 'height()',
    '[attr.data-border-style]': 'borderStyle()',
    '[attr.data-shade]': 'String(shadeAlternateRows())',
    '[attr.data-selectable]': 'String(selectable())',
    '[attr.data-selection-style]': 'selectionStyle()',
    '[attr.data-paging]': 'pagingControls()',
  },
  template: `
    @if (showWhen()) {
      @if (label() || showHelp()) {
        <div class="af-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">
          @if (label()) { <span class="af-label-text" [id]="labelId">{{ label() }}</span> }
          @if (showHelp()) { <appian-field-help [content]="helpTooltip()" [helpId]="id + '-help'" /> }
        </div>
      }
      <div class="af-body">
        <div class="gf-body">
          <div class="gf-toolbar" [attr.data-tools]="showSearchBox() || showRefreshButton() ? '' : null">
            @if (showSearchBox()) {
              <div class="gf-search">
                <div class="gf-search-input">
                  <label class="af-sr-only" [for]="id + '-search'">{{ searchPlaceholder() }}</label>
                  <svg class="gf-search-icon" appianIcon="search"></svg>
                  <input type="text" [id]="id + '-search'" [placeholder]="searchPlaceholder()" [value]="searchDraft()"
                         (input)="searchDraft.set($any($event.target).value)" (keydown.enter)="runSearch()" />
                </div>
                <div class="bal-layout gf-search-button" data-align="START"><appian-button-widget label="Search" size="SMALL" (clicked)="runSearch()" /></div>
              </div>
            }
            @if (showRefreshButton()) {
              <div class="bal-layout gf-refresh" data-align="END">
                <appian-button-widget icon="refresh" size="SMALL" color="SECONDARY" accessibilityText="Refresh" (clicked)="refresh.emit()" />
              </div>
            }
            @if (showCount()) { <span class="gf-selection-count" aria-live="polite">{{ selection().length }} selected</span> }
          </div>
          <div class="gf-scroll">
            <span class="af-sr-only" aria-live="polite" aria-atomic="true">{{ rows().length }} {{ rows().length === 1 ? 'item' : 'items' }} available</span>
            <span class="af-sr-only" aria-live="polite">{{ sortStatus() }}</span>
            <table class="gf-table" [attr.aria-labelledby]="label() ? labelId : null" [attr.aria-describedby]="describedBy()">
              @if (anySortable()) { <caption class="af-sr-only">Column headers with buttons are sortable</caption> }
              <colgroup>
                @if (selectable()) { <col class="gf-select-col" /> }
                @for (c of view().columns; track c.index) { <col [attr.data-width]="c.column.width" [style.width]="c.relativeWidth" /> }
              </colgroup>
              <thead>
                <tr>
                  @if (selectable()) {
                    <th class="gf-select-cell" scope="col">
                      @if (selectAll(); as all) {
                        <input type="checkbox" aria-label="Select all rows on this page"
                               [checked]="all.checked" [indeterminate]="all.indeterminate" (change)="toggleAll($any($event.target).checked)" />
                      } @else { <span class="af-sr-only">Selection</span> }
                    </th>
                  }
                  @for (c of view().columns; track c.index) {
                    <th scope="col" [attr.data-align]="c.column.align" [class.gf-sortable]="!!c.column.sortField" [attr.aria-sort]="ariaSort(c.column.sortField)">
                      <div class="gf-header-text">
                        @if (c.column.sortField) {
                          <button type="button" class="gf-sort" (click)="sortBy(c.column.sortField)">{{ c.column.label }}</button>
                        } @else {{{ c.column.label }}}
                        @if (c.column.helpTooltip) { <appian-field-help [content]="c.column.helpTooltip" [helpId]="id + '-col-' + c.index + '-help'" /> }
                        @if (c.column.accessibilityText) { <span class="af-sr-only">{{ c.column.accessibilityText }}</span> }
                      </div>
                      @if (sortArrow(c.column.sortField); as arrow) { <svg class="gf-sort-arrow" [appianIcon]="arrow"></svg> }
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (r of pageRows(); track r.identifier) {
                  <tr class="gf-row" [attr.data-selected]="r.selected ? '' : null" [attr.data-disabled]="r.disabled ? '' : null" (click)="rowClick($event, r)">
                    @if (selectable()) {
                      <td class="gf-select-cell">
                        <input type="checkbox" [checked]="r.selected" [disabled]="r.disabled" [attr.aria-label]="r.checkboxLabel" (change)="toggle(r.identifier)" />
                      </td>
                    }
                    @for (cell of r.cells; track $index) {
                      @if (cell.rowHeader) {
                        <th scope="row" [attr.data-align]="cell.align" [attr.data-background]="cell.background" [attr.data-dark]="cell.dark ? '' : null" [style.background]="cell.hex">
                          @for (part of cell.parts; track $index) {
                            @if ('link' in part) { <appian-link [model]="part.link" (linkClick)="linkClick.emit($event)" /> } @else {{{ part.text }}}
                          }
                        </th>
                      } @else {
                        <td [attr.data-align]="cell.align" [attr.data-background]="cell.background" [attr.data-dark]="cell.dark ? '' : null" [style.background]="cell.hex">
                          @for (part of cell.parts; track $index) {
                            @if ('link' in part) { <appian-link [model]="part.link" (linkClick)="linkClick.emit($event)" /> } @else {{{ part.text }}}
                          }
                        </td>
                      }
                    }
                  </tr>
                } @empty {
                  <tr class="gf-empty"><td [attr.colspan]="view().columns.length + (selectable() ? 1 : 0) || 1">{{ emptyGridMessage() }}</td></tr>
                }
              </tbody>
            </table>
          </div>
          <div class="gf-footer" [hidden]="!paged() && pagingControls() !== 'ROW_COUNT'">
            @if (paged()) {
              @if (pagingControls() === 'ROW_COUNT') {
                <button type="button" class="gf-page-button" aria-label="First page" [disabled]="clampedStart() <= 1" (click)="goTo(1)">&#xab;</button>
                <button type="button" class="gf-page-button" aria-label="Previous page" [disabled]="clampedStart() <= 1" (click)="page(-1)">&#x2039;</button>
                <span class="gf-page-range">{{ clampedStart() }} – {{ pageEnd() }}</span> of {{ rows().length }}
                <button type="button" class="gf-page-button" aria-label="Next page" [disabled]="clampedStart() + pageSize() > rows().length" (click)="page(1)">&#x203a;</button>
                <button type="button" class="gf-page-button" aria-label="Last page" [disabled]="clampedStart() + pageSize() > rows().length" (click)="goTo(lastStart())">&#xbb;</button>
              } @else {
                <span class="gf-page-range">{{ clampedStart() }} – {{ pageEnd() }}</span> of {{ rows().length }}
                <button type="button" class="gf-page-button" aria-label="Previous page" [disabled]="clampedStart() <= 1" (click)="page(-1)">&#x2039;</button>
                <button type="button" class="gf-page-button" aria-label="Next page" [disabled]="clampedStart() + pageSize() > rows().length" (click)="page(1)">&#x203a;</button>
              }
            } @else if (pagingControls() === 'ROW_COUNT') {
              <span class="af-sr-only" aria-live="polite" aria-atomic="true">{{ rows().length }} {{ rows().length === 1 ? 'item' : 'items' }}</span>
              <span class="gf-count" aria-hidden="true"><strong>{{ rows().length }}</strong> {{ rows().length === 1 ? 'item' : 'items' }}</span>
            }
          </div>
        </div>
        <ul class="af-errors" aria-live="polite" [id]="errorsId">
          @for (message of messages(); track $index) { <li>{{ message }}</li> }
        </ul>
        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }
      </div>
      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }
    }
  `,
})
export class AppianGridFieldComponent<T = any> {
  readonly label = input(D.label);
  readonly labelPosition = input<GridLabelPosition>(D.labelPosition);
  readonly instructions = input(D.instructions);
  readonly helpTooltip = input(D.helpTooltip);
  readonly emptyGridMessage = input(D.emptyGridMessage);
  readonly data = input<readonly T[] | null>(D.data as readonly T[]);
  readonly columns = input<readonly GridColumn<T>[] | null>(D.columns);
  readonly pageSize = input(D.pageSize);
  readonly initialSorts = input<readonly GridSortInfo[] | null>(D.initialSorts);
  readonly secondarySorts = input<readonly GridSortInfo[] | null>(D.secondarySorts);
  readonly pagingSaveInto = input<((pagingInfo: GridPagingInfo) => void) | null>(D.pagingSaveInto);
  readonly selectable = input(D.selectable);
  readonly selectionStyle = input<GridSelectionStyle>(D.selectionStyle);
  readonly selectionValue = input<readonly number[] | null>(D.selectionValue);
  readonly selectionSaveInto = input<((selection: number[]) => void) | null>(D.selectionSaveInto);
  readonly selectionRequired = input(D.selectionRequired);
  readonly selectionRequiredMessage = input(D.selectionRequiredMessage);
  readonly disableRowSelectionWhen = input<((row: T, identifier: number) => boolean) | null>(D.disableRowSelectionWhen);
  readonly validations = input<GridValidations>(D.validations);
  readonly showWhen = input(D.showWhen);
  readonly spacing = input<GridSpacing>(D.spacing);
  readonly height = input<GridHeight>(D.height);
  readonly borderStyle = input<GridBorderStyle>(D.borderStyle);
  readonly shadeAlternateRows = input(D.shadeAlternateRows);
  readonly rowHeader = input<number | null>(D.rowHeader);
  readonly accessibilityText = input(D.accessibilityText);
  readonly maxSelections = input<number | null>(D.maxSelections);
  readonly showSelectionCount = input<GridSelectionCount>(D.showSelectionCount);
  readonly showSearchBox = input(D.showSearchBox);
  readonly showRefreshButton = input(D.showRefreshButton);
  readonly pagingControls = input<GridPagingControls>(D.pagingControls);
  readonly searchPlaceholder = input(D.searchPlaceholder);

  /** Fires with the new selected identifiers after a user change. */
  readonly selectionChange = output<number[]>();
  /** Fires with a!pagingInfo after the user sorts or pages. */
  readonly pagingChange = output<GridPagingInfo>();
  /** Fires when a dynamicLink in a cell is activated. */
  readonly linkClick = output<AppianLinkClick>();
  /** Fires with the search text after the search box filters the rows. */
  readonly search = output<string>();
  /** Fires when the refresh button is pressed; supply new `data` in response. */
  readonly refresh = output<void>();

  protected readonly String = String;
  protected readonly id = `gf-${++nextId}`;
  protected readonly labelId = `${this.id}-label`;
  protected readonly instructionsId = `${this.id}-instructions`;
  protected readonly descriptionId = `${this.id}-description`;
  protected readonly errorsId = `${this.id}-errors`;
  private readonly resolver = inject(APPIAN_LINK_RESOLVER, { optional: true });

  protected readonly sort = linkedSignal<readonly GridSortInfo[] | null, GridSortInfo | null>({ source: this.initialSorts, computation: () => null });
  protected readonly startIndex = linkedSignal<readonly T[] | null, number>({ source: this.data, computation: () => 1 });
  readonly selection = linkedSignal<readonly number[] | null, number[]>({ source: this.selectionValue, computation: (value) => [...(value ?? [])] });
  private readonly touched = linkedSignal<readonly number[] | null, boolean>({ source: this.selectionValue, computation: () => false });
  protected readonly searchDraft = signal('');
  private readonly appliedSearch = signal('');

  protected readonly view = computed(() => {
    check('labelPosition', this.labelPosition(), GRID_LABEL_POSITIONS);
    check('selectionStyle', this.selectionStyle(), GRID_SELECTION_STYLES);
    check('spacing', this.spacing(), GRID_SPACINGS);
    check('height', this.height(), GRID_HEIGHTS);
    check('borderStyle', this.borderStyle(), GRID_BORDER_STYLES);
    check('showSelectionCount', this.showSelectionCount(), GRID_SELECTION_COUNTS);
    check('pagingControls', this.pagingControls(), GRID_PAGING_CONTROLS);
    if (!Number.isInteger(this.pageSize()) || this.pageSize() < 1) throw new TypeError('pageSize must be at least 1');
    const max = this.maxSelections();
    if (max !== null && (!Number.isInteger(max) || max < 1)) throw new TypeError('maxSelections must be at least 1');
    const all = (this.columns() ?? []).map((input) => {
      for (const key of Object.keys(input)) if (!(key in GRID_COLUMN_DEFAULTS)) throw new TypeError(`Unknown grid column property: ${key}`);
      const column = { ...GRID_COLUMN_DEFAULTS, ...input } as Required<GridColumn<T>>;
      check('align', column.align, GRID_COLUMN_ALIGNS);
      check('width', column.width, GRID_COLUMN_WIDTHS);
      check('backgroundColor', column.backgroundColor, GRID_COLUMN_BACKGROUNDS, true);
      return column;
    });
    const header = this.rowHeader();
    if (header !== null && (!Number.isInteger(header) || header < 1 || header > all.length)) throw new TypeError('rowHeader must be a 1-based column index');
    const visible = all.map((column, index) => ({ column, index })).filter(({ column }) => column.showWhen);
    const units = visible.reduce((sum, { column }) => sum + (column.width.endsWith('X') ? parseInt(column.width, 10) : 0), 0);
    return {
      labelPosition: this.labelPosition(),
      initialSorts: checkSorts(this.initialSorts(), 'initialSorts'),
      secondarySorts: checkSorts(this.secondarySorts(), 'secondarySorts'),
      columns: visible.map((c) => ({ ...c, relativeWidth: c.column.width.endsWith('X') ? `${(parseInt(c.column.width, 10) / units) * 100}%` : null })),
    };
  });

  private readonly activeSorts = computed(() => {
    const sort = this.sort();
    return sort ? [sort] : this.view().initialSorts;
  });

  protected readonly rows = computed(() => {
    const query = this.showSearchBox() ? this.appliedSearch().trim().toLowerCase() : '';
    const columns = this.view().columns.map((c) => c.column);
    const data = this.data() ?? [];
    const sorted = sortGridRows(data, [...this.activeSorts(), ...this.view().secondarySorts]);
    if (!query) return sorted;
    return sorted.filter(({ row, identifier }) => columns.some((column) => {
      const raw = typeof column.value === 'function' ? column.value(row, identifier) : column.value;
      return cellText(raw).toLowerCase().includes(query);
    }));
  });

  protected readonly paged = computed(() => this.rows().length > this.pageSize());
  protected readonly lastStart = computed(() => Math.max(1, Math.floor((this.rows().length - 1) / this.pageSize()) * this.pageSize() + 1));
  protected readonly anySortable = computed(() => this.view().columns.some((c) => !!c.column.sortField));
  protected readonly sortStatus = computed(() => {
    const primary = this.activeSorts()[0];
    const column = primary && this.view().columns.find((c) => c.column.sortField === primary.field);
    return column ? `Sorted by ${column.column.label} ${primary.ascending ? 'ascending' : 'descending'}` : '';
  });

  protected readonly clampedStart = computed(() => Math.min(this.startIndex(), this.lastStart()));

  protected readonly pageEnd = computed(() => Math.min(this.clampedStart() + this.pageSize() - 1, this.rows().length));

  protected readonly pageRows = computed(() => {
    const { columns } = this.view();
    const selection = this.selection();
    const max = this.maxSelections();
    const atMax = max !== null && selection.length >= max;
    const disable = this.disableRowSelectionWhen();
    const header = this.rowHeader();
    const start = this.clampedStart();
    return this.rows().slice(start - 1, start - 1 + this.pageSize()).map(({ row, identifier }) => {
      const selected = selection.includes(identifier);
      const ruleDisabled = !!disable && !!disable(row, identifier);
      const cells = columns.map(({ column, index }) => {
        const raw = typeof column.value === 'function' ? column.value(row, identifier) : column.value;
        const items: readonly GridCellItem[] = Array.isArray(raw) ? raw : [raw as GridCellItem];
        const parts: CellPart[] = [];
        for (const item of items) {
          if (item == null || item === false) continue;
          if (isAppianLink(item)) {
            const link = normalizeAppianLink(item, this.resolver);
            if (link.showWhen) parts.push({ link });
          } else if (typeof item === 'object') {
            throw new TypeError('Grid cell values must be text, numbers or link objects');
          } else {
            parts.push({ text: String(item) });
          }
        }
        const hex = isAppianHex(column.backgroundColor) ? column.backgroundColor : null;
        return {
          parts,
          rowHeader: header === index + 1,
          align: column.align,
          hex,
          dark: !!hex && isDarkHex(hex),
          background: hex || column.backgroundColor === 'NONE' ? null : column.backgroundColor,
        };
      });
      const headerCell = cells.find((cell) => cell.rowHeader);
      const name = headerCell ? headerCell.parts.map((part) => ('link' in part ? part.link.label : part.text)).join(' ').trim() : '';
      return {
        identifier,
        row,
        cells,
        selected,
        ruleDisabled,
        disabled: ruleDisabled || (!selected && atMax),
        checkboxLabel: name ? `Select ${name}` : `Select row ${identifier}`,
      };
    });
  });

  protected readonly selectAll = computed(() => {
    if (HIGHLIGHT_ONLY.includes(this.selectionStyle()) || this.maxSelections() !== null) return null;
    const ids = this.pageRows().filter((r) => !r.ruleDisabled).map((r) => r.identifier);
    if (!ids.length) return null;
    const count = ids.filter((id) => this.selection().includes(id)).length;
    return { ids, checked: count === ids.length, indeterminate: count > 0 && count < ids.length };
  });

  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');
  protected readonly showCount = computed(() => {
    const mode = this.showSelectionCount();
    return mode === 'ON' || (mode === 'AUTO' && this.selectable() && this.selection().length > 0);
  });

  protected readonly messages = computed(() => {
    const value = this.validations();
    const list = (value == null || value === '' ? [] : typeof value === 'string' ? [value] : value).filter((item): item is string => !!item);
    if (this.selectable() && this.selectionRequired() && this.touched() && !this.selection().length) {
      list.push(this.selectionRequiredMessage() || 'A selection is required');
    }
    return list;
  });

  protected readonly describedBy = computed(() => [
    this.instructions() ? this.instructionsId : null,
    this.accessibilityText() ? this.descriptionId : null,
    this.messages().length ? this.errorsId : null,
  ].filter(Boolean).join(' ') || null);

  protected ariaSort(field: string | null): string | null {
    if (!field) return null;
    const primary = this.activeSorts()[0];
    return primary && primary.field === field ? (primary.ascending ? 'ascending' : 'descending') : 'none';
  }

  protected sortArrow(field: string | null): string | null {
    const sort = this.ariaSort(field);
    return sort === 'ascending' ? 'long-arrow-up' : sort === 'descending' ? 'long-arrow-down' : null;
  }

  protected runSearch(): void {
    this.appliedSearch.set(this.searchDraft());
    this.startIndex.set(1);
    this.search.emit(this.appliedSearch());
  }

  protected goTo(startIndex: number): void {
    this.startIndex.set(startIndex);
    this.emitPaging();
  }

  protected sortBy(field: string): void {
    const primary = this.activeSorts()[0];
    this.sort.set({ field, ascending: !(primary && primary.field === field && primary.ascending) });
    this.startIndex.set(1);
    this.emitPaging();
  }

  protected page(direction: 1 | -1): void {
    this.startIndex.set(Math.max(1, this.clampedStart() + direction * this.pageSize()));
    this.emitPaging();
  }

  protected toggle(identifier: number): void {
    const selection = this.selection();
    const selected = selection.includes(identifier);
    const max = this.maxSelections();
    if (!selected && max !== null && selection.length >= max) return;
    this.setSelection(selected ? selection.filter((id) => id !== identifier) : [...selection, identifier]);
  }

  protected toggleAll(checked: boolean): void {
    const ids = this.selectAll()?.ids ?? [];
    const selection = this.selection();
    this.setSelection(checked ? [...selection, ...ids.filter((id) => !selection.includes(id))] : selection.filter((id) => !ids.includes(id)));
  }

  protected rowClick(event: MouseEvent, row: { identifier: number; disabled: boolean }): void {
    if (!this.selectable() || !HIGHLIGHT_ONLY.includes(this.selectionStyle()) || row.disabled) return;
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return;
    this.toggle(row.identifier);
  }

  private setSelection(next: number[]): void {
    this.selection.set(next);
    this.touched.set(true);
    this.selectionSaveInto()?.([...next]);
    this.selectionChange.emit([...next]);
  }

  private emitPaging(): void {
    const info: GridPagingInfo = { startIndex: this.clampedStart(), batchSize: this.pageSize(), sort: this.activeSorts().map((s) => ({ ...s })) };
    this.pagingSaveInto()?.(info);
    this.pagingChange.emit(info);
  }
}
