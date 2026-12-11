// Typed mirror of ../properties.js (Appian 26.10 a!sectionLayout). Keep both in sync;
// section-layout.component.spec.ts fails when they drift.
import type { HexColor } from '../../shared/angular/appian-shared.types';
export type { HexColor } from '../../shared/angular/appian-shared.types';

export const SECTION_DIVIDERS = ['NONE', 'ABOVE', 'BELOW'] as const;
export const SECTION_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const SECTION_LABEL_SIZES = ['LARGE_PLUS', 'LARGE', 'MEDIUM_PLUS', 'MEDIUM', 'SMALL', 'EXTRA_SMALL'] as const;
export const SECTION_HEADING_TAGS = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'] as const;
export const SECTION_LABEL_COLORS = ['ACCENT', 'STANDARD', 'POSITIVE', 'NEGATIVE', 'SECONDARY'] as const;
export const SECTION_DIVIDER_COLORS = ['SECONDARY', 'STANDARD', 'ACCENT'] as const;
export const SECTION_DIVIDER_WEIGHTS = ['THIN', 'MEDIUM', 'THICK'] as const;
export const SECTION_FONT_WEIGHTS = ['LIGHT', 'REGULAR', 'SEMI_BOLD', 'BOLD'] as const;

export type SectionDivider = (typeof SECTION_DIVIDERS)[number];
export type SectionMargin = (typeof SECTION_MARGINS)[number];
export type SectionLabelSize = (typeof SECTION_LABEL_SIZES)[number];
export type SectionHeadingTag = (typeof SECTION_HEADING_TAGS)[number];
export type SectionDividerWeight = (typeof SECTION_DIVIDER_WEIGHTS)[number];
export type SectionFontWeight = (typeof SECTION_FONT_WEIGHTS)[number];
export type SectionLabelColor = (typeof SECTION_LABEL_COLORS)[number] | HexColor;
export type SectionDividerColor = (typeof SECTION_DIVIDER_COLORS)[number] | HexColor;
/** Appian `validations`: text or a list of text; null/empty entries are omitted. */
export type SectionValidations = string | readonly (string | null | undefined)[] | null | undefined;

export const SECTION_AUTO_HEADING_TAGS: Readonly<Record<SectionLabelSize, SectionHeadingTag>> = {
  LARGE_PLUS: 'H1', LARGE: 'H1', MEDIUM_PLUS: 'H2', MEDIUM: 'H2', SMALL: 'H3', EXTRA_SMALL: 'H4',
};

/** Defaults for every input except `contents` (projected content). `null` means size-dependent. */
export const SECTION_LAYOUT_DEFAULTS = {
  label: '',
  validations: [] as SectionValidations,
  validationGroup: '',
  isCollapsible: false,
  isInitiallyCollapsed: false,
  showWhen: true,
  divider: 'NONE' as SectionDivider,
  marginBelow: 'STANDARD' as SectionMargin,
  accessibilityText: '',
  labelIcon: '',
  iconAltText: '',
  labelSize: 'MEDIUM' as SectionLabelSize,
  labelHeadingTag: null as SectionHeadingTag | null,
  labelColor: 'ACCENT' as SectionLabelColor,
  dividerColor: 'SECONDARY' as SectionDividerColor,
  dividerWeight: 'THIN' as SectionDividerWeight,
  marginAbove: 'NONE' as SectionMargin,
  labelFontWeight: null as SectionFontWeight | null,
};

export function isSectionHexColor(value: string, allowAlpha: boolean): boolean {
  return (allowAlpha ? /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i : /^#(?:[\da-f]{3}|[\da-f]{6})$/i).test(value);
}

export function sectionMessages(value: SectionValidations): string[] {
  if (value == null || value === '') return [];
  return (typeof value === 'string' ? [value] : value).filter((item): item is string => !!item);
}
