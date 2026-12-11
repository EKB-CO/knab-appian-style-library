/*
 * a!dropdownField analog.
 * createDropdownField(input) returns { element, properties, update(patch) }.
 * saveInto is not implemented; listen to the native 'input' event for value changes.
 * Load shared/appian-links.js, shared/appian-shared.js and interface_components/inputs/dropdown/properties.js before dropdown.js.
 */
(function (root) {
  'use strict';
  const spec = root.DropdownFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and interface_components/inputs/dropdown/properties.js before dropdown.js');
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

  function createDropdownField(input = {}) {
    const id = `dd-${++nextId}`;
    const element = make('div', 'af-field dd-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'dropdown-field');
      api.properties = p;
      element.hidden = !p.showWhen;
      element.style.setProperty('--af-margin-above', `var(--af-space-${kebab(p.marginAbove)})`);
      element.style.setProperty('--af-margin-below', `var(--af-space-${kebab(p.marginBelow)})`);
      const messages = toMessages(p.validations);
      if (messages.length) element.dataset.invalid = ''; else delete element.dataset.invalid;
      if (!p.showWhen) { element.replaceChildren(); return api; }

      const labels = Array.isArray(p.choiceLabels) ? p.choiceLabels.filter((l) => l != null).map(String) : [];
      const values = Array.isArray(p.choiceValues) ? p.choiceValues.filter((v) => v != null).map(String) : [];

      const selectEl = make('select');
      selectEl.id = `${id}-input`;
      if (p.disabled) selectEl.disabled = true;
      if (p.required) selectEl.required = true;

      if (p.placeholder) {
        const ph = make('option', '', p.placeholder);
        ph.value = '';
        selectEl.append(ph);
      }
      for (let i = 0; i < labels.length; i++) {
        const opt = make('option', '', labels[i]);
        opt.value = values[i] !== undefined ? values[i] : labels[i];
        selectEl.append(opt);
      }
      selectEl.value = p.value != null ? String(p.value) : '';

      const isShowingPlaceholder = !!p.placeholder && p.value == null;
      if (isShowingPlaceholder) element.dataset.showingPlaceholder = '';
      else delete element.dataset.showingPlaceholder;

      const ariaDescribedBy = [];
      if (p.instructions) ariaDescribedBy.push(`${id}-instructions`);
      if (p.accessibilityText) ariaDescribedBy.push(`${id}-description`);
      if (messages.length) ariaDescribedBy.push(`${id}-messages`);
      if (ariaDescribedBy.length) selectEl.setAttribute('aria-describedby', ariaDescribedBy.join(' '));
      if (messages.length) selectEl.setAttribute('aria-invalid', 'true');

      const extras = [];
      if (messages.length) {
        const container = make('div', 'dd-messages');
        container.id = `${id}-messages`;
        container.setAttribute('role', 'alert');
        for (const msg of messages) container.append(make('p', 'dd-message', msg));
        extras.push(container);
      }

      const { labelId } = Shared.renderField(element, id, p, selectEl, extras);
      if (labelId) selectEl.setAttribute('aria-labelledby', labelId);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianDropdownField = { spec, createDropdownField };
})(globalThis);
