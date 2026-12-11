(function (root) {
  'use strict';
  const { properties, headingTags } = root.SectionLayoutSpec;
  const instances = new WeakMap();
  let nextId = 0;
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const kebab = value => value.toLowerCase().replaceAll('_', '-');
  const hex = (value, alpha) => (alpha ? /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i : /^#(?:[\da-f]{3}|[\da-f]{6})$/i).test(value);
  function normalize(input) {
    for (const key of Object.keys(input)) if (!(key in properties)) throw new TypeError(`Unknown section property: ${key}`);
    const result = {};
    for (const [key, spec] of Object.entries(properties)) {
      const value = input[key] ?? spec.default;
      if (spec.type === 'Boolean' && typeof value !== 'boolean') throw new TypeError(`${key} must be Boolean`);
      if (spec.type === 'Text' && value !== null && typeof value !== 'string') throw new TypeError(`${key} must be Text`);
      if (spec.values && value !== null && !spec.values.includes(value) && !(spec.custom && hex(value, spec.custom === 'hex-alpha'))) throw new TypeError(`Invalid ${key}: ${value}`);
      result[key] = value;
    }
    if (/\s/.test(result.validationGroup)) throw new TypeError('validationGroup cannot contain spaces');
    if (result.labelIcon && !/^[a-zA-Z0-9_-]+$/.test(result.labelIcon)) throw new TypeError('labelIcon must be an icon identifier');
    return result;
  }
  function messages(value) {
    if (typeof value === 'function') return messages(value());
    if (Array.isArray(value)) return value.flatMap(messages);
    if (value == null || value === false || value === '') return [];
    if (typeof value === 'object' && 'message' in value) return messages(value.message);
    return [String(value)];
  }
  function append(parent, value) {
    if (typeof value === 'function') return append(parent, value());
    if (Array.isArray(value)) return value.forEach(item => append(parent, item));
    if (value == null || value === false) return;
    parent.append(value instanceof Node ? value : document.createTextNode(String(value)));
  }
  function createSectionLayout(input = {}, adapters = {}) {
    let props = normalize(input);
    let collapsed = props.isInitiallyCollapsed;
    let ownErrors = [];
    let groupActivated = false;
    const id = `sl-${++nextId}`;
    const element = make('section', 'sl-section');
    let body, heading, errors, description;
    function evaluate() {
      ownErrors = props.showWhen && (!props.validationGroup || groupActivated) ? messages(props.validations) : [];
    }
    function allErrors() {
      if (!props.showWhen) return [];
      return [...ownErrors, ...Array.from(element.querySelectorAll('.sl-section')).flatMap(node => instances.get(node)?.ownErrors() || [])];
    }
    function renderHeader() {
      if (!body) return;
      const activeErrors = allErrors();
      if (activeErrors.length || !props.isCollapsible || !props.label) collapsed = false;
      const canCollapse = props.isCollapsible && !!props.label && !activeErrors.length;
      errors.replaceChildren(...activeErrors.map(text => make('li', '', text)));
      errors.hidden = !activeErrors.length;
      heading.replaceChildren();
      heading.hidden = !props.label;
      if (props.label) {
        const content = make(canCollapse ? 'button' : 'span', canCollapse ? 'sl-toggle' : 'sl-heading-content');
        if (canCollapse) {
          content.type = 'button';
          content.setAttribute('aria-expanded', String(!collapsed));
          content.setAttribute('aria-controls', body.id);
          const arrow = make('span', 'sl-chevron');
          arrow.setAttribute('aria-hidden', 'true');
          content.append(arrow);
          content.addEventListener('click', () => {
            const restoreFocus = document.activeElement === content;
            collapsed = !collapsed;
            renderHeader();
            if (restoreFocus) heading.querySelector('.sl-toggle')?.focus();
            element.dispatchEvent(new CustomEvent('sl:toggle', { bubbles: true, detail: { collapsed } }));
          });
        }
        if (props.labelIcon) {
          const icon = make('span', 'sl-label-icon');
          if (props.iconAltText) { icon.setAttribute('role', 'img'); icon.setAttribute('aria-label', props.iconAltText); }
          else icon.setAttribute('aria-hidden', 'true');
          if (adapters.iconResolver) append(icon, adapters.iconResolver(props.labelIcon));
          else if (root.AppianIcons) icon.append(root.AppianIcons.createStandardIconSvg(props.labelIcon));
          else {
            const glyph = make('i', `fa fa-${props.labelIcon}`);
            glyph.setAttribute('aria-hidden', 'true');
            icon.append(glyph);
          }
          content.append(icon);
        }
        content.append(make('span', 'sl-label', props.label));
        heading.append(content);
      }
      body.hidden = collapsed;
    }
    function notify() { element.dispatchEvent(new CustomEvent('sl:validations', { bubbles: true })); }
    function render() {
      element.replaceChildren();
      body = null;
      element.hidden = !props.showWhen;
      element.removeAttribute('aria-labelledby');
      element.removeAttribute('aria-describedby');
      if (!props.showWhen) { ownErrors = []; notify(); return; }
      const style = element.style;
      for (const edge of ['Above', 'Below']) style.setProperty(`--sl-margin-${edge.toLowerCase()}`, `var(--sl-space-${kebab(props[`margin${edge}`])})`);
      style.setProperty('--sl-label-size', `var(--sl-size-${kebab(props.labelSize)})`);
      const weight = props.labelFontWeight || (['MEDIUM', 'EXTRA_SMALL'].includes(props.labelSize) ? 'BOLD' : 'SEMI_BOLD');
      style.setProperty('--sl-label-weight', { LIGHT: 300, REGULAR: 400, SEMI_BOLD: 600, BOLD: 700 }[weight]);
      style.setProperty('--sl-label-color', props.labelColor.startsWith('#') ? props.labelColor : `var(--sl-${kebab(props.labelColor)})`);
      style.setProperty('--sl-divider-color', props.dividerColor.startsWith('#') ? props.dividerColor : `var(--sl-${props.dividerColor === 'SECONDARY' ? 'divider-secondary' : kebab(props.dividerColor)})`);
      style.setProperty('--sl-divider-weight', `var(--sl-line-${kebab(props.dividerWeight)})`);
      element.dataset.labelSize = props.labelSize;
      element.dataset.divider = props.divider;
      errors = make('ul', 'sl-errors');
      errors.setAttribute('aria-live', 'polite');
      heading = make((props.labelHeadingTag || headingTags[props.labelSize]).toLowerCase(), 'sl-heading');
      heading.id = `${id}-heading`;
      body = make('div', 'sl-body');
      body.id = `${id}-body`;
      if (props.label) element.setAttribute('aria-labelledby', heading.id);
      description = make('span', 'sl-sr-only', props.accessibilityText);
      description.id = `${id}-description`;
      if (props.accessibilityText) element.setAttribute('aria-describedby', description.id);
      const divider = make('hr', 'sl-divider');
      divider.setAttribute('aria-hidden', 'true');
      element.append(errors, description);
      if (props.divider === 'ABOVE') element.append(divider);
      element.append(heading, body);
      if (props.divider === 'BELOW') element.append(divider);
      evaluate();
      append(body, props.contents);
      renderHeader();
      notify();
    }
    const api = {
      element,
      get properties() { return { ...props }; },
      get validationMessages() { return allErrors(); },
      update(patch) {
        const next = normalize({ ...props, ...patch });
        if (next.validationGroup !== props.validationGroup) groupActivated = false;
        props = next;
        render();
        return api;
      },
      refreshValidations() { evaluate(); renderHeader(); notify(); return allErrors(); },
      ownErrors: () => props.showWhen ? ownErrors : [],
      activate(group) {
        if (props.showWhen && props.validationGroup === group) { groupActivated = true; api.refreshValidations(); }
      }
    };
    instances.set(element, api);
    element.addEventListener('sl:validations', event => { if (event.target !== element) renderHeader(); });
    render();
    return api;
  }
  function validateGroup(container, group = '') {
    const nodes = [...(container.matches?.('.sl-section') ? [container] : []), ...container.querySelectorAll('.sl-section')];
    nodes.forEach(node => instances.get(node)?.activate(group));
    return nodes.flatMap(node => instances.get(node)?.ownErrors() || []);
  }
  root.AppianStyleLibrary = { createSectionLayout, validateGroup, spec: root.SectionLayoutSpec };
})(globalThis);