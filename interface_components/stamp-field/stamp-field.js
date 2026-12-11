/*
 * a!stampField analog.
 * createStampField(input) returns { element, properties, update(patch) }.
 * Icons need icons/icons-data.js, icons-svg.js and icons.js.
 */
(function (root) {
  const spec = root.StampFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and stamp-field/properties.js before stamp-field.js');
  const { make, kebab, isHex, isDarkHex } = Shared;
  let nextId = 0;

  function createStampField(input = {}) {
    const id = `sf-${++nextId}`;
    const element = make('div', 'af-field sf-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'stamp field');
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.align = p.align;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      if (!p.showWhen) { element.replaceChildren(); return api; }

      const stamp = make('div', 'sf-stamp');
      stamp.dataset.size = p.size;
      stamp.dataset.shape = p.shape;
      if (isHex(p.backgroundColor)) {
        stamp.style.setProperty('--sf-background', p.backgroundColor);
        if (!isDarkHex(p.backgroundColor)) stamp.dataset.light = '';
      } else {
        stamp.dataset.background = p.backgroundColor;
        if (p.backgroundColor === 'SECONDARY' || p.backgroundColor === 'TRANSPARENT') stamp.dataset.light = '';
      }
      if (isHex(p.contentColor)) stamp.style.setProperty('--sf-content', p.contentColor);
      else if (p.contentColor !== 'STANDARD') stamp.dataset.content = p.contentColor;
      if (p.tooltip) stamp.title = p.tooltip;

      const contents = make('div', 'sf-contents');
      if (p.text) {
        contents.append(make('span', 'sf-text', p.text));
      } else if (p.icon) {
        if (!root.AppianIcons) throw new Error('Load icons/icons.js to use stamp icons');
        contents.append(root.AppianIcons.createStandardIconSvg(p.icon.toLowerCase()));
      }
      stamp.append(contents);
      const wrapper = make('div', 'sf-wrapper');
      wrapper.append(stamp);
      Shared.renderField(element, id, p, wrapper);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianStampField = { spec, createStampField };
})(globalThis);
