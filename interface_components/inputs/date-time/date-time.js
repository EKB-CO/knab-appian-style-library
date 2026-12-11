/*
 * a!dateTimeField analog.
 * createDateTimeField(input) returns { element, properties, update(patch) }.
 * saveInto is not implemented; listen to the native 'input' event for value changes.
 * Load shared/appian-links.js, shared/appian-shared.js and interface_components/inputs/date-time/properties.js before date-time.js.
 */
(function (root) {
  'use strict';
  const spec = root.DateTimeFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and interface_components/inputs/date-time/properties.js before date-time.js');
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

  function createDateTimeField(input = {}) {
    const id = `dtm-${++nextId}`;
    const element = make('div', 'af-field dtm-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'date-time-field');
      api.properties = p;
      element.hidden = !p.showWhen;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      const messages = toMessages(p.validations);
      if (messages.length) element.dataset.invalid = ''; else delete element.dataset.invalid;
      if (!p.showWhen) { element.replaceChildren(); return api; }

      const inputEl = make('input');
      inputEl.type = 'datetime-local';
      inputEl.id = `${id}-input`;
      if (p.value !== null) inputEl.value = p.value;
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
        const container = make('div', 'dtm-messages');
        container.id = `${id}-messages`;
        container.setAttribute('role', 'alert');
        for (const msg of messages) container.append(make('p', 'dtm-message', msg));
        extras.push(container);
      }

      const { labelId } = Shared.renderField(element, id, p, inputEl, extras);
      if (labelId) inputEl.setAttribute('aria-labelledby', labelId);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianDateTimeField = { spec, createDateTimeField };
})(globalThis);
