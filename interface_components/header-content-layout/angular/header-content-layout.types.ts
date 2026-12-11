// Typed mirror of ../properties.js (Appian 26.10 a!headerContentLayout). Keep both in sync;
// header-content-layout.component.spec.ts fails when they drift.

export const HCL_CONTENTS_WIDTHS = ['EXTRA_NARROW', 'NARROW', 'MEDIUM', 'WIDE', 'EXTRA_WIDE', 'FULL'] as const;
export const HCL_BACKGROUNDS = ['WHITE', 'TRANSPARENT', 'CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'] as const;
export const HCL_PADDINGS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const HCL_DARK_BACKGROUNDS: readonly string[] = ['CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'];

export type HclContentsWidth = (typeof HCL_CONTENTS_WIDTHS)[number];
export type HclBackground = (typeof HCL_BACKGROUNDS)[number] | `#${string}`;
export type HclPadding = (typeof HCL_PADDINGS)[number];

/** Defaults for every input except header/contents/footer (projected content). */
export const HEADER_CONTENT_LAYOUT_DEFAULTS = {
  contentsWidth: 'FULL' as HclContentsWidth,
  showWhen: true,
  backgroundColor: 'WHITE' as HclBackground,
  contentsPadding: 'STANDARD' as HclPadding,
  isHeaderFixed: false,
};
