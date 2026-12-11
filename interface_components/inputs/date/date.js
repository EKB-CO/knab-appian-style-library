/*
 * a!dateField analog.
 * createDateField(input) returns { element, properties, update(patch) }.
 * value must be an ISO 8601 date string (YYYY-MM-DD) or null.
 * saveInto is not implemented; listen to the native 'input' event on element for value changes.
 * Load shared/appian-links.js, shared/appian-shared.js and date/properties.js before date.js.
 */
(function (root) {
  'use strict';
  const spec = root.DateFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and inputs/date/properties.js before date.js');
  const { make, kebab } = Shared;
  let nextId = 0;

  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

  function toMessages(validations) {
    if (!validations || !validations.length) return [];
    return validations.flatMap((v) => {
      if (!v) return [];
      if (typeof v === 'string') return [v];
      if (typeof v === 'object' && v.message) return [String(v.message)];
      return [String(v)];
    });
  }

  function createDateField(input = {}) {
    const id = `dt-${++nextId}`;
    const element = make('div', 'af-field dt-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'date field');
      if (p.value !== null && typeof p.value === 'string' && !ISO_DATE.test(p.value)) {
        throw new TypeError(`date field value must be a YYYY-MM-DD string or null, got: ${p.value}`);
      }
      api.properties = p;
      element.hidden = !p.showWhen;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      const messages = toMessages(p.validations);
      if (messages.length) element.dataset.invalid = ''; else delete element.dataset.invalid;
      if (!p.showWhen) { element.replaceChildren(); return api; }

      const inputEl = make('input');
      inputEl.type = 'date';
      inputEl.id = `${id}-input`;
      if (p.value) inputEl.value = p.value;
      if (p.placeholder) inputEl.placeholder = p.placeholder;
      if (p.required) inputEl.required = true;
      if (p.readOnly) inputEl.readOnly = true;
      if (p.disabled) inputEl.disabled = true;
      const ariaDescribedBy = [];
      if (p.instructions) ariaDescribedBy.push(`${id}-instructions`);
      if (p.accessibilityText) ariaDescribedBy.push(`${id}-description`);
      if (messages.length) ariaDescribedBy.push(`${id}-messages`);
      if (ariaDescribedBy.length) inputEl.setAttribute('aria-describedby', ariaDescribedBy.join(' '));
      if (messages.length) inputEl.setAttribute('aria-invalid', 'true');

      const extras = [];
      if (messages.length) {
        const container = make('div', 'dt-messages');
        container.id = `${id}-messages`;
        container.setAttribute('role', 'alert');
        for (const msg of messages) container.append(make('p', 'dt-message', msg));
        extras.push(container);
      }

      const { labelId } = Shared.renderField(element, id, p, inputEl, extras);
      if (labelId) inputEl.setAttribute('aria-labelledby', labelId);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianDateField = { spec, createDateField };
})(globalThis);
