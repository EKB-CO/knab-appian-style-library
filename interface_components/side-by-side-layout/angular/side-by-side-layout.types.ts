// Typed mirror of ../properties.js (Appian 26.10 a!sideBySideLayout / a!sideBySideItem). Keep both in
// sync; side-by-side-layout.component.spec.ts fails when they drift.

export const SBS_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const SBS_ALIGN_VERTICAL = ['TOP', 'MIDDLE', 'BOTTOM'] as const;
export const SBS_SPACINGS = ['STANDARD', 'NONE', 'DENSE', 'SPARSE'] as const;
export const SBS_STACK_WHEN = ['PHONE', 'TABLET_PORTRAIT', 'TABLET_LANDSCAPE', 'DESKTOP_NARROW', 'DESKTOP', 'DESKTOP_WIDE', 'NEVER'] as const;
export const SBS_ITEM_WIDTHS = ['AUTO', 'MINIMIZE', '1X', '2X', '3X', '4X', '5X', '6X', '7X', '8X', '9X', '10X'] as const;

export type SbsMargin = (typeof SBS_MARGINS)[number];
export type SbsAlignVertical = (typeof SBS_ALIGN_VERTICAL)[number];
export type SbsSpacing = (typeof SBS_SPACINGS)[number];
export type SbsStackWhen = (typeof SBS_STACK_WHEN)[number];
export type SbsItemWidth = (typeof SBS_ITEM_WIDTHS)[number];

/** Defaults for every input except `items` (projected appian-side-by-side-item children). */
export const SIDE_BY_SIDE_LAYOUT_DEFAULTS = {
  alignVertical: 'TOP' as SbsAlignVertical,
  showWhen: true,
  spacing: 'STANDARD' as SbsSpacing,
  marginAbove: 'NONE' as SbsMargin,
  marginBelow: 'STANDARD' as SbsMargin,
  stackWhen: ['NEVER'] as SbsStackWhen | readonly SbsStackWhen[],
};

/** Defaults for every a!sideBySideItem input except `item` (projected content). */
export const SIDE_BY_SIDE_ITEM_DEFAULTS = {
  width: 'AUTO' as SbsItemWidth,
  showWhen: true,
};
