// Typed mirror of ../properties.js (Appian 26.10 a!paragraphField). Keep both in sync;
// paragraph.component.spec.ts fails when they drift.

export const PARAGRAPH_FIELD_LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"] as const;
export const PARAGRAPH_FIELD_HEIGHTS = ["SHORT","MEDIUM","TALL"] as const;
export const PARAGRAPH_FIELD_REFRESH_AFTERS = ["UNFOCUS","KEYPRESS"] as const;
export const PARAGRAPH_FIELD_MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;
export const PARAGRAPH_FIELD_MARGIN_BELOWS = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;

export type ParagraphFieldLabelPosition = (typeof PARAGRAPH_FIELD_LABEL_POSITIONS)[number];
export type ParagraphFieldHeight = (typeof PARAGRAPH_FIELD_HEIGHTS)[number];
export type ParagraphFieldRefreshAfter = (typeof PARAGRAPH_FIELD_REFRESH_AFTERS)[number];
export type ParagraphFieldMarginAbove = (typeof PARAGRAPH_FIELD_MARGIN_ABOVES)[number];
export type ParagraphFieldMarginBelow = (typeof PARAGRAPH_FIELD_MARGIN_BELOWS)[number];

import type { InputValidations } from '../../../shared/angular/appian-shared.types';
export type { InputValidations } from '../../../shared/angular/appian-shared.types';
export { toValidationMessages } from '../../../shared/angular/appian-shared.types';

export const PARAGRAPH_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as ParagraphFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  placeholder: '',
  value: '',
  required: false,
  requiredMessage: '',
  readOnly: false,
  disabled: false,
  height: 'MEDIUM' as ParagraphFieldHeight,
  characterLimit: null,
  showCharacterCount: true,
  refreshAfter: 'UNFOCUS' as ParagraphFieldRefreshAfter,
  validations: [] as InputValidations,
  validationGroup: '',
  showWhen: true,
  accessibilityText: '',
  marginAbove: 'NONE' as ParagraphFieldMarginAbove,
  marginBelow: 'STANDARD' as ParagraphFieldMarginBelow,
};
