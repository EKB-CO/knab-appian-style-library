// Shared utilities and constants used across multiple interface_components.
// No Angular dependency — plain TypeScript only.

// ── Hex color utilities ────────────────────────────────────────────────────

export type HexColor = `#${string}`;

export const isAppianHex = (value: string): value is HexColor => /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);

/** True when white text reads better than black on this hex background (WCAG luminance). */
export function isDarkHex(hex: string): boolean {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.179;
}

// ── Validation helpers ─────────────────────────────────────────────────────

/** Appian `validations`: a string, a list of strings, or null/undefined entries are omitted. */
export type InputValidations = string | readonly (string | null | undefined)[] | null | undefined;

export function toValidationMessages(value: InputValidations): string[] {
  if (value == null || value === '') return [];
  const items = typeof value === 'string' ? [value] : value;
  return items.filter((item): item is string => typeof item === 'string' && item !== '');
}

// ── Component utility functions ────────────────────────────────────────────

export const kebab = (value: string): string => value.toLowerCase().replaceAll('_', '-');

/** Throws if value is not in the allowed set (or a valid hex color when hex=true). */
export function checkEnumValue(name: string, value: string, values: readonly string[], hex = false): void {
  if (!values.includes(value) && !(hex && isAppianHex(value))) throw new TypeError(`Invalid ${name}: ${value}`);
}

// ── Shared constants ───────────────────────────────────────────────────────

export const FIELD_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export type FieldLabelPosition = (typeof FIELD_LABEL_POSITIONS)[number];

export const FIELD_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export type FieldMargin = (typeof FIELD_MARGINS)[number];

export const LAYOUT_STACK_WHEN = [
  'PHONE', 'TABLET_PORTRAIT', 'TABLET_LANDSCAPE',
  'DESKTOP_NARROW', 'DESKTOP', 'DESKTOP_WIDE', 'NEVER',
] as const;
export type LayoutStackWhen = (typeof LAYOUT_STACK_WHEN)[number];
