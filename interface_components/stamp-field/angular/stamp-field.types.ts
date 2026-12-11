// Typed mirror of ../properties.js (Appian 26.10 a!stampField). Keep both in sync;
// stamp-field.component.spec.ts fails when they drift.

export const STAMP_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const STAMP_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const STAMP_BACKGROUNDS = ['ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY', 'TRANSPARENT'] as const;
export const STAMP_CONTENT_COLORS = ['STANDARD', 'ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'] as const;
export const STAMP_SIZES = ['EXTRA_TINY', 'TINY', 'SMALL', 'MEDIUM', 'LARGE'] as const;
export const STAMP_SHAPES = ['ROUNDED', 'SEMI_ROUNDED', 'SQUARED'] as const;
export const STAMP_ALIGNS = ['START', 'CENTER', 'END'] as const;

export type StampMargin = (typeof STAMP_MARGINS)[number];
export type StampLabelPosition = (typeof STAMP_LABEL_POSITIONS)[number];
export type StampBackground = (typeof STAMP_BACKGROUNDS)[number] | `#${string}`;
export type StampContentColor = (typeof STAMP_CONTENT_COLORS)[number] | `#${string}`;
export type StampSize = (typeof STAMP_SIZES)[number];
export type StampShape = (typeof STAMP_SHAPES)[number];
export type StampAlign = (typeof STAMP_ALIGNS)[number];

export const STAMP_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as StampLabelPosition,
  instructions: '',
  helpTooltip: '',
  icon: '',
  text: '',
  backgroundColor: 'ACCENT' as StampBackground,
  contentColor: 'STANDARD' as StampContentColor,
  size: 'MEDIUM' as StampSize,
  shape: 'ROUNDED' as StampShape,
  align: 'START' as StampAlign,
  tooltip: '',
  accessibilityText: '',
  showWhen: true,
  marginAbove: 'NONE' as StampMargin,
  marginBelow: 'STANDARD' as StampMargin,
};
