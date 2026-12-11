(function (root) {
  'use strict';
  const MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  const LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'];
  root.DateFieldSpec = {
    documentationVersion: '26.10',
    scope: 'saveInto is not implemented; handle the native input event or the Angular (valueChange) output. value is an ISO 8601 date string (YYYY-MM-DD) or null.',
    properties: {
      label:           { type: 'Text',            default: '',     description: 'Field label text.' },
      labelPosition:   { type: 'Text',            default: 'ABOVE', values: LABEL_POSITIONS, description: 'Label placement.' },
      instructions:    { type: 'Text',            default: '',     description: 'Supplemental text below the input.' },
      helpTooltip:     { type: 'Text',            default: '',     description: 'Help icon tooltip. Hidden when labelPosition is COLLAPSED.' },
      placeholder:     { type: 'Text',            default: '',     description: 'Hint text shown when no date is selected.' },
      value:           { type: 'Text',            default: null,   description: 'ISO 8601 date string (YYYY-MM-DD) or null.' },
      required:        { type: 'Boolean',         default: false,  description: 'Marks the field required.' },
      requiredMessage: { type: 'Text',            default: '',     description: 'Message shown when required and empty on save.' },
      readOnly:        { type: 'Boolean',         default: false,  description: 'Prevents editing; value is still selectable.' },
      disabled:        { type: 'Boolean',         default: false,  description: 'Prevents all interaction.' },
      validations:     { type: 'List of Variant', default: [],     description: 'Validation messages to display beneath the field.' },
      validationGroup: { type: 'Text',            default: '',     description: 'Validation group identifier.' },
      showWhen:        { type: 'Boolean',         default: true,   description: 'Whether the field is displayed.' },
      accessibilityText:{ type: 'Text',           default: '',     description: 'Additional text announced by screen readers.' },
      marginAbove:     { type: 'Text',            default: 'NONE',     values: MARGINS, description: 'Space above the field.' },
      marginBelow:     { type: 'Text',            default: 'STANDARD', values: MARGINS, description: 'Space below the field.' },
    },
  };
})(globalThis);
