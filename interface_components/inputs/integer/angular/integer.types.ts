// Typed mirror of ../properties.js (Appian 26.10 a!integerField). Keep both in sync;
// integer.component.spec.ts fails when they drift.

export const INTEGER_FIELD_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const INTEGER_FIELD_ALIGNS = ['START', 'CENTER', 'END'] as const;
export const INTEGER_FIELD_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;

export type IntegerFieldLabelPosition = (typeof INTEGER_FIELD_LABEL_POSITIONS)[number];
export type IntegerFieldAlign = (typeof INTEGER_FIELD_ALIGNS)[number];
export type IntegerFieldMargin = (typeof INTEGER_FIELD_MARGINS)[number];

import type { InputValidations } from '../../../shared/angular/appian-shared.types';
export type { InputValidations } from '../../../shared/angular/appian-shared.types';
export { toValidationMessages } from '../../../shared/angular/appian-shared.types';

export const INTEGER_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as IntegerFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  placeholder: '',
  value: null as number | null,
  required: false,
  requiredMessage: '',
  readOnly: false,
  disabled: false,
  align: null as IntegerFieldAlign | null,
  validations: [] as InputValidations,
  validationGroup: '',
  showWhen: true,
  accessibilityText: '',
  marginAbove: 'NONE' as IntegerFieldMargin,
  marginBelow: 'STANDARD' as IntegerFieldMargin,
};
