/*
 * a!paragraphField analog.
 * createParagraphField(input) returns { element, properties, update(patch) }.
 * saveInto is not implemented; listen to the native 'input' event for value changes.
 * Load shared/appian-links.js, shared/appian-shared.js and interface_components/inputs/paragraph/properties.js before paragraph.js.
 */
(function (root) {
  'use strict';
  const spec = root.ParagraphFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and interface_components/inputs/paragraph/properties.js before paragraph.js');
  const { make, kebab } = Shared;
  let nextId = 0;

  function toMessages(validations) {
    if (!validations || !validations.length) return [];
    return validations.flatMap((v) => {
      if (!v) return [];
      if (typeof v === 'string') return [v];
      if (typeof v === 'object' && v.message) return [String(v.message)];
      return [String(v)];
    });
  }

  function createParagraphField(input = {}) {
    const id = `pf-${++nextId}`;
    const element = make('div', 'af-field pf-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'paragraph-field');
      api.properties = p;
      element.hidden = !p.showWhen;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      const messages = toMessages(p.validations);
      if (messages.length) element.dataset.invalid = ''; else delete element.dataset.invalid;
      if (!p.showWhen) { element.replaceChildren(); return api; }

      element.dataset.height = p.height;

      const textarea = make('textarea');
      textarea.id = `${id}-input`;
      if (p.value) textarea.value = p.value;
      if (p.placeholder) textarea.placeholder = p.placeholder;
      if (p.required) textarea.required = true;
      if (p.readOnly) textarea.readOnly = true;
      if (p.disabled) textarea.disabled = true;
      if (p.characterLimit !== null) textarea.maxLength = p.characterLimit;

      const ariaDescribedBy = [];
      if (p.instructions) ariaDescribedBy.push(`${id}-instructions`);
      if (p.accessibilityText) ariaDescribedBy.push(`${id}-description`);
      if (messages.length) ariaDescribedBy.push(`${id}-messages`);
      if (ariaDescribedBy.length) textarea.setAttribute('aria-describedby', ariaDescribedBy.join(' '));
      if (messages.length) textarea.setAttribute('aria-invalid', 'true');

      const extras = [];

      if (p.showCharacterCount && p.characterLimit !== null) {
        const charCount = make('div', 'pf-char-count');
        const remaining = p.characterLimit - (p.value ? p.value.length : 0);
        charCount.textContent = `${remaining} characters remaining`;
        if (remaining < 0) charCount.dataset.over = '';
        textarea.addEventListener('input', () => {
          const rem = p.characterLimit - textarea.value.length;
          charCount.textContent = `${rem} characters remaining`;
          if (rem < 0) charCount.dataset.over = ''; else delete charCount.dataset.over;
        });
        extras.push(charCount);
      }

      if (messages.length) {
        const container = make('div', 'pf-messages');
        container.id = `${id}-messages`;
        container.setAttribute('role', 'alert');
        for (const msg of messages) container.append(make('p', 'pf-message', msg));
        extras.push(container);
      }

      const { labelId } = Shared.renderField(element, id, p, textarea, extras);
      if (labelId) textarea.setAttribute('aria-labelledby', labelId);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianParagraphField = { spec, createParagraphField };
})(globalThis);
