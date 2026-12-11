// Typed mirror of ../properties.js (Appian 26.10 a!gridField / a!gridColumn, client-side data).
// Keep both in sync; grid-field.component.spec.ts fails when they drift.
import type { AppianLink } from '../../shared/angular/appian-links';

export const GRID_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const GRID_SELECTION_STYLES = ['CHECKBOX', 'ROW_HIGHLIGHT', 'CHECKBOX_SUBTLE_HIGHLIGHT', 'SUBTLE_HIGHLIGHT'] as const;
export const GRID_SPACINGS = ['STANDARD', 'DENSE'] as const;
export const GRID_HEIGHTS = ['AUTO', 'SHORT', 'SHORT_PLUS', 'MEDIUM', 'MEDIUM_PLUS', 'TALL', 'TALL_PLUS', 'EXTRA_TALL'] as const;
export const GRID_BORDER_STYLES = ['LIGHT', 'LIGHT_WITH_OUTER_BORDERS', 'STANDARD'] as const;
export const GRID_SELECTION_COUNTS = ['AUTO', 'ON', 'OFF'] as const;
export const GRID_PAGING_CONTROLS = ['STANDARD', 'ROW_COUNT'] as const;
export const GRID_COLUMN_ALIGNS = ['START', 'CENTER', 'END'] as const;
export const GRID_COLUMN_WIDTHS = [
  'AUTO', 'ICON', 'ICON_PLUS', 'NARROW', 'NARROW_PLUS', 'MEDIUM', 'MEDIUM_PLUS', 'WIDE',
  '1X', '2X', '3X', '4X', '5X', '6X', '7X', '8X', '9X', '10X',
] as const;
export const GRID_COLUMN_BACKGROUNDS = ['NONE', 'STANDARD', 'ACCENT', 'SUCCESS', 'INFO', 'WARN', 'ERROR'] as const;

export type GridLabelPosition = (typeof GRID_LABEL_POSITIONS)[number];
export type GridSelectionStyle = (typeof GRID_SELECTION_STYLES)[number];
export type GridSpacing = (typeof GRID_SPACINGS)[number];
export type GridHeight = (typeof GRID_HEIGHTS)[number];
export type GridBorderStyle = (typeof GRID_BORDER_STYLES)[number];
export type GridSelectionCount = (typeof GRID_SELECTION_COUNTS)[number];
export type GridPagingControls = (typeof GRID_PAGING_CONTROLS)[number];
export type GridColumnAlign = (typeof GRID_COLUMN_ALIGNS)[number];
export type GridColumnWidth = (typeof GRID_COLUMN_WIDTHS)[number];
export type GridColumnBackground = (typeof GRID_COLUMN_BACKGROUNDS)[number] | `#${string}`;

/** a!sortInfo */
export interface GridSortInfo { field: string; ascending: boolean }
/** a!pagingInfo */
export interface GridPagingInfo { startIndex: number; batchSize: number; sort: GridSortInfo[] }

export type GridCellItem = string | number | boolean | AppianLink | null | undefined;
/** Cell content: text, a link object, or a list of them. */
export type GridCellValue = GridCellItem | readonly GridCellItem[];

/** a!gridColumn. `value` receives fv!row and fv!identifier (1-based index in data). */
export interface GridColumn<T = Record<string, unknown>> {
  label?: string;
  sortField?: string | null;
  helpTooltip?: string;
  value?: ((row: T, identifier: number) => GridCellValue) | GridCellValue;
  showWhen?: boolean;
  align?: GridColumnAlign;
  width?: GridColumnWidth;
  backgroundColor?: GridColumnBackground;
  accessibilityText?: string;
}

export const GRID_COLUMN_DEFAULTS = {
  label: '',
  sortField: null as string | null,
  helpTooltip: '',
  value: null as GridColumn['value'] | null,
  showWhen: true,
  align: 'START' as GridColumnAlign,
  width: 'AUTO' as GridColumnWidth,
  backgroundColor: 'NONE' as GridColumnBackground,
  accessibilityText: '',
};

export type GridValidations = string | readonly (string | null | undefined)[] | null | undefined;

export const GRID_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as GridLabelPosition,
  instructions: '',
  helpTooltip: '',
  emptyGridMessage: 'No items available',
  data: [] as readonly unknown[] | null,
  columns: [] as readonly GridColumn<any>[] | null,
  pageSize: 10,
  initialSorts: [] as readonly GridSortInfo[] | null,
  secondarySorts: [] as readonly GridSortInfo[] | null,
  pagingSaveInto: null as ((pagingInfo: GridPagingInfo) => void) | null,
  selectable: false,
  selectionStyle: 'CHECKBOX' as GridSelectionStyle,
  selectionValue: [] as readonly number[] | null,
  selectionSaveInto: null as ((selection: number[]) => void) | null,
  selectionRequired: false,
  selectionRequiredMessage: '',
  disableRowSelectionWhen: null as ((row: any, identifier: number) => boolean) | null,
  validations: [] as GridValidations,
  showWhen: true,
  spacing: 'STANDARD' as GridSpacing,
  height: 'AUTO' as GridHeight,
  borderStyle: 'LIGHT' as GridBorderStyle,
  shadeAlternateRows: false,
  rowHeader: null as number | null,
  accessibilityText: '',
  maxSelections: null as number | null,
  showSelectionCount: 'AUTO' as GridSelectionCount,
  showSearchBox: false,
  showRefreshButton: false,
  pagingControls: 'STANDARD' as GridPagingControls,
  searchPlaceholder: 'Search',
};

const read = (row: unknown, field: string): unknown =>
  field.split('.').reduce<unknown>((value, key) => (value == null ? undefined : (value as Record<string, unknown>)[key]), row);

function compareValues(a: unknown, b: unknown, ascending: boolean): number {
  const aMissing = a == null;
  const bMissing = b == null;
  if (aMissing || bMissing) return aMissing === bMissing ? 0 : aMissing ? 1 : -1;
  const result = comparePresent(a, b);
  return ascending ? result : -result;
}

function comparePresent(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

/** Sorts rows like the vanilla grid: nulls last, numeric-aware text, stable by identifier. */
export function sortGridRows<T>(data: readonly T[], sorts: readonly GridSortInfo[]): { row: T; identifier: number }[] {
  const rows = data.map((row, index) => ({ row, identifier: index + 1 }));
  if (!sorts.length) return rows;
  return rows.sort((x, y) => {
    for (const { field, ascending } of sorts) {
      const result = compareValues(read(x.row, field), read(y.row, field), ascending);
      if (result) return result;
    }
    return x.identifier - y.identifier;
  });
}
