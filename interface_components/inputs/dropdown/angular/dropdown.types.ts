// Typed mirror of ../properties.js (Appian 26.10 a!dropdownField). Keep both in sync;
// dropdown.component.spec.ts fails when they drift.

export const DROPDOWN_FIELD_LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"] as const;
export const DROPDOWN_FIELD_SEARCH_DISPLAYS = ["AUTO","ON","OFF"] as const;
export const DROPDOWN_FIELD_MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;
export const DROPDOWN_FIELD_MARGIN_BELOWS = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;

export type DropdownFieldLabelPosition = (typeof DROPDOWN_FIELD_LABEL_POSITIONS)[number];
export type DropdownFieldSearchDisplay = (typeof DROPDOWN_FIELD_SEARCH_DISPLAYS)[number];
export type DropdownFieldMarginAbove = (typeof DROPDOWN_FIELD_MARGIN_ABOVES)[number];
export type DropdownFieldMarginBelow = (typeof DROPDOWN_FIELD_MARGIN_BELOWS)[number];

import type { InputValidations } from '../../../shared/angular/appian-shared.types';
export type { InputValidations } from '../../../shared/angular/appian-shared.types';
export { toValidationMessages } from '../../../shared/angular/appian-shared.types';

/** Normalize choiceLabels / choiceValues (List of Variant) to a plain string array. */
export function toChoiceList(value: InputValidations): string[] {
  if (value == null || value === '') return [];
  const items = typeof value === 'string' ? [value] : value;
  return items.filter((item): item is string => item != null && item !== '');
}

export const DROPDOWN_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as DropdownFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  placeholder: '',
  choiceLabels: [] as InputValidations,
  choiceValues: [] as InputValidations,
  value: null,
  required: false,
  requiredMessage: '',
  disabled: false,
  searchDisplay: 'AUTO' as DropdownFieldSearchDisplay,
  validations: [] as InputValidations,
  validationGroup: '',
  showWhen: true,
  accessibilityText: '',
  marginAbove: 'NONE' as DropdownFieldMarginAbove,
  marginBelow: 'STANDARD' as DropdownFieldMarginBelow,
};
