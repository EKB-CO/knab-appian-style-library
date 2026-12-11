// Typed mirror of ../properties.js (Appian 26.10 a!linkField). Keep both in sync;
// link-field.component.spec.ts fails when they drift.
import type { AppianLink } from '../../shared/angular/appian-links';

export const LINK_FIELD_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const LINK_FIELD_ALIGNS = ['LEFT', 'CENTER', 'RIGHT'] as const;

export type LinkFieldLabelPosition = (typeof LINK_FIELD_LABEL_POSITIONS)[number];
export type LinkFieldAlign = (typeof LINK_FIELD_ALIGNS)[number];

export const LINK_FIELD_DEFAULTS = {
  label: '',
  instructions: '',
  links: [] as AppianLink | readonly AppianLink[] | null,
  labelPosition: 'ABOVE' as LinkFieldLabelPosition,
  align: 'LEFT' as LinkFieldAlign,
  helpTooltip: '',
  showWhen: true,
  accessibilityText: '',
};
