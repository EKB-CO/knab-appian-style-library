/*
 * a!columnsLayout / a!columnLayout analog.
 * createColumnsLayout(input, adapters) returns { element, properties, update(patch) }.
 * `columns` is an array of { contents, width, showWhen } objects (a!columnLayout).
 */
(function (root) {
  const spec = root.ColumnsLayoutSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and columns-layout/properties.js before columns-layout.js');
  const { make, kebab } = Shared;
  const columnSpec = { properties: spec.column.properties };

  function normalize(input) {
    const value = { ...input };
    if (typeof value.stackWhen === 'string') value.stackWhen = [value.stackWhen];
    const p = Shared.normalizeProps(spec, value, 'columns layout');
    if (p.stackWhen.includes('NEVER') && p.stackWhen.length > 1) throw new TypeError('stackWhen NEVER cannot be combined with other values');
    const columns = p.columns === null ? [] : Array.isArray(p.columns) ? p.columns : [p.columns];
    p.columns = columns.map((column) => Shared.normalizeProps(columnSpec, column, 'column layout'));
    return p;
  }

  function createColumnsLayout(input = {}, adapters = {}) {
    const element = make('div', 'col-layout');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = normalize({ ...(api.properties || {}), ...patch });
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.alignVertical = p.alignVertical;
      element.dataset.spacing = p.spacing;
      element.dataset.showDividers = String(p.showDividers);
      for (const name of Object.keys(element.dataset)) if (name.startsWith('stack')) delete element.dataset[name];
      for (const width of p.stackWhen) if (width !== 'NEVER') element.setAttribute(`data-stack-${kebab(width)}`, '');
      element.style.setProperty('--col-margin-above', `var(--col-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--col-margin-below', `var(--col-space-${kebab(p.marginBelow)})`);
      element.replaceChildren();
      if (p.showWhen) {
        for (const column of p.columns) {
          if (!column.showWhen) continue;
          const node = make('div', 'col-column');
          node.dataset.width = column.width;
          const inner = make('div', 'col-inner');
          Shared.append(inner, column.contents, adapters);
          node.append(inner);
          element.append(node);
        }
      }
      return api;
    }

    update(input);
    return api;
  }

  root.AppianColumnsLayout = { spec, createColumnsLayout };
})(globalThis);
