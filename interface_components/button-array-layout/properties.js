(function (root) {
  const MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  root.ButtonArrayLayoutSpec = {
    documentationVersion: '26.10',
    scope: 'Buttons fire a click event and call saveInto(value). Form submission, confirmation dialogs, validation and loadingIndicator are not included.',
    properties: {
      buttons: { type: 'Any', default: [], description: 'Array of button objects (a!buttonWidget properties) or Nodes.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the layout is displayed.' },
      align: { type: 'Text', default: 'END', values: ['START', 'CENTER', 'END'], description: 'Horizontal alignment of the buttons.' },
      marginBelow: { type: 'Text', default: 'STANDARD', values: MARGINS, description: 'Space below the layout.' },
      accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
      marginAbove: { type: 'Text', default: 'NONE', values: MARGINS, description: 'Space above the layout.' },
    },
    button: {
      properties: {
        label: { type: 'Text', default: '', description: 'Button text. Shown uppercase.' },
        style: { type: 'Text', default: 'OUTLINE', values: ['SOLID', 'OUTLINE', 'GHOST', 'LINK'], description: 'Button style.' },
        color: { type: 'Text', default: 'ACCENT', custom: 'hex', values: ['ACCENT', 'SECONDARY', 'NEGATIVE'], description: 'Button color, or a hex color.' },
        size: { type: 'Text', default: 'STANDARD', values: ['SMALL', 'STANDARD', 'LARGE'], description: 'Button size.' },
        width: { type: 'Text', default: 'MINIMIZE', values: ['MINIMIZE', 'FILL'], description: 'MINIMIZE fits the label; FILL takes the full width.' },
        icon: { type: 'Text', default: '', description: 'Standard icon key shown with the label (lowercase, e.g. "plus").' },
        iconPosition: { type: 'Text', default: 'START', values: ['START', 'END'], description: 'Icon position relative to the label.' },
        disabled: { type: 'Boolean', default: false, description: 'Whether the button is disabled.' },
        tooltip: { type: 'Text', default: '', description: 'Text shown on hover.' },
        accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
        showWhen: { type: 'Boolean', default: true, description: 'Whether the button is displayed.' },
        value: { type: 'Any', default: null, description: 'Value passed to saveInto and the click event.' },
        saveInto: { type: 'Any', default: null, description: 'Function called with value when the button is clicked.' },
      },
    },
  };
})(globalThis);
