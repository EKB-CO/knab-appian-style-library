(function (root) {
  const MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  root.StampFieldSpec = {
    documentationVersion: '26.10',
    scope: 'Stamp links are not included.',
    properties: {
      label: { type: 'Text', default: '', description: 'Text to display as the field label.' },
      labelPosition: { type: 'Text', default: 'ABOVE', values: ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'], description: 'Where the label appears.' },
      instructions: { type: 'Text', default: '', description: 'Supplemental text about this field.' },
      helpTooltip: { type: 'Text', default: '', description: 'Help icon tooltip. Hidden when labelPosition is COLLAPSED.' },
      icon: { type: 'Text', default: '', description: 'Standard icon key (case-insensitive, e.g. "BELL"). Ignored when text is set.' },
      text: { type: 'Text', default: '', description: 'Short text shown instead of an icon.' },
      backgroundColor: { type: 'Text', default: 'ACCENT', custom: 'hex', values: ['ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY', 'TRANSPARENT'], description: 'Stamp background, or a hex color.' },
      contentColor: { type: 'Text', default: 'STANDARD', custom: 'hex', values: ['STANDARD', 'ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'], description: 'Icon or text color, or a hex color. STANDARD contrasts with the background.' },
      size: { type: 'Text', default: 'MEDIUM', values: ['EXTRA_TINY', 'TINY', 'SMALL', 'MEDIUM', 'LARGE'], description: 'Stamp size.' },
      shape: { type: 'Text', default: 'ROUNDED', values: ['ROUNDED', 'SEMI_ROUNDED', 'SQUARED'], description: 'Stamp shape.' },
      align: { type: 'Text', default: 'START', values: ['START', 'CENTER', 'END'], description: 'Horizontal alignment of the stamp.' },
      tooltip: { type: 'Text', default: '', description: 'Text shown on hover.' },
      accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the field is displayed.' },
      marginAbove: { type: 'Text', default: 'NONE', values: MARGINS, description: 'Space above the field.' },
      marginBelow: { type: 'Text', default: 'STANDARD', values: MARGINS, description: 'Space below the field.' },
    },
  };
})(globalThis);
