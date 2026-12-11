(function (root) {
  'use strict';
  const LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"];
  const SIZES = ["ICON","ICON_PLUS","TINY","EXTRA_SMALL","SMALL","SMALL_PLUS","MEDIUM","MEDIUM_PLUS","LARGE","LARGE_PLUS","EXTRA_LARGE","FIT","GALLERY"];
  const STYLES = ["STANDARD","AVATAR"];
  const ALIGNS = ["START","CENTER","END"];
  const MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"];

  root.ImageFieldSpec = {
    documentationVersion: '26.10',
    scope: 'Display-only component. saveInto is not applicable; this component does not emit value changes.',
    properties: {
      label: { type: 'Text', default: "", description: 'Text to display as the field label.' },
      labelPosition: { type: 'Text', default: "ABOVE", values: LABEL_POSITIONS, description: 'Label placement.' },
      instructions: { type: 'Text', default: "", description: 'Supplemental text about this field.' },
      helpTooltip: { type: 'Text', default: "", description: 'Help icon tooltip. Hidden when labelPosition is COLLAPSED.' },
      images: { type: 'Any Type', default: null, description: 'Array of a!webImage(), a!userImage(), or a!documentImage().' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the field is displayed.' },
      size: { type: 'Text', default: "MEDIUM", values: SIZES, description: 'Determines how the images are sized.' },
      isThumbnail: { type: 'Boolean', default: false, description: 'Whether images can be enlarged when clicked.' },
      style: { type: 'Text', default: "STANDARD", values: STYLES, description: 'AVATAR crops images into circles; STANDARD preserves natural aspect ratio.' },
      align: { type: 'Text', default: "START", values: ALIGNS, description: 'Determines alignment of the image(s).' },
      accessibilityText: { type: 'Text', default: "", description: 'Additional text announced by screen readers.' },
      marginAbove: { type: 'Text', default: "NONE", values: MARGIN_ABOVES, description: 'Space above the field.' },
      marginBelow: { type: 'Text', default: "STANDARD", values: MARGIN_ABOVES, description: 'Space below the field.' },
    },
  };
})(globalThis);
