// Typed mirror of ../properties.js (Appian 26.10 a!billboardLayout). Keep both in sync;
// billboard-layout.component.spec.ts fails when they drift.

export const BILLBOARD_LAYOUT_HEIGHTS = ["EXTRA_SHORT","SHORT","SHORT_PLUS","MEDIUM","MEDIUM_PLUS","TALL","TALL_PLUS","EXTRA_TALL","AUTO"] as const;
export const BILLBOARD_LAYOUT_MARGIN_BELOWS = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;
export const BILLBOARD_LAYOUT_MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;
export const BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_HORIZONTALS = ["LEFT","CENTER","RIGHT"] as const;
export const BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_VERTICALS = ["TOP","MIDDLE","BOTTOM"] as const;

export type BillboardLayoutHeight = (typeof BILLBOARD_LAYOUT_HEIGHTS)[number];
export type BillboardLayoutMarginBelow = (typeof BILLBOARD_LAYOUT_MARGIN_BELOWS)[number];
export type BillboardLayoutMarginAbove = (typeof BILLBOARD_LAYOUT_MARGIN_ABOVES)[number];
export type BillboardLayoutBackgroundMediaPositionHorizontal = (typeof BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_HORIZONTALS)[number];
export type BillboardLayoutBackgroundMediaPositionVertical = (typeof BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_VERTICALS)[number];

export const BILLBOARD_LAYOUT_DEFAULTS = {
  backgroundMedia: null,
  backgroundColor: '#f0f0f0',
  showWhen: true,
  height: 'MEDIUM' as BillboardLayoutHeight,
  marginBelow: 'STANDARD' as BillboardLayoutMarginBelow,
  overlay: null,
  accessibilityText: '',
  marginAbove: 'NONE' as BillboardLayoutMarginAbove,
  backgroundMediaPositionHorizontal: 'CENTER' as BillboardLayoutBackgroundMediaPositionHorizontal,
  backgroundMediaPositionVertical: 'MIDDLE' as BillboardLayoutBackgroundMediaPositionVertical,
};
