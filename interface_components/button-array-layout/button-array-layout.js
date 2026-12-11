/*
 * a!buttonArrayLayout / a!buttonWidget analog.
 * createButtonArrayLayout(input, adapters) returns { element, properties, buttons, update(patch) }.
 * createButtonWidget(input) returns { element, button, properties, update(patch) }.
 * `buttons` holds button property objects (a!buttonWidget) or Nodes.
 * Event (bubbling CustomEvent on the button wrapper): 'bw:click' detail { value }; saveInto(value) is also called.
 * Icons need icons/icons-data.js, icons-svg.js and icons.js.
 */
(function (root) {
  const spec = root.ButtonArrayLayoutSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and button-array-layout/properties.js before button-array-layout.js');
  const { make, kebab, isHex, isDarkHex } = Shared;
  const buttonSpec = { properties: spec.button.properties };

  function normalizeButton(input) {
    const p = Shared.normalizeProps(buttonSpec, input, 'button');
    if (p.saveInto !== null && typeof p.saveInto !== 'function') throw new TypeError('saveInto must be a function');
    return p;
  }

  function iconNode(key) {
    if (!root.AppianIcons) throw new Error('Load icons/icons.js to use button icons');
    const span = make('span', 'bw-icon');
    span.append(root.AppianIcons.createStandardIconSvg(key));
    return span;
  }

  function createButtonWidget(input = {}) {
    const element = make('div', 'bw-wrapper');
    const button = make('button', 'bw-btn');
    button.type = 'button';
    element.append(button);
    const api = { element, button, properties: null, update };

    button.addEventListener('click', () => {
      const p = api.properties;
      if (p.disabled) return;
      if (p.saveInto) p.saveInto(p.value);
      element.dispatchEvent(new CustomEvent('bw:click', { bubbles: true, detail: { value: p.value } }));
    });

    function update(patch = {}) {
      const p = normalizeButton({ ...(api.properties || {}), ...patch });
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.width = p.width;
      button.dataset.style = p.style;
      button.dataset.size = p.size;
      button.style.removeProperty('--bw-color');
      if (isHex(p.color)) {
        button.dataset.color = 'HEX';
        button.style.setProperty('--bw-color', p.color);
        if (!isDarkHex(p.color)) button.dataset.light = ''; else delete button.dataset.light;
      } else {
        button.dataset.color = p.color;
        delete button.dataset.light;
      }
      button.disabled = p.disabled;
      if (p.tooltip) button.title = p.tooltip; else button.removeAttribute('title');
      const iconOnly = !p.label && !!p.icon;
      if (iconOnly) button.dataset.iconOnly = ''; else delete button.dataset.iconOnly;
      const parts = [];
      if (p.label) parts.push(make('span', 'bw-text', p.label));
      if (p.icon) {
        const icon = iconNode(p.icon);
        if (p.iconPosition === 'END') parts.push(icon); else parts.unshift(icon);
      }
      const label = make('span', 'bw-label');
      label.append(...parts);
      const children = [label];
      if (iconOnly) button.setAttribute('aria-label', p.accessibilityText || p.tooltip || p.icon);
      else button.removeAttribute('aria-label');
      if (p.accessibilityText && !iconOnly) children.push(make('span', 'af-sr-only', ` ${p.accessibilityText}`));
      button.replaceChildren(...children);
      return api;
    }

    update(input);
    return api;
  }

  function createButtonArrayLayout(input = {}, adapters = {}) {
    const element = make('div', 'bal-layout');
    const api = { element, properties: null, buttons: [], update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'button array layout');
      const list = p.buttons === null ? [] : Array.isArray(p.buttons) ? p.buttons : [p.buttons];
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.align = p.align;
      element.style.setProperty('--bal-margin-above', `var(--bal-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--bal-margin-below', `var(--bal-space-${kebab(p.marginBelow)})`);
      api.buttons = [];
      const children = [];
      for (const item of list) {
        if (typeof Node !== 'undefined' && item instanceof Node) { children.push(item); continue; }
        const widget = createButtonWidget(item);
        api.buttons.push(widget);
        children.push(widget.element);
      }
      if (p.accessibilityText) {
        element.setAttribute('role', 'group');
        element.setAttribute('aria-label', p.accessibilityText);
      } else {
        element.removeAttribute('role');
        element.removeAttribute('aria-label');
      }
      element.replaceChildren(...(p.showWhen ? children : []));
      return api;
    }

    update(input);
    return api;
  }

  root.AppianButtonArrayLayout = { spec, createButtonArrayLayout, createButtonWidget };
})(globalThis);
