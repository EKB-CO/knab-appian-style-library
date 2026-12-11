// Typed mirror of ../properties.js (Appian 26.10 a!tagField / a!tagItem). Keep both in sync;
// tag-field.component.spec.ts fails when they drift.

export const TAG_FIELD_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const TAG_FIELD_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const TAG_FIELD_ALIGNS = ['START', 'CENTER', 'END'] as const;
export const TAG_FIELD_SIZES = ['SMALL', 'STANDARD'] as const;
export const TAG_COLORS = ['ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'] as const;
/** Named text colors (none: textColor takes a hex color or null). */
export const TAG_TEXT_COLORS = [] as const;

export type TagFieldMargin = (typeof TAG_FIELD_MARGINS)[number];
export type TagFieldLabelPosition = (typeof TAG_FIELD_LABEL_POSITIONS)[number];
export type TagFieldAlign = (typeof TAG_FIELD_ALIGNS)[number];
export type TagFieldSize = (typeof TAG_FIELD_SIZES)[number];
export type TagColor = (typeof TAG_COLORS)[number] | `#${string}`;

/** a!tagItem. */
export interface TagItem {
  text?: string | number;
  backgroundColor?: TagColor;
  textColor?: `#${string}` | null;
  tooltip?: string;
  showWhen?: boolean;
}

export const TAG_ITEM_DEFAULTS: Required<TagItem> = {
  text: '',
  backgroundColor: 'SECONDARY',
  textColor: null,
  tooltip: '',
  showWhen: true,
};

export const TAG_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as TagFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  tags: [] as readonly TagItem[],
  align: 'START' as TagFieldAlign,
  size: 'STANDARD' as TagFieldSize,
  accessibilityText: '',
  showWhen: true,
  marginAbove: 'NONE' as TagFieldMargin,
  marginBelow: 'STANDARD' as TagFieldMargin,
};
