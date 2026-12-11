import { APPIAN_STANDARD_ICONS } from './icons.data';
import { APPIAN_ICON_SVGS } from './icons.svg';

export const RICH_TEXT_ICON_SIZES = ['SMALL', 'STANDARD', 'MEDIUM', 'MEDIUM_PLUS', 'LARGE', 'LARGE_PLUS', 'EXTRA_LARGE'] as const;
export const RICH_TEXT_ICON_COLORS = ['STANDARD', 'ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'] as const;
export const RICH_TEXT_ICON_LINK_STYLES = ['INLINE', 'STANDALONE'] as const;
export const ICON_OPEN_LINK_IN = ['NEW_TAB', 'SAME_TAB'] as const;

export type RichTextIconSize = (typeof RICH_TEXT_ICON_SIZES)[number];
/** Theme keyword or a #RGB / #RRGGBB hex color. */
export type RichTextIconColor = (typeof RICH_TEXT_ICON_COLORS)[number] | `#${string}`;
export type RichTextIconLinkStyle = (typeof RICH_TEXT_ICON_LINK_STYLES)[number];
/** a!safeLink(uri, openLinkIn) analog. A plain string is a SAME_TAB link. */
export type AppianIconLink = string | { readonly uri: string; readonly openLinkIn?: (typeof ICON_OPEN_LINK_IN)[number] };

/** Defaults of every a!richTextIcon parameter except link (default null). */
export const RICH_TEXT_ICON_DEFAULTS = {
  icon: null as string | null,
  altText: '',
  caption: '',
  size: 'STANDARD' as RichTextIconSize,
  color: 'STANDARD' as RichTextIconColor,
  linkStyle: 'INLINE' as RichTextIconLinkStyle,
  showWhen: true,
};

const STANDARD = new Set(APPIAN_STANDARD_ICONS);
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export const isIconHexColor = (value: string): boolean => /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);

/** SVG glyph of an Appian standard icon (same viewBox and path data Appian renders). */
export interface StandardIconSvg { readonly viewBox: string; readonly d: string; readonly transform: string | null; }

/** SVG glyph for an Appian standard icon key, or null when the key is not a standard icon. */
export function resolveStandardIcon(key: string): StandardIconSvg | null {
  if (!STANDARD.has(key)) return null;
  const [viewBox, d, flip] = APPIAN_ICON_SVGS.glyphs[APPIAN_ICON_SVGS.keys[key]];
  return { viewBox, d, transform: flip ? 'matrix(1 0 0 -1 0 1536)' : null };
}

/** Returns the trimmed href when it is http(s), mailto, tel or relative; throws otherwise. */
export function safeIconHref(value: string): string {
  const href = value.trim();
  let protocol = '';
  try { protocol = new URL(href, 'https://relative.invalid/').protocol; } catch { /* rejected below */ }
  if (!SAFE_PROTOCOLS.has(protocol)) throw new TypeError(`Invalid link: ${value}`);
  return href;
}
