// Typed mirror of ../properties.js (Appian 26.10 a!columnsLayout / a!columnLayout). Keep both in sync;
// columns-layout.component.spec.ts fails when they drift.

export const COLUMNS_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const COLUMNS_ALIGN_VERTICAL = ['TOP', 'MIDDLE', 'BOTTOM'] as const;
export const COLUMNS_STACK_WHEN = ['PHONE', 'TABLET_PORTRAIT', 'TABLET_LANDSCAPE', 'DESKTOP_NARROW', 'DESKTOP', 'DESKTOP_WIDE', 'NEVER'] as const;
export const COLUMNS_SPACINGS = ['STANDARD', 'NONE', 'DENSE', 'SPARSE'] as const;
export const COLUMN_WIDTHS = [
  'AUTO', 'EXTRA_NARROW', 'NARROW', 'NARROW_PLUS', 'MEDIUM', 'MEDIUM_PLUS', 'WIDE', 'WIDE_PLUS', 'EXTRA_WIDE',
  '1X', '2X', '3X', '4X', '5X', '6X', '7X', '8X', '9X', '10X',
] as const;

export type ColumnsMargin = (typeof COLUMNS_MARGINS)[number];
export type ColumnsAlignVertical = (typeof COLUMNS_ALIGN_VERTICAL)[number];
export type ColumnsStackWhen = (typeof COLUMNS_STACK_WHEN)[number];
export type ColumnsSpacing = (typeof COLUMNS_SPACINGS)[number];
export type ColumnWidth = (typeof COLUMN_WIDTHS)[number];

/** Defaults for every input except `columns` (projected appian-column-layout children). */
export const COLUMNS_LAYOUT_DEFAULTS = {
  alignVertical: 'TOP' as ColumnsAlignVertical,
  showWhen: true,
  marginBelow: 'STANDARD' as ColumnsMargin,
  stackWhen: ['PHONE'] as ColumnsStackWhen | readonly ColumnsStackWhen[],
  showDividers: false,
  spacing: 'STANDARD' as ColumnsSpacing,
  marginAbove: 'NONE' as ColumnsMargin,
};

/** Defaults for every a!columnLayout input except `contents` (projected content). */
export const COLUMN_LAYOUT_DEFAULTS = {
  width: 'AUTO' as ColumnWidth,
  showWhen: true,
};
