// Typed mirror of ../properties.js (Appian 26.10 a!buttonArrayLayout / a!buttonWidget). Keep both in
// sync; button-array-layout.component.spec.ts fails when they drift.

export const BUTTON_LAYOUT_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const BUTTON_LAYOUT_ALIGNS = ['START', 'CENTER', 'END'] as const;
export const BUTTON_STYLES = ['SOLID', 'OUTLINE', 'GHOST', 'LINK'] as const;
export const BUTTON_COLORS = ['ACCENT', 'SECONDARY', 'NEGATIVE'] as const;
export const BUTTON_SIZES = ['SMALL', 'STANDARD', 'LARGE'] as const;
export const BUTTON_WIDTHS = ['MINIMIZE', 'FILL'] as const;
export const BUTTON_ICON_POSITIONS = ['START', 'END'] as const;

export type ButtonLayoutMargin = (typeof BUTTON_LAYOUT_MARGINS)[number];
export type ButtonLayoutAlign = (typeof BUTTON_LAYOUT_ALIGNS)[number];
export type ButtonStyle = (typeof BUTTON_STYLES)[number];
/** A named color or a hex color such as '#2A3445'. */
export type ButtonColor = (typeof BUTTON_COLORS)[number] | `#${string}`;
export type ButtonSize = (typeof BUTTON_SIZES)[number];
export type ButtonWidth = (typeof BUTTON_WIDTHS)[number];
export type ButtonIconPosition = (typeof BUTTON_ICON_POSITIONS)[number];

/** Defaults for every input except `buttons` (projected appian-button-widget children). */
export const BUTTON_ARRAY_LAYOUT_DEFAULTS = {
  showWhen: true,
  align: 'END' as ButtonLayoutAlign,
  marginBelow: 'STANDARD' as ButtonLayoutMargin,
  accessibilityText: '',
  marginAbove: 'NONE' as ButtonLayoutMargin,
};

/** Defaults for every a!buttonWidget input. `saveInto` is a function; the click output also fires. */
export const BUTTON_WIDGET_DEFAULTS = {
  label: '',
  style: 'OUTLINE' as ButtonStyle,
  color: 'ACCENT' as ButtonColor,
  size: 'STANDARD' as ButtonSize,
  width: 'MINIMIZE' as ButtonWidth,
  icon: '',
  iconPosition: 'START' as ButtonIconPosition,
  disabled: false,
  tooltip: '',
  accessibilityText: '',
  showWhen: true,
  value: null as unknown,
  saveInto: null as ((value: unknown) => void) | null,
};
