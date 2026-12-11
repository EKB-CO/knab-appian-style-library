(function (root) {
  const MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  const RELATIVE = ['1X', '2X', '3X', '4X', '5X', '6X', '7X', '8X', '9X', '10X'];
  root.SideBySideLayoutSpec = {
    documentationVersion: '26.10',
    properties: {
      items: { type: 'Any', default: [], description: 'Array of item objects { item, width, showWhen } (a!sideBySideItem).' },
      alignVertical: { type: 'Text', default: 'TOP', values: ['TOP', 'MIDDLE', 'BOTTOM'], description: 'Vertical alignment of the items.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the layout is displayed.' },
      spacing: { type: 'Text', default: 'STANDARD', values: ['STANDARD', 'NONE', 'DENSE', 'SPARSE'], description: 'Space between items.' },
      marginAbove: { type: 'Text', default: 'NONE', values: MARGINS, description: 'Space above the layout.' },
      marginBelow: { type: 'Text', default: 'STANDARD', values: MARGINS, description: 'Space below the layout.' },
      stackWhen: { type: 'Text list', default: ['NEVER'], values: ['PHONE', 'TABLET_PORTRAIT', 'TABLET_LANDSCAPE', 'DESKTOP_NARROW', 'DESKTOP', 'DESKTOP_WIDE', 'NEVER'], description: 'Page widths at which items stack vertically.' },
    },
    item: {
      properties: {
        item: { type: 'Any', default: null, description: 'Component to display (a field).' },
        width: { type: 'Text', default: 'AUTO', values: ['AUTO', 'MINIMIZE', ...RELATIVE], description: 'AUTO shares space equally; MINIMIZE takes only the width it needs; 1X–10X are relative widths.' },
        showWhen: { type: 'Boolean', default: true, description: 'Whether the item is displayed.' },
      },
    },
  };
})(globalThis);
