(function (root) {
  'use strict';
  const margins = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  const properties = {
    label: { type: 'Text', default: '', description: 'Optional section title.' },
    contents: { type: 'Any Type', default: null, description: 'DOM nodes, text, arrays, or a lazy function returning these. No HTML strings are interpreted.' },
    validations: { type: 'List of Variant', default: [], description: 'Messages, { message } objects, or a lazy function returning these. Nested section errors also appear above their ancestors.' },
    validationGroup: { type: 'Text', default: '', description: 'No spaces. Defer own validations until validateGroup(root, matchingGroup) is called.' },
    isCollapsible: { type: 'Boolean', default: false, description: 'Enables keyboard-accessible expand/collapse when a label exists and no validations are active.' },
    isInitiallyCollapsed: { type: 'Boolean', default: false, description: 'Initial state only; ignored if not collapsible or validations exist.' },
    showWhen: { type: 'Boolean', default: true, description: 'False hides the layout and skips contents and validation evaluation.' },
    divider: { type: 'Text', default: 'NONE', values: ['NONE', 'ABOVE', 'BELOW'], description: 'ABOVE: line at the top of the section. BELOW: line under the section contents.' },
    marginBelow: { type: 'Text', default: 'STANDARD', values: margins, description: 'Space after the section.' },
    accessibilityText: { type: 'Text', default: '', description: 'Screen-reader-only section description.' },
    labelIcon: { type: 'Text', default: '', description: 'Appian/Font Awesome icon identifier; free icons supplied locally. An iconResolver can supply other catalogs.' },
    iconAltText: { type: 'Text', default: '', description: 'Accessible icon text; an empty value makes the icon decorative.' },
    labelSize: { type: 'Text', default: 'MEDIUM', values: ['LARGE_PLUS', 'LARGE', 'MEDIUM_PLUS', 'MEDIUM', 'SMALL', 'EXTRA_SMALL'], description: 'Visual heading size, independent of heading tag.' },
    labelHeadingTag: { type: 'Text', default: null, values: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'], description: 'Omit for size-derived heading semantics. Does not change visual size.' },
    labelColor: { type: 'Text', default: 'ACCENT', values: ['ACCENT', 'STANDARD', 'POSITIVE', 'NEGATIVE', 'SECONDARY'], custom: 'hex', description: 'Theme color token or #RGB / #RRGGBB.' },
    dividerColor: { type: 'Text', default: 'SECONDARY', values: ['SECONDARY', 'STANDARD', 'ACCENT'], custom: 'hex-alpha', description: 'Theme token or #RGB / #RGBA / #RRGGBB / #RRGGBBAA.' },
    dividerWeight: { type: 'Text', default: 'THIN', values: ['THIN', 'MEDIUM', 'THICK'], description: 'Divider thickness.' },
    marginAbove: { type: 'Text', default: 'NONE', values: margins, description: 'Space before the section.' },
    labelFontWeight: { type: 'Text', default: null, values: ['LIGHT', 'REGULAR', 'SEMI_BOLD', 'BOLD'], description: 'Omit for BOLD at MEDIUM / EXTRA_SMALL; SEMI_BOLD at other sizes.' }
  };
  const headingTags = { LARGE_PLUS: 'H1', LARGE: 'H1', MEDIUM_PLUS: 'H2', MEDIUM: 'H2', SMALL: 'H3', EXTRA_SMALL: 'H4' };
  root.SectionLayoutSpec = { properties, headingTags, documentationVersion: '26.10' };
})(globalThis);