(function (root) {
  root.LinkFieldSpec = {
    documentationVersion: '26.10',
    properties: {
      label: { type: 'Text', default: '', description: 'Text to display as the field label.' },
      instructions: { type: 'Text', default: '', description: 'Supplemental text about this field.' },
      links: { type: 'Any', default: [], description: 'Array of link objects: { type: "safeLink" | "dynamicLink" | "recordLink" | …, label, … }.' },
      labelPosition: { type: 'Text', default: 'ABOVE', values: ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'], description: 'Where the label appears.' },
      align: { type: 'Text', default: 'LEFT', values: ['LEFT', 'CENTER', 'RIGHT'], description: 'Alignment of the links.' },
      helpTooltip: { type: 'Text', default: '', description: 'Help icon tooltip. Hidden when labelPosition is COLLAPSED.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the field is displayed.' },
      accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
    },
  };
})(globalThis);
