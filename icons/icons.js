(function (root) {
  'use strict';
  const spec = root.AppianIconSpec;
  const svgs = root.AppianIconSvgs;
  if (!spec || !svgs) throw new Error('Load icons/icons-data.js and icons/icons-svg.js before icons/icons.js');
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const standard = new Set(spec.standard);
  const indicators = new Map(spec.indicator.map(item => [item.key, item]));
  const newsEvents = new Map(spec.newsEvent.map(item => [item.key, item]));
  const props = spec.richTextIcon;
  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
  const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

  function fail(name, value) { throw new TypeError(`Invalid ${name}: ${value}`); }
  function humanize(key) { return String(key).replace(/[-_]+/g, ' ').toLowerCase(); }

  /** SVG glyph { viewBox, d, transform } for an Appian standard icon key, or null if the key is not a standard icon. */
  function resolveStandardIcon(key) {
    if (!standard.has(key)) return null;
    const [viewBox, d, flip] = svgs.glyphs[svgs.keys[key]];
    return { viewBox, d, transform: flip ? 'matrix(1 0 0 -1 0 1536)' : null };
  }

  /** Inline SVG for a standard icon, rendered like Appian's IconWidget (1em, currentColor). */
  function createStandardIconSvg(key) {
    const g = resolveStandardIcon(key) || fail('icon', key);
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ai-svg');
    svg.setAttribute('viewBox', g.viewBox);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.dataset.icon = key;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', g.d);
    if (g.transform) path.setAttribute('transform', g.transform);
    svg.append(path);
    return svg;
  }

  /** Returns the href when it is http(s), mailto, tel or relative; throws otherwise. */
  function safeHref(value) {
    const href = String(value).trim();
    let url;
    try { url = new URL(href, 'https://relative.invalid/'); } catch { fail('link', value); }
    if (!SAFE_PROTOCOLS.has(url.protocol)) fail('link', value);
    return href;
  }

  function normalizeLink(link) {
    if (link == null || link === '') return null;
    if (typeof link === 'function') return { onClick: link };
    if (typeof link === 'string') return { href: safeHref(link), newTab: false };
    if (typeof link === 'object' && link.uri) {
      if (link.openLinkIn != null && !['NEW_TAB', 'SAME_TAB'].includes(link.openLinkIn)) fail('openLinkIn', link.openLinkIn);
      return { href: safeHref(link.uri), newTab: link.openLinkIn === 'NEW_TAB' };
    }
    return fail('link', link);
  }

  function normalize(input) {
    const p = {};
    for (const [key, definition] of Object.entries(props)) p[key] = input[key] === undefined ? definition.default : input[key];
    for (const key of Object.keys(input)) if (!(key in props)) fail('property', key);
    if (p.icon != null && p.icon !== '' && !standard.has(p.icon)) fail('icon', p.icon);
    for (const key of ['size', 'color', 'linkStyle']) {
      if (!props[key].values.includes(p[key]) && !(props[key].custom === 'hex' && HEX.test(p[key]))) fail(key, p[key]);
    }
    p.showWhen = p.showWhen !== false;
    return p;
  }

  function glyph(classes) {
    const i = document.createElement('i');
    i.className = classes;
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function label(element, altText) {
    if (altText) { element.setAttribute('role', 'img'); element.setAttribute('aria-label', altText); }
    else element.setAttribute('aria-hidden', 'true');
  }

  /** a!richTextIcon analog. Returns { element, properties, update(next) }. */
  function createRichTextIcon(input = {}) {
    const element = document.createElement('span');
    element.className = 'ai-rich-text-icon';
    const api = { element, properties: null, update };

    function update(next = {}) {
      const p = normalize({ ...(api.properties || {}), ...next });
      const link = normalizeLink(p.link);
      api.properties = p;
      element.replaceChildren();
      element.hidden = !p.showWhen || !p.icon;
      if (element.hidden) return api;

      const icon = document.createElement('span');
      icon.className = 'ai-icon';
      icon.dataset.size = p.size;
      if (HEX.test(p.color)) icon.style.setProperty('--ai-icon-color', p.color);
      else if (p.color !== 'STANDARD') icon.dataset.color = p.color;
      icon.append(createStandardIconSvg(p.icon));
      if (p.caption) icon.title = p.caption;

      if (!link) { label(icon, p.altText); element.append(icon); return api; }

      icon.setAttribute('aria-hidden', 'true');
      const anchor = document.createElement(link.onClick ? 'button' : 'a');
      anchor.className = 'ai-icon-link';
      anchor.dataset.linkStyle = p.linkStyle;
      anchor.setAttribute('aria-label', p.altText || p.caption || humanize(p.icon));
      if (link.onClick) { anchor.type = 'button'; anchor.addEventListener('click', event => link.onClick(event)); }
      else {
        anchor.href = link.href;
        if (link.newTab) { anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; }
      }
      anchor.append(icon);
      element.append(anchor);
      return api;
    }

    return update(input);
  }

  /** a!iconIndicator analog. Use inside an image/field container; altText '' makes it decorative. */
  function createIndicatorIcon({ icon, altText = '' } = {}) {
    const def = indicators.get(icon) || fail('icon', icon);
    const element = document.createElement('span');
    element.className = 'ai-indicator';
    element.dataset.icon = def.key;
    if (def.harvey !== undefined) {
      element.classList.add('ai-harvey');
      element.style.setProperty('--ai-harvey-fill', `${def.harvey}%`);
    } else if (def.rating !== undefined) {
      element.classList.add('ai-rating');
      element.dataset.level = String(def.rating);
      for (let bar = 1; bar <= 5; bar++) {
        const span = document.createElement('span');
        if (bar <= def.rating) span.className = 'ai-on';
        element.append(span);
      }
    } else {
      element.dataset.tone = def.tone;
      element.append(glyph(def.glyph));
    }
    label(element, altText);
    return element;
  }

  /** a!iconNewsEvent analog: colored tile with a white glyph. */
  function createNewsEventIcon({ icon, color = spec.newsEventDefaultColor, altText = '' } = {}) {
    const def = newsEvents.get(icon) || fail('icon', icon);
    if (!spec.newsEventColors.includes(color)) fail('color', color);
    const element = document.createElement('span');
    element.className = 'ai-news';
    element.dataset.icon = def.key;
    element.dataset.color = color;
    element.append(glyph(def.glyph));
    label(element, altText);
    return element;
  }

  root.AppianIcons = { spec, resolveStandardIcon, createStandardIconSvg, createRichTextIcon, createIndicatorIcon, createNewsEventIcon };
})(globalThis);
