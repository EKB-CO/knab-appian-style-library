/*
 * a!tagField / a!tagItem analog.
 * createTagField(input) returns { element, properties, update(patch) }.
 * `tags` is an array of { text, backgroundColor, textColor, tooltip, showWhen } objects (a!tagItem).
 */
(function (root) {
  const spec = root.TagFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and tag-field/properties.js before tag-field.js');
  const { make, kebab, isHex, isDarkHex } = Shared;
  const tagSpec = { properties: spec.tag.properties };
  const NAMED = { ACCENT: '#1d659c', POSITIVE: '#117c00', NEGATIVE: '#b2002c', WARN: '#d97706', SECONDARY: '#dddddd' };
  let nextId = 0;

  function normalize(input) {
    const p = Shared.normalizeProps(spec, input, 'tag field');
    const tags = p.tags === null ? [] : Array.isArray(p.tags) ? p.tags : [p.tags];
    p.tags = tags.map((tag) => {
      const t = Shared.normalizeProps(tagSpec, tag, 'tag item');
      if (t.text === null || t.text === undefined) t.text = '';
      if (typeof t.text !== 'string' && typeof t.text !== 'number') throw new TypeError('text must be Text or a Number');
      t.text = String(t.text);
      return t;
    });
    return p;
  }

  function createTagField(input = {}) {
    const id = `tf-${++nextId}`;
    const element = make('div', 'af-field tf-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = normalize({ ...(api.properties || {}), ...patch });
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.align = p.align;
      element.dataset.size = p.size;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      if (!p.showWhen) { element.replaceChildren(); return api; }
      const container = make('div', 'tf-tags');
      for (const tag of p.tags) {
        if (!tag.showWhen) continue;
        const node = make('span', 'tf-tag', tag.text);
        node.title = tag.tooltip || tag.text;
        const hex = isHex(tag.backgroundColor) ? tag.backgroundColor : NAMED[tag.backgroundColor];
        if (isHex(tag.backgroundColor)) node.style.background = hex;
        else node.dataset.background = tag.backgroundColor;
        if (tag.textColor) node.style.color = tag.textColor;
        else if (isDarkHex(hex)) node.dataset.dark = '';
        container.append(node);
      }
      const { labelId, describedBy } = Shared.renderField(element, id, p, container);
      if (labelId) container.setAttribute('aria-labelledby', labelId);
      if (describedBy) container.setAttribute('aria-describedby', describedBy);
      if (labelId || describedBy) container.setAttribute('role', 'group');
      return api;
    }

    update(input);
    return api;
  }

  root.AppianTagField = { spec, createTagField };
})(globalThis);
