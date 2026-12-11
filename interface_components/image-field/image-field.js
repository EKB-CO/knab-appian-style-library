/*
 * a!imageField analog.
 * createImageField(input, adapters) returns { element, properties, update(patch) }.
 * adapters.imageResolver(image) returns a URL string for a!documentImage and a!userImage objects.
 * a!webImage source is used directly without a resolver.
 * Load shared/appian-links.js, shared/appian-shared.js and interface_components/image-field/properties.js before image-field.js.
 */
(function (root) {
  'use strict';
  const spec = root.ImageFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and interface_components/image-field/properties.js before image-field.js');
  const { make, kebab } = Shared;
  let nextId = 0;

  /** Normalise images input to a flat array of plain image objects. */
  function toImageArray(images) {
    if (images == null) return [];
    return Array.isArray(images) ? images : [images];
  }

  /**
   * Resolve a single image object to { src, alt, caption }.
   * Returns null when showWhen is false or the image type is unknown.
   */
  function resolveImage(image, imageResolver) {
    if (!image || typeof image !== 'object') return null;
    if (image.showWhen === false) return null;
    const alt = typeof image.altText === 'string' ? image.altText : '';
    const caption = typeof image.caption === 'string' ? image.caption : '';
    if (image.type === 'webImage') {
      const src = typeof image.source === 'string' ? image.source : '';
      return { src, alt, caption };
    }
    if ((image.type === 'documentImage' || image.type === 'userImage') && typeof imageResolver === 'function') {
      const src = imageResolver(image);
      return { src: typeof src === 'string' ? src : '', alt, caption };
    }
    return null;
  }

  function createImageField(input = {}, adapters = {}) {
    const id = `imf-${++nextId}`;
    const element = make('div', 'af-field imf-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'image-field');
      api.properties = p;
      element.hidden = !p.showWhen;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      element.dataset.size = p.size;
      element.dataset.style = p.style;
      if (p.align) element.dataset.align = p.align; else delete element.dataset.align;
      if (!p.showWhen) { element.replaceChildren(); return api; }

      const images = toImageArray(p.images);
      const resolved = images.map((img) => resolveImage(img, adapters.imageResolver)).filter(Boolean);

      const container = make('div', 'imf-images');
      for (const img of resolved) {
        const imgEl = make('img', 'imf-img');
        imgEl.src = img.src;
        imgEl.alt = img.alt;
        if (img.caption) imgEl.title = img.caption;
        container.append(imgEl);
      }

      const describedBy = [];
      if (p.accessibilityText) describedBy.push(`${id}-description`);

      const { labelId } = Shared.renderField(element, id, p, container);
      if (labelId || describedBy.length) {
        element.setAttribute('role', 'group');
        if (labelId) element.setAttribute('aria-labelledby', labelId);
        if (describedBy.length) element.setAttribute('aria-describedby', describedBy.join(' '));
      } else {
        for (const name of ['role', 'aria-labelledby', 'aria-describedby']) element.removeAttribute(name);
      }

      return api;
    }

    update(input);
    return api;
  }

  root.AppianImageField = { spec, createImageField };
})(globalThis);
