/*
 * a!richTextDisplayField analog (Appian 26.10). Global: AppianRichText.
 * Load properties.js first. a!richTextIcon and a!documentImage(a!iconIndicator(...)) also need
 * icons/icons-data.js, icons/icons-svg.js and icons/icons.js (the help icon uses them when loaded).
 * Values are plain objects ({ type: 'richTextItem', ... }),
 * so they can come from JSON; the builder helpers below only add the type.
 * Text is never parsed as HTML.
 */
(function (root) {
  'use strict';
  const spec = root.RichTextDisplayFieldSpec;
  if (!spec) throw new Error('Load properties.js before rich-text-display-field.js');

  const LIST_TYPES = ['richTextBulletedList', 'richTextNumberedList'];
  const NODE_TYPES = ['richTextItem', 'richTextIcon', 'richTextImage', 'richTextListItem', ...LIST_TYPES];
  const IMAGE_KEYS = {
    webImage: ['source', 'altText', 'caption', 'showWhen'],
    documentImage: ['document', 'altText', 'caption', 'showWhen'],
    userImage: ['user', 'altText', 'caption', 'showWhen']
  };
  const HEX = /^#(?:[\da-f]{3}|[\da-f]{6})$/i;
  const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];
  const IMAGE_PROTOCOLS = ['http:', 'https:', 'blob:'];
  let nextId = 0;

  const fail = message => { throw new TypeError(message); };
  const fn = type => `a!${type}`;
  const show = value => {
    if (typeof value === 'function') return 'function';
    try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
  };

  function checkedUrl(value, protocols, name) {
    if (typeof value !== 'string' || !value.trim()) fail(`Invalid ${name}: ${show(value)}`);
    const href = value.trim();
    let protocol = '';
    try { protocol = new URL(href, 'https://relative.invalid/').protocol; } catch { /* rejected below */ }
    if (!protocols.includes(protocol)) fail(`Invalid ${name}: ${value}`);
    return href;
  }

  function oneOf(name, value, values) {
    if (!values.includes(value)) fail(`Invalid ${name}: ${show(value)}`);
    return value;
  }

  function text(name, value) {
    if (typeof value !== 'string') fail(`${name} must be Text`);
    return value;
  }

  /** Fills defaults and rejects unknown keys. */
  function params(node, definition, name) {
    for (const key of Object.keys(node)) if (key !== 'type' && !(key in definition)) fail(`Unknown ${name} property: ${key}`);
    const result = {};
    for (const [key, d] of Object.entries(definition)) result[key] = node[key] ?? d.default;
    if (typeof result.showWhen !== 'boolean') fail(`${name} showWhen must be Boolean`);
    return result;
  }

  function linkModel(value) {
    if (value == null || value === '') return null;
    if (typeof value === 'function') return { kind: 'dynamic', key: null, onClick: value };
    if (typeof value === 'string') return { kind: 'href', href: checkedUrl(value, LINK_PROTOCOLS, 'link'), newTab: false };
    if (typeof value === 'object' && !Array.isArray(value)) {
      const keys = Object.keys(value);
      if ('dynamic' in value) {
        if (keys.length !== 1 || typeof value.dynamic !== 'string' || !value.dynamic) fail(`Invalid dynamic link: ${show(value)}`);
        return { kind: 'dynamic', key: value.dynamic, onClick: null };
      }
      if ('uri' in value && keys.every(key => key === 'uri' || key === 'openLinkIn')) {
        if (value.openLinkIn != null) oneOf('openLinkIn', value.openLinkIn, spec.openLinkIn);
        return { kind: 'href', href: checkedUrl(value.uri, LINK_PROTOCOLS, 'link'), newTab: value.openLinkIn === 'NEW_TAB' };
      }
    }
    return fail(`Invalid link: ${show(value)}`);
  }

  function itemModel(node) {
    const d = spec.richTextItem;
    const p = params(node, d, fn('richTextItem'));
    const styles = p.style == null ? [] : Array.isArray(p.style) ? p.style : [p.style];
    for (const style of styles) oneOf('style', style, d.style.values);
    oneOf('size', p.size, d.size.values);
    const hex = typeof p.color === 'string' && HEX.test(p.color);
    if (!hex) oneOf('color', p.color, d.color.values);
    oneOf('linkStyle', p.linkStyle, d.linkStyle.values);
    const weight = Object.keys(spec.fontWeights).filter(key => styles.includes(key))
      .sort((a, b) => spec.fontWeights[b] - spec.fontWeights[a])[0] ?? (p.color === 'SECONDARY' ? 'LIGHT' : null);
    return {
      showWhen: p.showWhen,
      text: p.text,
      model: {
        size: node.size == null ? null : p.size,
        color: node.color == null ? null : hex ? 'HEX' : p.color,
        hexColor: hex ? p.color : null,
        weight,
        italic: styles.includes('EMPHASIS'),
        decoration: ['UNDERLINE', 'STRIKETHROUGH'].filter(key => styles.includes(key)).join(' ') || null,
        link: linkModel(p.link),
        linkStyle: p.linkStyle
      }
    };
  }

  function iconModel(node) {
    const definition = root.AppianIconSpec && root.AppianIconSpec.richTextIcon;
    if (!definition) fail('a!richTextIcon needs icons/icons-data.js, icons/icons-svg.js and icons/icons.js');
    const p = params(node, definition, fn('richTextIcon'));
    if (!p.showWhen || p.icon == null || p.icon === '') return null;
    return {
      icon: text('a!richTextIcon icon', p.icon).toLowerCase(),
      altText: text('a!richTextIcon altText', p.altText),
      caption: text('a!richTextIcon caption', p.caption),
      size: p.size,
      color: p.color,
      link: linkModel(p.link),
      linkStyle: p.linkStyle
    };
  }

  function imageModel(node) {
    const p = params(node, spec.richTextImage, fn('richTextImage'));
    if (!p.showWhen) return null;
    const image = p.image;
    const keys = image && typeof image === 'object' ? IMAGE_KEYS[image.type] : null;
    if (!keys) fail(`a!richTextImage image must be a!webImage, a!documentImage or a!userImage: ${show(image)}`);
    for (const key of Object.keys(image)) if (key !== 'type' && !keys.includes(key)) fail(`Unknown ${fn(image.type)} property: ${key}`);
    if (image.showWhen != null && typeof image.showWhen !== 'boolean') fail(`${fn(image.type)} showWhen must be Boolean`);
    if (image.showWhen === false) return null;
    const altText = text(`${fn(image.type)} altText`, image.altText ?? '');
    const caption = text(`${fn(image.type)} caption`, image.caption ?? '');
    if (image.type === 'webImage') return { kind: 'web', src: checkedUrl(image.source, IMAGE_PROTOCOLS, 'a!webImage source'), altText, caption };
    if (image.type === 'userImage') {
      if (image.user == null || image.user === '') fail('a!userImage requires user');
      return { kind: 'user', user: image.user, altText, caption };
    }
    const doc = image.document;
    if (doc && typeof doc === 'object' && doc.type === 'iconIndicator') {
      if (Object.keys(doc).some(key => key !== 'type' && key !== 'icon') || typeof doc.icon !== 'string') fail(`Invalid a!iconIndicator: ${show(doc)}`);
      return { kind: 'indicator', icon: doc.icon.toUpperCase(), altText, caption };
    }
    if (doc == null || doc === '') fail('a!documentImage requires document');
    return { kind: 'document', document: doc, altText, caption };
  }

  function kindOf(value) {
    if (value == null) return 'null';
    if (typeof value === 'string' || typeof value === 'number') return 'text';
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object' && NODE_TYPES.includes(value.type)) return value.type;
    return fail(`Unsupported rich text value: ${show(value)}`);
  }

  /** Flattens a value into text/icon/image/break/list tokens; chain = enclosing item models. */
  function collect(value, context, chain, out) {
    const kind = kindOf(value);
    if (kind === 'null') return;
    if (kind === 'array') { for (const entry of value) collect(entry, context, chain, out); return; }
    if (kind === 'text') {
      String(value).split(/\r?\n/).forEach((part, index) => {
        if (index) out.push({ kind: 'break' });
        if (part) out.push({ kind: 'text', text: part, chain });
      });
      return;
    }
    if (kind === 'richTextItem') {
      const item = itemModel(value);
      if (item.showWhen) collect(item.text, 'item', [...chain, item.model], out);
      return;
    }
    if (kind === 'richTextIcon' || kind === 'richTextImage') {
      if (context === 'list') fail(`${fn(kind)} must be wrapped in a!richTextItem inside list items`);
      const model = kind === 'richTextIcon' ? iconModel(value) : imageModel(value);
      if (model) out.push(kind === 'richTextIcon' ? { kind: 'icon', icon: model, chain } : { kind: 'image', image: model, chain });
      return;
    }
    if (LIST_TYPES.includes(kind)) {
      if (context !== 'value') fail(`${fn(kind)} cannot be nested in ${context === 'item' ? 'a!richTextItem' : 'list item text; use nestedList'}`);
      const list = listModel(value, 0);
      if (list) out.push({ kind: 'list', list });
      return;
    }
    fail('a!richTextListItem is only valid in the items of a!richTextBulletedList or a!richTextNumberedList');
  }

  /** Groups tokens into paragraphs (split at char(10)) and lists; shares wrappers of the same item. */
  function toBlocks(tokens) {
    const blocks = [];
    let open = null;
    let stack = [];
    for (const token of tokens) {
      if (token.kind === 'list') { blocks.push(token.list); open = null; continue; }
      if (token.kind === 'break') {
        if (open) open = null;
        else if (!blocks.length || blocks[blocks.length - 1].kind !== 'list') blocks.push({ kind: 'paragraph', children: [] });
        continue;
      }
      if (!open) { open = { kind: 'paragraph', children: [] }; blocks.push(open); stack = []; }
      let depth = 0;
      while (depth < stack.length && depth < token.chain.length && stack[depth].item === token.chain[depth]) depth++;
      stack.length = depth;
      let children = depth ? stack[depth - 1].children : open.children;
      for (const item of token.chain.slice(depth)) {
        const node = { kind: 'item', item, children: [] };
        children.push(node);
        stack.push(node);
        children = node.children;
      }
      const { chain, ...leaf } = token;
      children.push(leaf);
    }
    return blocks;
  }

  function paragraphs(value, context) {
    const tokens = [];
    collect(value, context, [], tokens);
    return toBlocks(tokens);
  }

  function listModel(node, depth) {
    const ordered = node.type === 'richTextNumberedList';
    const p = params(node, ordered ? spec.richTextNumberedList : spec.richTextBulletedList, fn(node.type));
    if (!p.showWhen) return null;
    const entries = [];
    for (const entry of p.items == null ? [] : [p.items].flat(Infinity)) {
      if (entry == null) { entries.push({ paragraphs: [], nested: null }); continue; }
      if (typeof entry === 'object' && entry.type === 'richTextListItem') {
        const li = params(entry, spec.richTextListItem, fn('richTextListItem'));
        if (!li.showWhen) continue;
        let nested = null;
        if (li.nestedList != null) {
          if (!LIST_TYPES.includes(li.nestedList.type)) fail(`nestedList must be a!richTextBulletedList or a!richTextNumberedList: ${show(li.nestedList)}`);
          nested = listModel(li.nestedList, depth + 1);
        }
        entries.push({ paragraphs: paragraphs(li.text, 'list'), nested });
        continue;
      }
      entries.push({ paragraphs: paragraphs(entry, 'list'), nested: null });
    }
    if (!entries.length) return null;
    const markers = ordered ? spec.numberedListMarkers : spec.bulletedListMarkers;
    return { kind: 'list', ordered, depth, marker: markers[depth % markers.length], entries };
  }

  /**
   * Validates a rich text value and returns its render model: paragraphs and lists.
   * A function value is called once (lazy evaluation).
   */
  function buildBlocks(value) {
    return paragraphs(typeof value === 'function' ? value() : value, 'value');
  }

  // ---------- DOM rendering ----------

  function make(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function icons() {
    return root.AppianIcons || fail('a!richTextIcon and a!iconIndicator need icons/icons.js');
  }

  function renderInline(nodes, parent, ctx) {
    for (const node of nodes) {
      if (node.kind === 'text') parent.append(node.text);
      else if (node.kind === 'item') parent.append(renderItem(node, ctx));
      else if (node.kind === 'icon') parent.append(renderIcon(node.icon, ctx));
      else parent.append(renderImage(node.image, ctx));
    }
  }

  function renderItem(node, ctx) {
    const { item } = node;
    const span = make('span', 'rt-item');
    if (item.size) span.dataset.size = item.size;
    if (item.color) span.dataset.color = item.color;
    if (item.hexColor) span.style.setProperty('--rt-item-color', item.hexColor);
    if (item.weight) span.dataset.weight = item.weight;
    if (item.italic) span.dataset.emphasis = '';
    if (item.decoration) span.dataset.decoration = item.decoration;
    renderInline(node.children, span, ctx);
    if (!item.link) return span;
    const link = make(item.link.kind === 'href' ? 'a' : 'button', 'rt-link');
    link.dataset.linkStyle = item.linkStyle;
    if (item.link.kind === 'href') {
      link.href = item.link.href;
      if (item.link.newTab) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    } else {
      link.type = 'button';
      link.addEventListener('click', event => ctx.activate(item.link, event));
    }
    link.append(span);
    return link;
  }

  function renderIcon(icon, ctx) {
    const link = !icon.link ? null : icon.link.kind === 'dynamic' ? event => ctx.activate(icon.link, event)
      : { uri: icon.link.href, openLinkIn: icon.link.newTab ? 'NEW_TAB' : 'SAME_TAB' };
    return icons().createRichTextIcon({
      icon: icon.icon, altText: icon.altText, caption: icon.caption, size: icon.size,
      color: icon.color, link, linkStyle: icon.linkStyle
    }).element;
  }

  function img(src, image) {
    const node = make('img', 'rt-image');
    node.src = src;
    node.alt = image.altText;
    if (image.caption) node.title = image.caption;
    return node;
  }

  function renderImage(image, ctx) {
    if (image.kind === 'web') return img(image.src, image);
    if (image.kind === 'indicator') {
      const node = icons().createIndicatorIcon({ icon: image.icon, altText: image.altText });
      node.classList.add('rt-image');
      if (image.caption) node.title = image.caption;
      return node;
    }
    const name = image.kind === 'user' ? 'a!userImage' : 'a!documentImage';
    if (typeof ctx.imageResolver !== 'function') fail(`${name} needs an imageResolver adapter`);
    return img(checkedUrl(ctx.imageResolver(image), IMAGE_PROTOCOLS, `${name} URL`), image);
  }

  function renderList(list, ctx) {
    const node = make(list.ordered ? 'ol' : 'ul', 'rt-list');
    node.dataset.marker = list.marker;
    for (const entry of list.entries) {
      const li = make('li');
      for (const paragraph of entry.paragraphs) {
        const line = make('div', 'rt-line');
        renderInline(paragraph.children, line, ctx);
        li.append(line);
      }
      if (entry.nested) li.append(renderList(entry.nested, ctx));
      node.append(li);
    }
    return node;
  }

  function renderBlocks(blocks, parent, ctx) {
    for (const block of blocks) {
      if (block.kind === 'list') { parent.append(renderList(block, ctx)); continue; }
      const paragraph = make('p', 'rt-paragraph rt-line');
      renderInline(block.children, paragraph, ctx);
      parent.append(paragraph);
    }
  }

  function helpNode(content, id) {
    const wrap = make('span', 'rt-help');
    const button = make('button', 'rt-help-button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Help');
    button.setAttribute('aria-describedby', `${id}-help`);
    const glyph = root.AppianIcons && root.AppianIcons.createStandardIconSvg
      ? root.AppianIcons.createStandardIconSvg('question-circle')
      : make('span', '', '?');
    glyph.setAttribute('aria-hidden', 'true');
    button.append(glyph);
    const tip = make('span', 'rt-help-tip', Array.from(content).slice(0, spec.helpTooltipMaxLength).join(''));
    tip.id = `${id}-help`;
    tip.setAttribute('role', 'tooltip');
    const restore = () => { delete wrap.dataset.dismissed; };
    button.addEventListener('keydown', event => { if (event.key === 'Escape') wrap.dataset.dismissed = ''; });
    button.addEventListener('blur', restore);
    wrap.addEventListener('mouseleave', restore);
    wrap.append(button, tip);
    return wrap;
  }

  function normalize(input) {
    if (!input || typeof input !== 'object') fail('Rich text display properties must be an object');
    for (const key of Object.keys(input)) if (!(key in spec.properties)) fail(`Unknown rich text display property: ${key}`);
    const result = {};
    for (const [key, d] of Object.entries(spec.properties)) {
      const value = input[key] ?? d.default;
      if (d.type === 'Boolean' && typeof value !== 'boolean') fail(`${key} must be Boolean`);
      if (d.type === 'Text' && value !== null && typeof value !== 'string') fail(`${key} must be Text`);
      if (d.values && value !== null) oneOf(key, value, d.values);
      result[key] = value;
    }
    return result;
  }

  /** Shows the full text of a truncated line (preventWrapping) as a tooltip. */
  function revealTruncated(field, event) {
    if (!field.hasAttribute('data-prevent-wrapping') || !(event.target instanceof Element)) return;
    const line = event.target.closest('.rt-line');
    if (!line || !field.contains(line)) return;
    if (line.scrollWidth > line.clientWidth) line.title = line.textContent.trim();
    else line.removeAttribute('title');
  }

  /**
   * a!richTextDisplayField analog. Returns { element, properties, update(patch) }.
   * Dynamic links ({ dynamic: key } or a function) dispatch a bubbling `rt:link` event with
   * detail { key }. adapters.imageResolver(image) returns a URL for a!documentImage / a!userImage.
   */
  function createRichTextDisplayField(input = {}, adapters = {}) {
    const id = `rt-${++nextId}`;
    const element = make('div', 'rt-field');
    const ctx = {
      imageResolver: adapters.imageResolver,
      activate(link, event) {
        if (link.onClick) link.onClick(event);
        element.dispatchEvent(new CustomEvent('rt:link', { bubbles: true, detail: { key: link.key } }));
      }
    };
    const api = { element, properties: null, update };
    element.addEventListener('mouseover', event => revealTruncated(element, event));

    function update(patch = {}) {
      const p = normalize({ ...(api.properties || {}), ...patch });
      const parts = [];
      const describedBy = [];
      if (p.showWhen) {
        const value = make('div', 'rt-value');
        if (p.tooltip) value.title = p.tooltip;
        renderBlocks(buildBlocks(p.value), value, ctx);
        const help = p.helpTooltip && p.labelPosition !== 'COLLAPSED';
        if (p.label || help) {
          const label = make('div', 'rt-label');
          if (p.labelPosition === 'COLLAPSED') label.classList.add('rt-sr-only');
          if (p.label) {
            const labelText = make('span', 'rt-label-text', p.label);
            labelText.id = `${id}-label`;
            label.append(labelText);
          }
          if (help) label.append(helpNode(p.helpTooltip, id));
          parts.push(label);
        }
        const body = make('div', 'rt-body');
        body.append(value);
        if (p.instructions) {
          const instructions = make('div', 'rt-instructions', p.instructions);
          instructions.id = `${id}-instructions`;
          describedBy.push(instructions.id);
          body.append(instructions);
        }
        parts.push(body);
        if (p.accessibilityText) {
          const description = make('span', 'rt-sr-only', p.accessibilityText);
          description.id = `${id}-description`;
          describedBy.push(description.id);
          parts.push(description);
        }
      }

      api.properties = p;
      element.hidden = !p.showWhen;
      for (const name of ['role', 'aria-labelledby', 'aria-describedby', 'data-align', 'data-prevent-wrapping']) element.removeAttribute(name);
      element.dataset.labelPosition = p.labelPosition;
      element.style.setProperty('--rt-margin-above', `var(--rt-space-${p.marginAbove.toLowerCase().replaceAll('_', '-')})`);
      element.style.setProperty('--rt-margin-below', `var(--rt-space-${p.marginBelow.toLowerCase().replaceAll('_', '-')})`);
      if (p.showWhen) {
        if (p.align) element.dataset.align = p.align;
        if (p.preventWrapping) element.dataset.preventWrapping = '';
        if (p.label || describedBy.length) element.setAttribute('role', 'group');
        if (p.label) element.setAttribute('aria-labelledby', `${id}-label`);
        if (describedBy.length) element.setAttribute('aria-describedby', describedBy.join(' '));
      }
      element.replaceChildren(...parts);
      return api;
    }

    return update(input);
  }

  const typed = type => (params = {}) => ({ type, ...params });

  root.AppianRichText = {
    spec,
    createRichTextDisplayField,
    buildBlocks,
    richTextItem: typed('richTextItem'),
    richTextIcon: typed('richTextIcon'),
    richTextImage: typed('richTextImage'),
    richTextBulletedList: typed('richTextBulletedList'),
    richTextNumberedList: typed('richTextNumberedList'),
    richTextListItem: typed('richTextListItem'),
    webImage: typed('webImage'),
    documentImage: typed('documentImage'),
    userImage: typed('userImage'),
    iconIndicator: icon => ({ type: 'iconIndicator', icon })
  };
})(globalThis);
