(function (root) {
  root.HeaderContentLayoutSpec = {
    documentationVersion: '26.10',
    properties: {
      header: { type: 'Any', default: null, description: 'Header content, typically a billboard or card layout.' },
      contents: { type: 'Any', default: [], description: 'Components to display below the header.' },
      contentsWidth: { type: 'Text', default: 'FULL', values: ['EXTRA_NARROW', 'NARROW', 'MEDIUM', 'WIDE', 'EXTRA_WIDE', 'FULL'], description: 'Maximum width of the contents, centered.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the layout is displayed.' },
      backgroundColor: { type: 'Text', default: 'WHITE', custom: 'hex', values: ['WHITE', 'TRANSPARENT', 'CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'], description: 'Background color, or a hex color.' },
      contentsPadding: { type: 'Text', default: 'STANDARD', values: ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'], description: 'Space around the contents.' },
      isHeaderFixed: { type: 'Boolean', default: false, description: 'Whether the header stays visible while the contents scroll.' },
      footer: { type: 'Any', default: null, description: 'Footer content, anchored to the bottom of the layout.' },
    },
  };
})(globalThis);
