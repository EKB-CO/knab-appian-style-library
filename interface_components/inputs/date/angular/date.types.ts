// Typed mirror of ../properties.js (Appian 26.10 a!dateField). Keep both in sync;
// date.component.spec.ts fails when they drift.

export const DATE_FIELD_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const DATE_FIELD_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;

export type DateFieldLabelPosition = (typeof DATE_FIELD_LABEL_POSITIONS)[number];
export type DateFieldMargin = (typeof DATE_FIELD_MARGINS)[number];

import type { InputValidations } from '../../../shared/angular/appian-shared.types';
export type { InputValidations } from '../../../shared/angular/appian-shared.types';
export { toValidationMessages } from '../../../shared/angular/appian-shared.types';

/** ISO 8601 date string pattern YYYY-MM-DD */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value);
}

export const DATE_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as DateFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  placeholder: '',
  value: null as string | null,
  required: false,
  requiredMessage: '',
  readOnly: false,
  disabled: false,
  validations: [] as InputValidations,
  validationGroup: '',
  showWhen: true,
  accessibilityText: '',
  marginAbove: 'NONE' as DateFieldMargin,
  marginBelow: 'STANDARD' as DateFieldMargin,
};
