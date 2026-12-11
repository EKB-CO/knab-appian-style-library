/*
 * a!recordActionField analog for client-side actions.
 * createRecordActionField(input) returns { element, properties, update(patch) }.
 * Event (bubbling CustomEvent on element): 'raf:action' detail { action, identifier }.
 * Needs button-array-layout/button-array-layout.js (and icons/icons.js for icons).
 */
(function (root) {
  const spec = root.RecordActionFieldSpec;
  const Shared = root.AppianShared;
  const Buttons = root.AppianButtonArrayLayout;
  if (!spec || !Shared || !Buttons) throw new Error('Load shared/appian-links.js, shared/appian-shared.js, button-array-layout/ and record-action-field/properties.js before record-action-field.js');
  const { make } = Shared;
  const actionSpec = { properties: spec.action.properties };
  let nextId = 0;

  function createRecordActionField(input = {}) {
    const id = `raf-${++nextId}`;
    const element = make('div', 'af-field raf-field');
    const api = { element, properties: null, update };

    function update(patch = {}) {
      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, 'record action field');
      const list = p.actions === null ? [] : Array.isArray(p.actions) ? p.actions : [p.actions];
      p.actions = list.map((item) => Shared.normalizeProps(actionSpec, item, 'record action item'));
      api.properties = p;
      element.hidden = !p.showWhen;
      element.dataset.style = p.style;
      element.dataset.align = p.align;
      if (!p.showWhen) { element.replaceChildren(); return api; }

      const sidebar = p.style === 'SIDEBAR';
      const buttons = p.actions.map((item) => {
        const widget = Buttons.createButtonWidget({
          label: p.display === 'ICON' ? '' : item.label,
          icon: p.display === 'LABEL' ? '' : item.icon,
          tooltip: p.display === 'ICON' ? item.label : '',
          accessibilityText: p.display === 'ICON' ? item.label : item.description ? `- ${item.description}` : '',
          size: 'SMALL',
          color: 'SECONDARY',
          width: sidebar ? 'FILL' : 'MINIMIZE',
        });
        widget.element.addEventListener('bw:click', (event) => {
          event.stopPropagation();
          element.dispatchEvent(new CustomEvent('raf:action', { bubbles: true, detail: { action: item.action, identifier: item.identifier } }));
        });
        return widget.element;
      });
      const layout = make('div', 'bal-layout');
      layout.dataset.align = p.align;
      layout.append(...buttons);
      const inner = make('div', 'raf-inner');
      inner.append(layout);
      const actions = make('div', 'raf-actions');
      actions.append(inner);
      const { describedBy } = Shared.renderField(element, id, { ...p, label: '', labelPosition: 'COLLAPSED', instructions: '', helpTooltip: '' }, actions);
      if (describedBy) actions.setAttribute('aria-describedby', describedBy);
      return api;
    }

    update(input);
    return api;
  }

  root.AppianRecordActionField = { spec, createRecordActionField };
})(globalThis);
