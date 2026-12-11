(function (root) {
  const SPACING = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  root.CardLayoutSpec = {
    documentationVersion: '26.10',
    properties: {
      contents: { type: 'Any', default: [], description: 'Components to display in the card (Nodes, text, arrays or functions).' },
      link: { type: 'Any', default: null, description: 'Link object that makes the whole card a link (safeLink, dynamicLink, recordLink, …).' },
      height: { type: 'Text', default: 'AUTO', values: ['AUTO', 'EXTRA_SHORT', 'SHORT', 'SHORT_PLUS', 'MEDIUM', 'MEDIUM_PLUS', 'TALL', 'TALL_PLUS', 'EXTRA_TALL'], description: 'Card height. Fixed heights scroll overflowing content.' },
      style: { type: 'Text', default: 'NONE', custom: 'hex', values: ['NONE', 'TRANSPARENT', 'STANDARD', 'ACCENT', 'SUCCESS', 'INFO', 'WARN', 'ERROR', 'CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'], description: 'Background style, or a hex color.' },
      showBorder: { type: 'Boolean', default: true, description: 'Whether the card has a border.' },
      showShadow: { type: 'Boolean', default: false, description: 'Whether the card has a shadow.' },
      tooltip: { type: 'Text', default: '', description: 'Text shown on hover.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the card is displayed.' },
      marginBelow: { type: 'Text', default: 'NONE', values: SPACING, description: 'Space below the card.' },
      accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
      padding: { type: 'Text', default: 'LESS', values: SPACING, description: 'Space between the card edge and its contents.' },
      shape: { type: 'Text', default: 'SQUARED', values: ['SQUARED', 'SEMI_ROUNDED', 'ROUNDED'], description: 'Corner shape.' },
      marginAbove: { type: 'Text', default: 'NONE', values: SPACING, description: 'Space above the card.' },
      decorativeBarPosition: { type: 'Text', default: 'NONE', values: ['NONE', 'TOP', 'BOTTOM', 'START', 'END'], description: 'Position of the decorative bar.' },
      decorativeBarColor: { type: 'Text', default: 'ACCENT', custom: 'hex', values: ['ACCENT', 'POSITIVE', 'WARN', 'NEGATIVE', 'INFO'], description: 'Decorative bar color, or a hex color.' },
      borderColor: { type: 'Text', default: 'STANDARD', custom: 'hex', values: ['STANDARD', 'ACCENT', 'POSITIVE', 'WARN', 'NEGATIVE', 'INFO'], description: 'Border color, or a hex color.' },
      borderWeight: { type: 'Text', default: 'THIN', values: ['THIN', 'MEDIUM', 'THICK'], description: 'Border width: 1px, 2px or 3px.' },
    },
  };
})(globalThis);
