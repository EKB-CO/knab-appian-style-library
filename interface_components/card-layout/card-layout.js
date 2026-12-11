/*
 * a!cardLayout analog. createCardLayout(input, adapters) returns { element, properties, update(patch) }.
 * `link` makes the whole card activatable (role link/button, Enter/Space, click). Dynamic links
 * dispatch a bubbling 'appian:link' event. adapters.linkResolver(link) resolves recordLink and
 * similar types; adapters.navigate(href, newTab) replaces the default browser navigation.
 */
(function (root) {
  const spec = root.CardLayoutSpec;
  const Shared = root.AppianShared;
  const Links = root.AppianLinks;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and card-layout/properties.js before card-layout.js');
  const { make, kebab, isHex, isDarkHex } = Shared;
  const DARK_STYLES = ['ACCENT', 'CHARCOAL_SCHEME', 'NAVY_SCHEME', 'PLUM_SCHEME'];
  const INTERACTIVE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
  let nextId = 0;

  function defaultNavigate(href, newTab) {
    if (newTab) root.open(href, '_blank', 'noopener,noreferrer');
    else root.location.assign(href);
  }

  function createCardLayout(input = {}, adapters = {}) {
    const id = `cl-${++nextId}`;
    const element = make('div', 'cl-card');
    const bar = make('span', 'cl-bar');
    bar.setAttribute('aria-hidden', 'true');
    const contents = make('div', 'cl-contents');
    const description = make('span', 'cl-sr-only');
    description.id = `${id}-description`;
    element.append(bar, contents, description);
    const api = { element, properties: null, update };
    let link = null;

    function activate(event) {
      if (!link) return;
      if (link.href !== undefined) (adapters.navigate || defaultNavigate)(link.href, link.newTab);
      else Links.dispatch(element, link, event);
    }

    element.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest(INTERACTIVE) : null;
      if (target && target !== element) return;
      activate(event);
    });
    element.addEventListener('keydown', (event) => {
      if (event.target !== element || !link) return;
      if (event.key === 'Enter' || (event.key === ' ' && link.href === undefined)) {
        event.preventDefault();
        activate(event);
      }
    });

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'card layout');
      const model = p.link === null || p.link === undefined ? null : Links.normalize(p.link, adapters);
      link = model && model.showWhen ? model : null;
      api.properties = p;

      element.hidden = !p.showWhen;
      contents.replaceChildren();
      if (p.showWhen) Shared.append(contents, p.contents, adapters);

      const customStyle = isHex(p.style);
      element.dataset.style = customStyle ? 'custom' : p.style;
      element.style.setProperty('--cl-bg', customStyle ? p.style : '');
      if (customStyle ? isDarkHex(p.style) : DARK_STYLES.includes(p.style)) element.dataset.dark = '';
      else delete element.dataset.dark;
      element.dataset.height = p.height;
      element.dataset.padding = p.padding;
      element.dataset.shape = p.shape;
      element.dataset.showBorder = String(p.showBorder);
      element.dataset.showShadow = String(p.showShadow);
      element.dataset.borderWeight = p.borderWeight;
      element.dataset.bar = p.decorativeBarPosition;
      for (const [key, attr, token] of [['borderColor', 'borderColor', '--cl-border-color'], ['decorativeBarColor', 'barColor', '--cl-bar-color']]) {
        const hex = isHex(p[key]);
        element.dataset[attr] = hex ? 'custom' : p[key];
        element.style.setProperty(token, hex ? p[key] : '');
      }
      element.style.setProperty('--cl-margin-above', `var(--cl-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--cl-margin-below', `var(--cl-space-${kebab(p.marginBelow)})`);

      if (p.tooltip) element.title = p.tooltip; else element.removeAttribute('title');
      description.textContent = p.accessibilityText;
      if (p.accessibilityText) element.setAttribute('aria-describedby', description.id);
      else element.removeAttribute('aria-describedby');

      if (link) {
        element.dataset.link = link.type;
        element.setAttribute('role', link.href !== undefined ? 'link' : 'button');
        element.tabIndex = 0;
      } else {
        delete element.dataset.link;
        element.removeAttribute('role');
        element.removeAttribute('tabindex');
      }
      return api;
    }

    update(input);
    return api;
  }

  root.AppianCardLayout = { spec, createCardLayout };
})(globalThis);
