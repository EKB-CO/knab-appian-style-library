/*
 * a!headerContentLayout analog.
 * createHeaderContentLayout(input, adapters) returns { element, properties, update(patch) }.
 */
(function (root) {
  const spec = root.HeaderContentLayoutSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and header-content-layout/properties.js before header-content-layout.js');
  const { make, isHex, isDarkHex } = Shared;
  const DARK = ['CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'];

  function createHeaderContentLayout(input = {}, adapters = {}) {
    const element = make('div', 'hcl-layout');
    const header = make('div', 'hcl-header');
    const contents = make('div', 'hcl-contents');
    const inner = make('div', 'hcl-contents-inner');
    const footer = make('div', 'hcl-footer');
    contents.append(inner);
    element.append(header, contents, footer);
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'header content layout');
      api.properties = p;
      element.hidden = !p.showWhen;
      for (const part of [header, inner, footer]) part.replaceChildren();
      if (p.showWhen) {
        Shared.append(header, p.header, adapters);
        Shared.append(inner, p.contents, adapters);
        Shared.append(footer, p.footer, adapters);
      }
      const hex = isHex(p.backgroundColor);
      element.dataset.background = hex ? 'custom' : p.backgroundColor;
      element.style.setProperty('--hcl-bg', hex ? p.backgroundColor : '');
      if (hex ? isDarkHex(p.backgroundColor) : DARK.includes(p.backgroundColor)) element.dataset.dark = '';
      else delete element.dataset.dark;
      element.dataset.contentsWidth = p.contentsWidth;
      element.dataset.contentsPadding = p.contentsPadding;
      element.dataset.headerFixed = String(p.isHeaderFixed);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianHeaderContentLayout = { spec, createHeaderContentLayout };
})(globalThis);
