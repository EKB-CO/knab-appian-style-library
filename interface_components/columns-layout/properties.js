(function (root) {
  const MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  const RELATIVE = ['1X', '2X', '3X', '4X', '5X', '6X', '7X', '8X', '9X', '10X'];
  root.ColumnsLayoutSpec = {
    documentationVersion: '26.10',
    properties: {
      columns: { type: 'Any', default: [], description: 'Array of column objects { contents, width, showWhen } (a!columnLayout).' },
      alignVertical: { type: 'Text', default: 'TOP', values: ['TOP', 'MIDDLE', 'BOTTOM'], description: 'Vertical alignment of column contents.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the layout is displayed.' },
      marginBelow: { type: 'Text', default: 'STANDARD', values: MARGINS, description: 'Space below the layout.' },
      stackWhen: { type: 'Text list', default: ['PHONE'], values: ['PHONE', 'TABLET_PORTRAIT', 'TABLET_LANDSCAPE', 'DESKTOP_NARROW', 'DESKTOP', 'DESKTOP_WIDE', 'NEVER'], description: 'Page widths at which columns stack vertically.' },
      showDividers: { type: 'Boolean', default: false, description: 'Whether dividers appear between columns.' },
      spacing: { type: 'Text', default: 'STANDARD', values: ['STANDARD', 'NONE', 'DENSE', 'SPARSE'], description: 'Space between columns.' },
      marginAbove: { type: 'Text', default: 'NONE', values: MARGINS, description: 'Space above the layout.' },
    },
    column: {
      properties: {
        contents: { type: 'Any', default: [], description: 'Components to display in the column.' },
        width: { type: 'Text', default: 'AUTO', values: ['AUTO', 'EXTRA_NARROW', 'NARROW', 'NARROW_PLUS', 'MEDIUM', 'MEDIUM_PLUS', 'WIDE', 'WIDE_PLUS', 'EXTRA_WIDE', ...RELATIVE], description: 'Fixed width, or relative width 1X–10X. AUTO shares space equally (same as 1X).' },
        showWhen: { type: 'Boolean', default: true, description: 'Whether the column is displayed.' },
      },
    },
  };
})(globalThis);
