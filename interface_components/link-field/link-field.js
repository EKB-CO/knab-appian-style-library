/*
 * a!linkField analog. createLinkField(input, adapters) returns { element, properties, update(patch) }.
 * Dynamic links dispatch a bubbling 'appian:link' event (detail { type, value, label }).
 * adapters.linkResolver(link) returns a URL for recordLink and other resolved link types.
 */
(function (root) {
  const spec = root.LinkFieldSpec;
  const Shared = root.AppianShared;
  const Links = root.AppianLinks;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and link-field/properties.js before link-field.js');
  const { make } = Shared;
  let nextId = 0;

  function normalize(input) {
    const p = Shared.normalizeProps(spec, input, 'link field');
    if (p.links === null) p.links = [];
    if (!Array.isArray(p.links)) p.links = [p.links];
    return p;
  }

  function createLinkField(input = {}, adapters = {}) {
    const id = `lf-${++nextId}`;
    const element = make('div', 'af-field lf-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = normalize({ ...(api.properties || {}), ...patch });
      const models = p.links.map((link) => Links.normalize(link, adapters));
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.align = p.align;
      for (const name of ['role', 'aria-labelledby', 'aria-describedby']) element.removeAttribute(name);
      if (!p.showWhen) { element.replaceChildren(); return api; }
      const list = make('p', 'lf-links');
      for (const model of models) if (model.showWhen) list.append(Links.render(model, 'as-link'));
      const { labelId, describedBy } = Shared.renderField(element, id, p, list);
      if (labelId || describedBy) element.setAttribute('role', 'group');
      if (labelId) element.setAttribute('aria-labelledby', labelId);
      if (describedBy) element.setAttribute('aria-describedby', describedBy);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianLinkField = { spec, createLinkField };
})(globalThis);
