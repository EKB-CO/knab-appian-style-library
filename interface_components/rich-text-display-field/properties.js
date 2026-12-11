/*
 * Appian 26.10 a!richTextDisplayField contract and its value components
 * (a!richTextItem, a!richTextBulletedList, a!richTextNumberedList, a!richTextListItem,
 * a!richTextImage). a!richTextIcon is defined by icons/icons-data.js (AppianIconSpec).
 * Keep angular/rich-text-display-field.types.ts in sync; its spec fails when they drift.
 */
(function (root) {
  'use strict';
  const margins = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'];
  const sizes = ['SMALL', 'STANDARD', 'MEDIUM', 'MEDIUM_PLUS', 'LARGE', 'LARGE_PLUS', 'EXTRA_LARGE'];
  const colors = ['STANDARD', 'ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'];
  const listItems = 'Text, a!richTextItem or a!richTextListItem, or a list of them. A null entry renders an empty list item. Null or an empty list displays no list.';

  const properties = {
    label: { type: 'Text', default: '', description: 'Text to display as the field label.' },
    labelPosition: { type: 'Text', default: 'ABOVE', values: ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'], description: 'ADJACENT and JUSTIFIED place the label beside the value. COLLAPSED hides the label visually; screen readers still read it.' },
    instructions: { type: 'Text', default: '', description: 'Supplemental text shown below the value.' },
    align: { type: 'Text', default: null, values: ['LEFT', 'CENTER', 'RIGHT'], description: 'Alignment of paragraphs. Does not apply to lists. Null follows the text direction (left).' },
    value: { type: 'Any Type', default: null, description: 'Text, a!richTextItem, a!richTextIcon, a!richTextImage, a!richTextBulletedList, a!richTextNumberedList, or a list of them. char(10) ("\\n") starts a new paragraph. Null shows only the label and instructions.' },
    helpTooltip: { type: 'Text', default: '', description: 'Help icon next to the label. Maximum 500 characters. Not shown when labelPosition is COLLAPSED.' },
    accessibilityText: { type: 'Text', default: '', description: 'Additional text read by screen readers only.' },
    showWhen: { type: 'Boolean', default: true, description: 'False hides the field and does not evaluate a lazy value.' },
    preventWrapping: { type: 'Boolean', default: false, description: 'Truncates each paragraph and list item to one line. Hovering truncated text shows it in full.' },
    tooltip: { type: 'Text', default: '', description: 'Text shown when the pointer is over the value.' },
    marginAbove: { type: 'Text', default: 'NONE', values: margins, description: 'Space above the field.' },
    marginBelow: { type: 'Text', default: 'STANDARD', values: margins, description: 'Space below the field.' }
  };

  const richTextItem = {
    text: { type: 'Any Type', default: null, description: 'Text, a!richTextItem, a!richTextIcon or a!richTextImage, or a list of them. Nested items combine their styles. Lists are not allowed. Null displays nothing.' },
    style: { type: 'List of Text', default: null, values: ['LIGHT', 'PLAIN', 'SEMI_BOLD', 'STRONG', 'EMPHASIS', 'UNDERLINE', 'STRIKETHROUGH'], description: 'One or more styles. With several weights (LIGHT 300, PLAIN 400, SEMI_BOLD 600, STRONG 700) the heaviest wins.' },
    size: { type: 'Text', default: 'STANDARD', values: sizes, description: 'Text size. When omitted, nested text keeps the size of its parent item.' },
    color: { type: 'Text', default: 'STANDARD', values: colors, custom: 'hex', description: 'Theme color or #RGB / #RRGGBB. SECONDARY without a weight style renders LIGHT. When omitted, nested text keeps the color of its parent item.' },
    link: { type: 'Any Type', default: null, description: 'URL string or { uri, openLinkIn } (a!safeLink), { dynamic: "key" } or a function (a!dynamicLink). Only http(s), mailto, tel and relative URLs are allowed.' },
    linkStyle: { type: 'Text', default: 'INLINE', values: ['INLINE', 'STANDALONE'], description: 'INLINE links are underlined. STANDALONE links are underlined on hover only.' },
    showWhen: { type: 'Boolean', default: true, description: 'False omits the item.' }
  };

  const richTextBulletedList = {
    items: { type: 'Any Type', default: null, description: listItems },
    showWhen: { type: 'Boolean', default: true, description: 'False omits the list.' }
  };

  const richTextNumberedList = {
    items: { type: 'Any Type', default: null, description: `${listItems} Levels number 1, 2, 3 → a, b, c → i, ii, iii, then repeat.` },
    showWhen: { type: 'Boolean', default: true, description: 'False omits the list.' }
  };

  const richTextListItem = {
    text: { type: 'Any Type', default: null, description: 'Text or a!richTextItem, or a list of them.' },
    nestedList: { type: 'Any Type', default: null, description: 'a!richTextBulletedList or a!richTextNumberedList shown below the text. It can differ from the parent list type.' },
    showWhen: { type: 'Boolean', default: true, description: 'False omits the list item.' }
  };

  const richTextImage = {
    image: { type: 'Image', default: null, description: 'Required. a!webImage(source, altText, caption), a!documentImage(document, altText, caption) or a!userImage(user, altText, caption). Displays icon-sized, inline with the text.' },
    showWhen: { type: 'Boolean', default: true, description: 'False omits the image.' }
  };

  root.RichTextDisplayFieldSpec = {
    documentationVersion: '26.10',
    source: 'https://docs.appian.com/suite/help/26.10/Rich_Text_Component.html',
    properties,
    richTextItem,
    richTextBulletedList,
    richTextNumberedList,
    richTextListItem,
    richTextImage,
    fontWeights: { LIGHT: 300, PLAIN: 400, SEMI_BOLD: 600, STRONG: 700 },
    numberedListMarkers: ['decimal', 'lower-alpha', 'lower-roman'],
    bulletedListMarkers: ['disc', 'circle', 'square'],
    openLinkIn: ['SAME_TAB', 'NEW_TAB'],
    helpTooltipMaxLength: 500
  };
})(globalThis);
