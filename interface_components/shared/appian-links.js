/*
 * Shared Appian link model for a!linkField, a!cardLayout `link` and grid cells.
 * Links are plain objects shaped like the Appian link functions:
 *   { type: 'safeLink', label, uri, openLinkIn, showWhen }
 *   { type: 'dynamicLink', label, value, showWhen }  -> dispatches 'appian:link'
 *   { type: 'recordLink' | 'userRecordLink' | 'documentDownloadLink' | 'startProcessLink' |
 *     'processTaskLink' | 'reportLink' | 'newsEntryLink', label, ...Appian parameters }
 *     -> needs adapters.linkResolver(link) returning a URL.
 * URLs are checked against http(s)/mailto/tel. Labels are text, never parsed as HTML.
 */
(function (root) {
  const PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];
  const OPEN_LINK_IN = ['SAME_TAB', 'NEW_TAB'];
  const RESOLVED_TYPES = ['recordLink', 'userRecordLink', 'documentDownloadLink', 'startProcessLink', 'processTaskLink', 'reportLink', 'newsEntryLink'];
  const KEYS = {
    safeLink: ['type', 'label', 'uri', 'openLinkIn', 'showWhen'],
    dynamicLink: ['type', 'label', 'value', 'showWhen'],
  };

  function checkedUrl(value, name) {
    if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${name} must be a non-empty URL`);
    let url;
    try { url = new URL(value, 'https://relative.invalid/'); } catch { throw new TypeError(`${name} is not a valid URL`); }
    if (!PROTOCOLS.includes(url.protocol)) throw new TypeError(`${name} protocol is not allowed: ${url.protocol}`);
    return value;
  }

  function isLink(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value) && !(typeof Node !== 'undefined' && value instanceof Node)
      && typeof value.type === 'string';
  }

  /** Validates an Appian-shaped link and returns { type, label, showWhen, href?, newTab?, value? }. */
  function normalize(link, adapters = {}) {
    if (!isLink(link)) throw new TypeError('A link must be an object with a type');
    const { type } = link;
    const label = link.label == null ? '' : link.label;
    if (typeof label !== 'string' && typeof label !== 'number') throw new TypeError(`${type} label must be text`);
    const showWhen = link.showWhen === undefined ? true : link.showWhen;
    if (typeof showWhen !== 'boolean') throw new TypeError(`${type} showWhen must be a Boolean`);
    const allowed = KEYS[type];
    if (allowed) for (const key of Object.keys(link)) if (!allowed.includes(key)) throw new TypeError(`Unknown ${type} property: ${key}`);
    const openLinkIn = link.openLinkIn === undefined ? 'SAME_TAB' : link.openLinkIn;
    if (!OPEN_LINK_IN.includes(openLinkIn)) throw new TypeError(`Invalid openLinkIn: ${openLinkIn}`);
    const base = { type, label: String(label), showWhen };
    if (type === 'safeLink') return { ...base, href: checkedUrl(link.uri, 'safeLink uri'), newTab: openLinkIn === 'NEW_TAB' };
    if (type === 'dynamicLink') return { ...base, value: link.value === undefined ? null : link.value };
    if (RESOLVED_TYPES.includes(type)) {
      if (typeof adapters.linkResolver !== 'function') throw new TypeError(`${type} needs a linkResolver adapter`);
      return { ...base, href: checkedUrl(adapters.linkResolver(link), `${type} URL`), newTab: openLinkIn === 'NEW_TAB' };
    }
    throw new TypeError(`Unsupported link type: ${type}`);
  }

  function dispatch(target, model, originalEvent) {
    target.dispatchEvent(new CustomEvent('appian:link', {
      bubbles: true, composed: true, detail: { type: model.type, value: model.value ?? null, label: model.label, originalEvent },
    }));
  }

  /** Renders a normalized link: <a> for URLs, <button type="button"> for dynamic links. */
  function render(model, className) {
    let element;
    if (model.href !== undefined) {
      element = document.createElement('a');
      element.href = model.href;
      if (model.newTab) { element.target = '_blank'; element.rel = 'noopener noreferrer'; }
    } else {
      element = document.createElement('button');
      element.type = 'button';
      element.addEventListener('click', (event) => dispatch(element, model, event));
    }
    element.className = className;
    element.dataset.linkType = model.type;
    element.textContent = model.label;
    return element;
  }

  root.AppianLinks = { PROTOCOLS, RESOLVED_TYPES, checkedUrl, isLink, normalize, render, dispatch };
})(globalThis);
