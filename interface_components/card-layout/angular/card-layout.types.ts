// Typed mirror of ../properties.js (Appian 26.10 a!cardLayout). Keep both in sync;
// card-layout.component.spec.ts fails when they drift.
import type { AppianLink } from '../../shared/angular/appian-links';
import type { HexColor } from '../../shared/angular/appian-shared.types';
export type { HexColor } from '../../shared/angular/appian-shared.types';
export { isAppianHex, isDarkHex } from '../../shared/angular/appian-shared.types';

export const CARD_SPACINGS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const CARD_HEIGHTS = ['AUTO', 'EXTRA_SHORT', 'SHORT', 'SHORT_PLUS', 'MEDIUM', 'MEDIUM_PLUS', 'TALL', 'TALL_PLUS', 'EXTRA_TALL'] as const;
export const CARD_STYLES = ['NONE', 'TRANSPARENT', 'STANDARD', 'ACCENT', 'SUCCESS', 'INFO', 'WARN', 'ERROR', 'CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'] as const;
export const CARD_SHAPES = ['SQUARED', 'SEMI_ROUNDED', 'ROUNDED'] as const;
export const CARD_BAR_POSITIONS = ['NONE', 'TOP', 'BOTTOM', 'START', 'END'] as const;
export const CARD_BAR_COLORS = ['ACCENT', 'POSITIVE', 'WARN', 'NEGATIVE', 'INFO'] as const;
export const CARD_BORDER_COLORS = ['STANDARD', 'ACCENT', 'POSITIVE', 'WARN', 'NEGATIVE', 'INFO'] as const;
export const CARD_BORDER_WEIGHTS = ['THIN', 'MEDIUM', 'THICK'] as const;
export const CARD_DARK_STYLES: readonly CardStyleName[] = ['ACCENT', 'CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'];

export type CardSpacing = (typeof CARD_SPACINGS)[number];
export type CardHeight = (typeof CARD_HEIGHTS)[number];
export type CardStyleName = (typeof CARD_STYLES)[number];
export type CardStyle = CardStyleName | HexColor;
export type CardShape = (typeof CARD_SHAPES)[number];
export type CardBarPosition = (typeof CARD_BAR_POSITIONS)[number];
export type CardBarColor = (typeof CARD_BAR_COLORS)[number] | HexColor;
export type CardBorderColor = (typeof CARD_BORDER_COLORS)[number] | HexColor;
export type CardBorderWeight = (typeof CARD_BORDER_WEIGHTS)[number];

/** Defaults for every input except `contents` (projected content). */
export const CARD_LAYOUT_DEFAULTS = {
  link: null as AppianLink | null,
  height: 'AUTO' as CardHeight,
  style: 'NONE' as CardStyle,
  showBorder: true,
  showShadow: false,
  tooltip: '',
  showWhen: true,
  marginBelow: 'NONE' as CardSpacing,
  accessibilityText: '',
  padding: 'LESS' as CardSpacing,
  shape: 'SQUARED' as CardShape,
  marginAbove: 'NONE' as CardSpacing,
  decorativeBarPosition: 'NONE' as CardBarPosition,
  decorativeBarColor: 'ACCENT' as CardBarColor,
  borderColor: 'STANDARD' as CardBorderColor,
  borderWeight: 'THIN' as CardBorderWeight,
};

