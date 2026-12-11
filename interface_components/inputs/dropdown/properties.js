(function (root) {
  'use strict';
  const LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"];
  const SEARCH_DISPLAYS = ["AUTO","ON","OFF"];
  const MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"];

  root.DropdownFieldSpec = {
    documentationVersion: '26.10',
    scope: 'saveInto is not supported; use (valueChange).',
    properties: {
      label: { type: 'Text', default: "", description: 'Field label text.' },
      labelPosition: { type: 'Text', default: "ABOVE", values: LABEL_POSITIONS, description: 'Label placement.' },
      instructions: { type: 'Text', default: "", description: 'Supplemental text below the field.' },
      helpTooltip: { type: 'Text', default: "", description: 'Help icon tooltip. Hidden when labelPosition is COLLAPSED.' },
      placeholder: { type: 'Text', default: "", description: 'Text displayed when nothing is selected and value is null.' },
      choiceLabels: { type: 'List of Variant', default: [], description: 'Array of option labels for the user to select.' },
      choiceValues: { type: 'List of Variant', default: [], description: 'Array of values associated with the corresponding choice labels.' },
      value: { type: 'Any Type', default: null, description: 'Value of the choice to display as selected.' },
      required: { type: 'Boolean', default: false, description: 'Marks the field required.' },
      requiredMessage: { type: 'Text', default: "", description: 'Message shown when required and empty on save.' },
      disabled: { type: 'Boolean', default: false, description: 'Prevents all interaction.' },
      searchDisplay: { type: 'Text', default: "AUTO", values: SEARCH_DISPLAYS, description: 'Determines when the search box displays above the options.' },
      validations: { type: 'List of Variant', default: [], description: 'Validation messages to display beneath the field.' },
      validationGroup: { type: 'Text', default: "", description: 'Validation group identifier.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the field is displayed.' },
      accessibilityText: { type: 'Text', default: "", description: 'Additional text announced by screen readers.' },
      marginAbove: { type: 'Text', default: "NONE", values: MARGIN_ABOVES, description: 'Space above the field.' },
      marginBelow: { type: 'Text', default: "STANDARD", values: MARGIN_ABOVES, description: 'Space below the field.' },
    },
  };
})(globalThis);
