/*
 * Shared helpers for the layout and field components: property validation, safe content
 * appending (text, Nodes, arrays, lazy functions and Appian link objects — HTML strings are
 * never parsed), color helpers and field chrome (label, help tooltip, instructions).
 * Load after appian-links.js.
 */
(function (root) {
  const Links = root.AppianLinks;
  if (!Links) throw new Error('Load shared/appian-links.js before shared/appian-shared.js');

  const HEX = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }

  const kebab = (value) => String(value).toLowerCase().replaceAll('_', '-');
  const isHex = (value) => typeof value === 'string' && HEX.test(value);

  /** True when white text reads better than black on this hex background (WCAG luminance). */
  function isDarkHex(hex) {
    let h = hex.slice(1);
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.179;
  }

  /** Validates input against a spec (unknown keys, Boolean/Text/Integer types, value lists, hex). */
  function normalizeProps(spec, input, name) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError(`${name} properties must be an object`);
    for (const key of Object.keys(input)) if (!(key in spec.properties)) throw new TypeError(`Unknown ${name} property: ${key}`);
    const result = {};
    for (const [key, d] of Object.entries(spec.properties)) {
      const value = input[key] === undefined ? d.default : input[key];
      if (value !== null) {
        if (d.type === 'Boolean' && typeof value !== 'boolean') throw new TypeError(`${key} must be Boolean`);
        if (d.type === 'Text' && typeof value !== 'string') throw new TypeError(`${key} must be Text`);
        if (d.type === 'Integer' && !Number.isInteger(value)) throw new TypeError(`${key} must be an Integer`);
        if (d.type === 'Text list') {
          if (!Array.isArray(value)) throw new TypeError(`${key} must be a list of Text`);
          for (const item of value) if (!d.values.includes(item)) throw new TypeError(`Invalid ${key}: ${item}`);
        } else if (d.values && !d.values.includes(value) && !(d.custom === 'hex' && isHex(value))) {
          throw new TypeError(`Invalid ${key}: ${value}`);
        }
      }
      result[key] = value;
    }
    return result;
  }

  /** Appends content: Node, text/number, array, lazy function, or an Appian link object. */
  function append(parent, value, adapters = {}) {
    if (value === null || value === undefined || value === false) return;
    if (typeof value === 'function') return append(parent, value(), adapters);
    if (Array.isArray(value)) { for (const item of value) append(parent, item, adapters); return; }
    if (typeof Node !== 'undefined' && value instanceof Node) { parent.append(value); return; }
    if (Links.isLink(value)) {
      const model = Links.normalize(value, adapters);
      if (model.showWhen) parent.append(Links.render(model, 'as-link'));
      return;
    }
    if (typeof value === 'object') throw new TypeError('Contents must be Nodes, text, arrays, functions or link objects');
    parent.append(document.createTextNode(String(value)));
  }

  function helpNode(content, id, maxLength = 500) {
    const wrap = make('span', 'af-help');
    const button = make('button', 'af-help-button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Help');
    button.setAttribute('aria-describedby', `${id}-help`);
    const glyph = root.AppianIcons && root.AppianIcons.createStandardIconSvg
      ? root.AppianIcons.createStandardIconSvg('question-circle')
      : make('span', '', '?');
    glyph.setAttribute('aria-hidden', 'true');
    button.append(glyph);
    const tip = make('span', 'af-help-tip', Array.from(content).slice(0, maxLength).join(''));
    tip.id = `${id}-help`;
    tip.setAttribute('role', 'tooltip');
    const restore = () => { delete wrap.dataset.dismissed; };
    button.addEventListener('keydown', (event) => { if (event.key === 'Escape') wrap.dataset.dismissed = ''; });
    button.addEventListener('blur', restore);
    wrap.addEventListener('mouseleave', restore);
    wrap.append(button, tip);
    return wrap;
  }

  /**
   * Renders field chrome into `element` (class af-field). `body` is the field's value node.
   * Returns the ids used for aria wiring.
   */
  function renderField(element, id, p, body, extras = []) {
    const describedBy = [];
    const parts = [];
    const help = p.helpTooltip && p.labelPosition !== 'COLLAPSED';
    let labelId = null;
    if (p.label || help) {
      const label = make('div', 'af-label');
      if (p.labelPosition === 'COLLAPSED') label.classList.add('af-sr-only');
      if (p.label) {
        const text = make('span', 'af-label-text', p.label);
        text.id = labelId = `${id}-label`;
        label.append(text);
      }
      if (help) label.append(helpNode(p.helpTooltip, id));
      parts.push(label);
    }
    const wrapper = make('div', 'af-body');
    wrapper.append(body, ...extras);
    if (p.instructions) {
      const instructions = make('div', 'af-instructions', p.instructions);
      instructions.id = `${id}-instructions`;
      describedBy.push(instructions.id);
      wrapper.append(instructions);
    }
    parts.push(wrapper);
    if (p.accessibilityText) {
      const description = make('span', 'af-sr-only', p.accessibilityText);
      description.id = `${id}-description`;
      describedBy.push(description.id);
      parts.push(description);
    }
    element.replaceChildren(...parts);
    element.dataset.labelPosition = p.labelPosition;
    return { labelId, describedBy: describedBy.join(' ') || null };
  }

  root.AppianShared = { make, kebab, isHex, isDarkHex, normalizeProps, append, helpNode, renderField };
})(globalThis);
