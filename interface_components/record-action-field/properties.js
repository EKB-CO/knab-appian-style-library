(function (root) {
  root.RecordActionFieldSpec = {
    documentationVersion: '26.10',
    scope: 'Client-side actions: each item is a button that fires an event; no record type, security or action dialog. Styles TOOLBAR and SIDEBAR only. label, icon and description are library-only item properties (Appian reads them from the record action).',
    properties: {
      actions: { type: 'Any', default: [], description: 'Array of action objects { action, identifier, label, icon, description } (a!recordActionItem).' },
      style: { type: 'Text', default: 'TOOLBAR', values: ['TOOLBAR', 'SIDEBAR'], description: 'TOOLBAR: inline buttons. SIDEBAR: full-width stacked buttons (max 400px).' },
      display: { type: 'Text', default: 'LABEL_AND_ICON', values: ['LABEL_AND_ICON', 'LABEL', 'ICON'], description: 'What each action shows.' },
      align: { type: 'Text', default: 'START', values: ['START', 'CENTER', 'END'], description: 'Horizontal alignment of the actions.' },
      accessibilityText: { type: 'Text', default: '', description: 'Additional text announced by screen readers.' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the field is displayed.' },
    },
    action: {
      properties: {
        action: { type: 'Any', default: null, description: 'Action key passed in the raf:action event.' },
        identifier: { type: 'Any', default: null, description: 'Record identifier passed in the raf:action event.' },
        label: { type: 'Text', default: '', description: 'Action name (library-only).' },
        icon: { type: 'Text', default: '', description: 'Standard icon key (library-only).' },
        description: { type: 'Text', default: '', description: 'Action description, announced after the label (library-only).' },
      },
    },
  };
})(globalThis);
