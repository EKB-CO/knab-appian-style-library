/*
 * HTML/CSS conversion of the Appian interface AD_test_section_layout
 * (_a-0000f0c2-ac45-8000-a1d3-011c48011c48_8944002, version 8), built only from the Style library.
 */
(function () {
  'use strict';
  const { createSectionLayout } = window.AppianStyleLibrary;
  const { createCardLayout } = window.AppianCardLayout;
  const { createHeaderContentLayout } = window.AppianHeaderContentLayout;
  const { createRichTextDisplayField, richTextItem, richTextIcon } = window.AppianRichText;

  const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';
  const NEWLINE = '\n'; // char(10)

  const card = createCardLayout({
    contents: [
      createRichTextDisplayField({
        value: [
          richTextItem({ text: LOREM, size: 'MEDIUM_PLUS', color: 'STANDARD' }),
          NEWLINE,
          richTextItem({ text: LOREM, size: 'SMALL', color: 'WARN', style: 'STRONG' })
        ]
      }).element
    ],
    height: 'TALL',
    style: 'INFO',
    showShadow: true,
    shape: 'ROUNDED',
    decorativeBarPosition: 'START'
  });

  const richText = createRichTextDisplayField({
    label: 'Label of Rich Text',
    labelPosition: 'ABOVE',
    helpTooltip: 'It is a Help Tooltip',
    instructions: 'Here are the instructions.',
    value: [
      richTextItem({ text: LOREM, size: 'MEDIUM', color: 'POSITIVE' }),
      NEWLINE,
      richTextItem({ text: LOREM, size: 'SMALL', color: 'NEGATIVE', style: 'EMPHASIS' }),
      NEWLINE,
      richTextIcon({ icon: 'file-pdf' }),
      NEWLINE,
      richTextIcon({ icon: 'file-pdf', size: 'LARGE_PLUS', color: 'WARN' })
    ],
    tooltip: 'Tooltip',
    marginAbove: 'LESS'
  });

  const section = createSectionLayout({
    label: 'Label of Section Layout',
    contents: [richText.element],
    marginBelow: 'MORE',
    labelFontWeight: 'SEMI_BOLD',
    labelIcon: 'address-book',
    iconAltText: 'Alt. text',
    divider: 'BELOW',
    dividerWeight: 'MEDIUM'
  });

  const layout = createHeaderContentLayout({ header: [card.element], contents: [section.element] });

  document.getElementById('app').append(layout.element);
})();
