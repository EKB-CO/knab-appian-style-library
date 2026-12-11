// Typed mirror of ../properties.js (Appian 26.10 a!dateTimeField). Keep both in sync;
// date-time.component.spec.ts fails when they drift.

export const DATE_TIME_FIELD_LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"] as const;
export const DATE_TIME_FIELD_MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;
export const DATE_TIME_FIELD_MARGIN_BELOWS = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;

export type DateTimeFieldLabelPosition = (typeof DATE_TIME_FIELD_LABEL_POSITIONS)[number];
export type DateTimeFieldMarginAbove = (typeof DATE_TIME_FIELD_MARGIN_ABOVES)[number];
export type DateTimeFieldMarginBelow = (typeof DATE_TIME_FIELD_MARGIN_BELOWS)[number];

import type { InputValidations } from '../../../shared/angular/appian-shared.types';
export type { InputValidations } from '../../../shared/angular/appian-shared.types';
export { toValidationMessages } from '../../../shared/angular/appian-shared.types';

export const DATE_TIME_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as DateTimeFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  value: null,
  required: false,
  requiredMessage: '',
  readOnly: false,
  disabled: false,
  validations: [] as InputValidations,
  validationGroup: '',
  showWhen: true,
  accessibilityText: '',
  marginAbove: 'NONE' as DateTimeFieldMarginAbove,
  marginBelow: 'STANDARD' as DateTimeFieldMarginBelow,
};
