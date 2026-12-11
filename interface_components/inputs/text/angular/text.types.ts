// Typed mirror of ../properties.js (Appian 26.10 a!textField). Keep both in sync;
// text.component.spec.ts fails when they drift.

export const TEXT_FIELD_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const TEXT_FIELD_ALIGNS = ['START', 'CENTER', 'END'] as const;
export const TEXT_FIELD_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;

export type TextFieldLabelPosition = (typeof TEXT_FIELD_LABEL_POSITIONS)[number];
export type TextFieldAlign = (typeof TEXT_FIELD_ALIGNS)[number];
export type TextFieldMargin = (typeof TEXT_FIELD_MARGINS)[number];

import type { InputValidations } from '../../../shared/angular/appian-shared.types';
export type { InputValidations } from '../../../shared/angular/appian-shared.types';
export { toValidationMessages } from '../../../shared/angular/appian-shared.types';

export const TEXT_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as TextFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  placeholder: '',
  value: '',
  required: false,
  requiredMessage: '',
  readOnly: false,
  disabled: false,
  masked: false,
  characterLimit: null as number | null,
  align: null as TextFieldAlign | null,
  validations: [] as InputValidations,
  validationGroup: '',
  showWhen: true,
  accessibilityText: '',
  marginAbove: 'NONE' as TextFieldMargin,
  marginBelow: 'STANDARD' as TextFieldMargin,
};
