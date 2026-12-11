/*
 * a!billboardLayout analog.
 * createBillboardLayout(input, adapters) returns { element, properties, update(patch) }.
 * The overlay contents are passed via input.overlay (Any Type — a!fullOverlay, a!columnOverlay,
 * or a!barOverlay); they are appended into the .bbl-overlay child element.
 * Load shared/appian-links.js, shared/appian-shared.js and
 * interface_components/billboard-layout/properties.js before billboard-layout.js.
 */
(function (root) {
  'use strict';
  const spec = root.BillboardLayoutSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and interface_components/billboard-layout/properties.js before billboard-layout.js');
  const { make, isHex, kebab } = Shared;
  let nextId = 0;

  function createBillboardLayout(input = {}, adapters = {}) {
    const id = `bbl-${++nextId}`;
    const element   = make('div', 'bbl-layout');
    const bg        = make('div', 'bbl-bg');
    bg.setAttribute('aria-hidden', 'true');
    const overlay    = make('div', 'bbl-overlay');
    const description = make('span', 'bbl-sr-only');
    description.id  = `${id}-description`;
    element.append(bg, overlay, description);
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'billboard layout');
      api.properties = p;

      element.hidden = !p.showWhen;
      if (!p.showWhen) { overlay.replaceChildren(); return api; }

      // Height and background-media position
      element.dataset.height  = p.height;
      element.dataset.bgPosH  = p.backgroundMediaPositionHorizontal;
      element.dataset.bgPosV  = p.backgroundMediaPositionVertical;

      // Background color (hex value sets the CSS token; non-hex falls back to the token default)
      element.style.setProperty('--bbl-bg', isHex(p.backgroundColor) ? p.backgroundColor : '');

      // Background media: a!webImage source → --bbl-bg-image CSS token
      const media = p.backgroundMedia;
      const bgSrc = typeof media === 'string' ? media
                  : (media != null && typeof media.source === 'string') ? media.source : null;
      element.style.setProperty('--bbl-bg-image', bgSrc ? `url(${bgSrc})` : 'none');

      // Margins
      element.style.setProperty('--bbl-margin-above', `var(--bbl-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--bbl-margin-below', `var(--bbl-space-${kebab(p.marginBelow)})`);

      // Overlay contents (a!fullOverlay, a!columnOverlay, a!barOverlay rendered as children)
      overlay.replaceChildren();
      Shared.append(overlay, p.overlay, adapters);

      // Accessibility description
      description.textContent = p.accessibilityText;
      if (p.accessibilityText) element.setAttribute('aria-describedby', description.id);
      else element.removeAttribute('aria-describedby');

      return api;
    }

    update(input);
    return api;
  }

  root.AppianBillboardLayout = { spec, createBillboardLayout };
})(globalThis);
