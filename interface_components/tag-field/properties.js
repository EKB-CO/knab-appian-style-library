(function (root) {
  const MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  const COLORS = ['ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'];
  root.TagFieldSpec = {
    documentationVersion: '26.10',
    scope: 'Tag links are not included.',
    properties: {
      label: { type: 'Text', default: '', description: 'Text to display as the field label.' },
      labelPosition: { type: 'Text', default: 'ABOVE', values: ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'], description: 'Where the label appears.' },
      instructions: { type: 'Text', default: '', description: 'Supplemental text about this field.' },
      helpTooltip: { type: 'Text', default: '', description: 'Help icon tooltip. Hidden when labelPosition is COLLAPSED.' },
      tags: { type: 'Any', default: [], description: 'Array of tag objects { text, backgroundColor, textColor, tooltip, showWhen } (a!tagItem).' },
      align: { type: 'Text', default: 'START', values: ['START', 'CENTER', 'END'], description: 'Horizontal alignment of the tags.' },
      size: { type: 'Text', default: 'STANDARD', values: ['SMALL', 'STANDARD'], description: 'Tag size.' },
      accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the field is displayed.' },
      marginAbove: { type: 'Text', default: 'NONE', values: MARGINS, description: 'Space above the field.' },
      marginBelow: { type: 'Text', default: 'STANDARD', values: MARGINS, description: 'Space below the field.' },
    },
    tag: {
      properties: {
        text: { type: 'Any', default: '', description: 'Tag text (Text or Number).' },
        backgroundColor: { type: 'Text', default: 'SECONDARY', custom: 'hex', values: COLORS, description: 'Tag background, or a hex color.' },
        textColor: { type: 'Text', default: null, custom: 'hex', values: [], description: 'Hex text color. Omit to use black or white for contrast with the background.' },
        tooltip: { type: 'Text', default: '', description: 'Text shown on hover. Defaults to the tag text.' },
        showWhen: { type: 'Boolean', default: true, description: 'Whether the tag is displayed.' },
      },
    },
  };
})(globalThis);
