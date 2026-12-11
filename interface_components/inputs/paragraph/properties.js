(function (root) {
  'use strict';
  const LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"];
  const HEIGHTS = ["SHORT","MEDIUM","TALL"];
  const REFRESH_AFTERS = ["UNFOCUS","KEYPRESS"];
  const MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"];

  root.ParagraphFieldSpec = {
    documentationVersion: '26.10',
    scope: 'saveInto is not supported; use (valueChange). refreshAfter controls when valueChange fires. height controls textarea min-height via SHORT/MEDIUM/TALL variants.',
    properties: {
      label: { type: 'Text', default: "", description: 'Text to display as the field label.' },
      labelPosition: { type: 'Text', default: "ABOVE", values: LABEL_POSITIONS, description: 'Determines label placement location.' },
      instructions: { type: 'Text', default: "", description: 'Supplemental text about this field.' },
      helpTooltip: { type: 'Text', default: "", description: 'Displays a help icon with the specified text as a tooltip.' },
      placeholder: { type: 'Text', default: "", description: 'Text to display in the field when it is empty.' },
      value: { type: 'Text', default: "", description: 'Text to display in the field.' },
      required: { type: 'Boolean', default: false, description: 'Determines if a value is required for form submission.' },
      requiredMessage: { type: 'Text', default: "", description: 'Custom message to display when the field value is required and not provided.' },
      readOnly: { type: 'Boolean', default: false, description: 'Determines if the field should display as not editable.' },
      disabled: { type: 'Boolean', default: false, description: 'Determines if the field should display as potentially editable but grayed out.' },
      height: { type: 'Text', default: "MEDIUM", values: HEIGHTS, description: 'Determines field height.' },
      characterLimit: { type: 'Integer', default: null, description: 'Determines maximum character count in bytes.' },
      showCharacterCount: { type: 'Boolean', default: true, description: 'Determines if the character count displays on the paragraph field.' },
      refreshAfter: { type: 'Text', default: "UNFOCUS", values: REFRESH_AFTERS, description: 'Determines when saveInto expression evaluates.' },
      validations: { type: 'List of Variant', default: [], description: 'Validation errors to display below the field.' },
      validationGroup: { type: 'Text', default: "", description: 'Restricts requiredness evaluation to button presses in matching group; no spaces allowed.' },
      showWhen: { type: 'Boolean', default: true, description: 'Determines whether the component is displayed on the interface.' },
      accessibilityText: { type: 'Text', default: "", description: 'Additional text to be announced by screen readers.' },
      marginAbove: { type: 'Text', default: "NONE", values: MARGIN_ABOVES, description: 'Space above the component.' },
      marginBelow: { type: 'Text', default: "STANDARD", values: MARGIN_ABOVES, description: 'Space below the component.' },
    },
  };
})(globalThis);
