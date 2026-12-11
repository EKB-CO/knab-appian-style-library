/*
 * a!sideBySideLayout / a!sideBySideItem analog.
 * createSideBySideLayout(input, adapters) returns { element, properties, update(patch) }.
 * `items` is an array of { item, width, showWhen } objects (a!sideBySideItem).
 */
(function (root) {
  const spec = root.SideBySideLayoutSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and side-by-side-layout/properties.js before side-by-side-layout.js');
  const { make, kebab } = Shared;
  const itemSpec = { properties: spec.item.properties };

  function normalize(input) {
    const value = { ...input };
    if (typeof value.stackWhen === 'string') value.stackWhen = [value.stackWhen];
    const p = Shared.normalizeProps(spec, value, 'side by side layout');
    if (p.stackWhen.includes('NEVER') && p.stackWhen.length > 1) throw new TypeError('stackWhen NEVER cannot be combined with other values');
    const items = p.items === null ? [] : Array.isArray(p.items) ? p.items : [p.items];
    p.items = items.map((item) => Shared.normalizeProps(itemSpec, item, 'side by side item'));
    return p;
  }

  function createSideBySideLayout(input = {}, adapters = {}) {
    const element = make('div', 'sbs-layout');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = normalize({ ...(api.properties || {}), ...patch });
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.alignVertical = p.alignVertical;
      element.dataset.spacing = p.spacing;
      for (const name of Object.keys(element.dataset)) if (name.startsWith('stack')) delete element.dataset[name];
      for (const width of p.stackWhen) if (width !== 'NEVER') element.setAttribute(`data-stack-${kebab(width)}`, '');
      element.style.setProperty('--sbs-margin-above', `var(--sbs-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--sbs-margin-below', `var(--sbs-space-${kebab(p.marginBelow)})`);
      element.replaceChildren();
      if (p.showWhen) {
        for (const item of p.items) {
          if (!item.showWhen) continue;
          const node = make('div', 'sbs-item');
          node.dataset.width = item.width;
          Shared.append(node, item.item, adapters);
          element.append(node);
        }
      }
      return api;
    }

    update(input);
    return api;
  }

  root.AppianSideBySideLayout = { spec, createSideBySideLayout };
})(globalThis);
