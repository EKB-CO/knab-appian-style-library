(function (root) {
  'use strict';
  const HEIGHTS = ["EXTRA_SHORT","SHORT","SHORT_PLUS","MEDIUM","MEDIUM_PLUS","TALL","TALL_PLUS","EXTRA_TALL","AUTO"];
  const MARGIN_BELOWS = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"];
  const BACKGROUND_MEDIA_POSITION_HORIZONTALS = ["LEFT","CENTER","RIGHT"];
  const BACKGROUND_MEDIA_POSITION_VERTICALS = ["TOP","MIDDLE","BOTTOM"];

  root.BillboardLayoutSpec = {
    documentationVersion: '26.10',
    scope: 'backgroundMedia (image/video) is passed as Any Type; overlay sub-components (a!fullOverlay, a!columnOverlay, a!barOverlay) are projected as ng-content.',
    properties: {
      backgroundMedia: { type: 'Any Type', default: null, description: 'Background content (document image, user image, web image, or web video). Takes priority over backgroundColor.' },
      backgroundColor: { type: 'Text', default: "#f0f0f0", custom: 'hex', description: 'Background color as a hex code with optional 2-digit alpha (e.g. #f0f0f0, #f0f0f0ff).' },
      showWhen: { type: 'Boolean', default: true, description: 'Whether the layout is displayed.' },
      height: { type: 'Text', default: "MEDIUM", values: HEIGHTS, description: 'Layout height. AUTO renders as MEDIUM when no background media is set.' },
      marginBelow: { type: 'Text', default: "STANDARD", values: MARGIN_BELOWS, description: 'Space below the layout.' },
      overlay: { type: 'Any Type', default: null, description: 'Overlay configuration: a!fullOverlay, a!columnOverlay, or a!barOverlay.' },
      accessibilityText: { type: 'Text', default: "", description: 'Additional text announced by screen readers.' },
      marginAbove: { type: 'Text', default: "NONE", values: MARGIN_BELOWS, description: 'Space above the layout.' },
      backgroundMediaPositionHorizontal: { type: 'Text', default: "CENTER", values: BACKGROUND_MEDIA_POSITION_HORIZONTALS, description: 'Horizontal alignment of the background media.' },
      backgroundMediaPositionVertical: { type: 'Text', default: "MIDDLE", values: BACKGROUND_MEDIA_POSITION_VERTICALS, description: 'Vertical alignment of the background media.' },
    },
  };
})(globalThis);
