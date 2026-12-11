/*
 * a!gridField (read-only grid) analog for client-side data.
 * createGridField(input, adapters) returns { element, properties, state, update(patch) }.
 * Rows are identified by their 1-based index in `data` (fv!identifier). Column values are
 * functions (row, identifier) returning text, Nodes, link objects or arrays.
 * Events (bubbling CustomEvents on element):
 *   'gf:select' detail { selection }            also calls selectionSaveInto(selection)
 *   'gf:sort'   detail { pagingInfo }           also calls pagingSaveInto(pagingInfo)
 *   'gf:page'   detail { pagingInfo }           also calls pagingSaveInto(pagingInfo)
 *   'gf:search' detail { searchText }           after the search box filters the rows
 *   'gf:refresh' detail {}                      the refresh button was pressed; call update({ data })
 * pagingInfo = { startIndex, batchSize, sort: [{ field, ascending }] } (a!pagingInfo shape).
 * Sort arrows need icons/icons.js; the search box and refresh button also need
 * button-array-layout/button-array-layout.js.
 */
(function (root) {
  const spec = root.GridFieldSpec;
  const Shared = root.AppianShared;
  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and grid-field/properties.js before grid-field.js');
  const { make, isHex, isDarkHex } = Shared;
  const columnSpec = { properties: spec.column.properties };
  const HIGHLIGHT_ONLY = ['ROW_HIGHLIGHT', 'SUBTLE_HIGHLIGHT'];
  const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"], [role="link"], [tabindex]';
  let nextId = 0;

  function checkSorts(value, key) {
    if (value === null) return [];
    const list = Array.isArray(value) ? value : [value];
    for (const sort of list) {
      if (!sort || typeof sort.field !== 'string' || typeof sort.ascending !== 'boolean') throw new TypeError(`${key} items must be { field: Text, ascending: Boolean }`);
    }
    return list.map(({ field, ascending }) => ({ field, ascending }));
  }

  function checkFunction(value, key) {
    if (value !== null && typeof value !== 'function') throw new TypeError(`${key} must be a function`);
  }

  function normalize(input) {
    const p = Shared.normalizeProps(spec, input, 'grid field');
    if (p.data === null) p.data = [];
    if (!Array.isArray(p.data)) throw new TypeError('data must be an array');
    const columns = p.columns === null ? [] : Array.isArray(p.columns) ? p.columns : [p.columns];
    p.columns = columns.map((column) => {
      const c = Shared.normalizeProps(columnSpec, column, 'grid column');
      if (c.sortField === '') c.sortField = null;
      return c;
    });
    if (p.pageSize === null || p.pageSize < 1) throw new TypeError('pageSize must be at least 1');
    p.initialSorts = checkSorts(p.initialSorts, 'initialSorts');
    p.secondarySorts = checkSorts(p.secondarySorts, 'secondarySorts');
    checkFunction(p.pagingSaveInto, 'pagingSaveInto');
    checkFunction(p.selectionSaveInto, 'selectionSaveInto');
    checkFunction(p.disableRowSelectionWhen, 'disableRowSelectionWhen');
    const selection = p.selectionValue === null ? [] : Array.isArray(p.selectionValue) ? p.selectionValue : [p.selectionValue];
    for (const id of selection) if (!Number.isInteger(id)) throw new TypeError('selectionValue must contain Integer identifiers');
    p.selectionValue = selection;
    if (p.maxSelections !== null && p.maxSelections < 1) throw new TypeError('maxSelections must be at least 1');
    if (p.rowHeader !== null && (p.rowHeader < 1 || p.rowHeader > p.columns.length)) throw new TypeError('rowHeader must be a 1-based column index');
    p.validations = (p.validations === null ? [] : [].concat(p.validations)).filter((message) => message !== '' && message !== null);
    return p;
  }

  const read = (row, field) => field.split('.').reduce((value, key) => (value === null || value === undefined ? undefined : value[key]), row);

  function iconSvg(key) {
    if (!root.AppianIcons) throw new Error('Load icons/icons.js to use grid sort arrows and the search box');
    return root.AppianIcons.createStandardIconSvg(key);
  }

  function buttons() {
    if (!root.AppianButtonArrayLayout) throw new Error('Load button-array-layout/ to use the grid search box or refresh button');
    return root.AppianButtonArrayLayout;
  }

  // Text a cell value shows, used by the search box.
  function plainText(value) {
    if (value === null || value === undefined || value === false) return '';
    if (Array.isArray(value)) return value.map(plainText).join(' ');
    if (typeof Node !== 'undefined' && value instanceof Node) return value.textContent;
    if (typeof value === 'object') return value.label === null || value.label === undefined ? '' : String(value.label);
    return String(value);
  }

  // Missing values sort last in both directions.
  function compareValues(a, b, ascending) {
    const aMissing = a === null || a === undefined;
    const bMissing = b === null || b === undefined;
    if (aMissing || bMissing) return aMissing === bMissing ? 0 : aMissing ? 1 : -1;
    const result = comparePresent(a, b);
    return ascending ? result : -result;
  }

  function comparePresent(a, b) {
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (a instanceof Date && b instanceof Date) return a - b;
    if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
  }

  function createGridField(input = {}, adapters = {}) {
    const id = `gf-${++nextId}`;
    const element = make('div', 'af-field gf-field');
    const state = { startIndex: 1, sort: null, selection: [], touched: false, searchDraft: '', search: '' };
    const api = { element, properties: null, state, update };

    const emit = (name, detail) => element.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
    const activeSorts = (p) => (state.sort ? [state.sort] : p.initialSorts);
    const pagingInfo = (p) => ({ startIndex: state.startIndex, batchSize: p.pageSize, sort: activeSorts(p).map((s) => ({ ...s })) });

    function sortedRows(p) {
      let rows = p.data.map((row, index) => ({ row, identifier: index + 1 }));
      const query = p.showSearchBox ? state.search.trim().toLowerCase() : '';
      if (query) {
        const columns = p.columns.filter((column) => column.showWhen);
        rows = rows.filter((entry) => columns.some((column) => {
          const value = typeof column.value === 'function' ? column.value(entry.row, entry.identifier) : column.value;
          return plainText(value).toLowerCase().includes(query);
        }));
      }
      const sorts = [...activeSorts(p), ...p.secondarySorts];
      if (!sorts.length) return rows;
      return rows.sort((x, y) => {
        for (const { field, ascending } of sorts) {
          const result = compareValues(read(x.row, field), read(y.row, field), ascending);
          if (result) return result;
        }
        return x.identifier - y.identifier;
      });
    }

    function isDisabled(p, entry) {
      return Boolean(p.disableRowSelectionWhen && p.disableRowSelectionWhen(entry.row, entry.identifier));
    }

    function setSelection(next) {
      const p = api.properties;
      state.selection = next;
      state.touched = true;
      if (p.selectionSaveInto) p.selectionSaveInto([...next]);
      emit('gf:select', { selection: [...next] });
      render();
    }

    function toggle(identifier) {
      const p = api.properties;
      const selected = state.selection.includes(identifier);
      if (!selected && p.maxSelections !== null && state.selection.length >= p.maxSelections) return;
      setSelection(selected ? state.selection.filter((value) => value !== identifier) : [...state.selection, identifier]);
    }

    function changePaging(name, startIndex, sort) {
      const p = api.properties;
      state.startIndex = startIndex;
      if (sort !== undefined) state.sort = sort;
      const info = pagingInfo(p);
      if (p.pagingSaveInto) p.pagingSaveInto(info);
      emit(name, { pagingInfo: info });
      render();
    }

    function headerCell(p, column, index) {
      const th = make('th');
      th.scope = 'col';
      th.dataset.align = column.align;
      const primary = activeSorts(p)[0];
      const text = make('div', 'gf-header-text');
      th.append(text);
      if (column.sortField) {
        th.className = 'gf-sortable';
        const active = Boolean(primary && primary.field === column.sortField);
        th.setAttribute('aria-sort', active ? (primary.ascending ? 'ascending' : 'descending') : 'none');
        const button = make('button', 'gf-sort', column.label);
        button.type = 'button';
        button.dataset.gfKey = `sort-${index}`;
        button.addEventListener('click', () => {
          const ascending = !(active && primary.ascending);
          changePaging('gf:sort', 1, { field: column.sortField, ascending });
        });
        text.append(button);
        if (active) {
          const arrow = iconSvg(primary.ascending ? 'long-arrow-up' : 'long-arrow-down');
          arrow.classList.add('gf-sort-arrow');
          th.append(arrow);
        }
      } else if (column.label) {
        text.append(column.label);
      }
      if (column.helpTooltip) text.append(' ', Shared.helpNode(column.helpTooltip, `${id}-col-${index}`));
      if (column.accessibilityText) text.append(make('span', 'af-sr-only', column.accessibilityText));
      return th;
    }

    function runSearch() {
      state.search = state.searchDraft;
      state.startIndex = 1;
      emit('gf:search', { searchText: state.search });
      render();
    }

    function searchBox(p) {
      const area = make('div', 'gf-search');
      const field = make('div', 'gf-search-input');
      const input = make('input');
      input.type = 'text';
      input.id = `${id}-search`;
      input.placeholder = p.searchPlaceholder;
      input.value = state.searchDraft;
      input.dataset.gfKey = 'search';
      input.addEventListener('input', () => { state.searchDraft = input.value; });
      input.addEventListener('keydown', (event) => { if (event.key === 'Enter') runSearch(); });
      const label = make('label', 'af-sr-only', p.searchPlaceholder);
      label.htmlFor = input.id;
      const icon = iconSvg('search');
      icon.classList.add('gf-search-icon');
      field.append(label, icon, input);
      const button = buttons().createButtonWidget({ label: 'Search', size: 'SMALL' });
      button.button.dataset.gfKey = 'search-button';
      button.element.addEventListener('bw:click', (event) => { event.stopPropagation(); runSearch(); });
      const layout = make('div', 'bal-layout gf-search-button');
      layout.dataset.align = 'START';
      layout.append(button.element);
      area.append(field, layout);
      return area;
    }

    function refreshButton() {
      const button = buttons().createButtonWidget({ icon: 'refresh', size: 'SMALL', color: 'SECONDARY', accessibilityText: 'Refresh' });
      button.button.dataset.gfKey = 'refresh';
      button.element.addEventListener('bw:click', (event) => { event.stopPropagation(); emit('gf:refresh', {}); });
      const layout = make('div', 'bal-layout gf-refresh');
      layout.dataset.align = 'END';
      layout.append(button.element);
      return layout;
    }

    function pageButton(key, text, label, disabled, startIndex) {
      const button = make('button', 'gf-page-button', text);
      button.type = 'button';
      button.dataset.gfKey = key;
      button.setAttribute('aria-label', label);
      button.disabled = disabled;
      button.addEventListener('click', () => changePaging('gf:page', startIndex));
      return button;
    }

    function bodyCell(p, column, index, entry) {
      const cell = make(p.rowHeader === index + 1 ? 'th' : 'td');
      if (cell.tagName === 'TH') cell.scope = 'row';
      cell.dataset.align = column.align;
      if (isHex(column.backgroundColor)) {
        cell.style.background = column.backgroundColor;
        if (isDarkHex(column.backgroundColor)) cell.dataset.dark = '';
      } else if (column.backgroundColor !== 'NONE') {
        cell.dataset.background = column.backgroundColor;
      }
      const value = typeof column.value === 'function' ? column.value(entry.row, entry.identifier) : column.value;
      Shared.append(cell, value, adapters);
      return cell;
    }

    function render() {
      const p = api.properties;
      const focusKey = element.contains(document.activeElement) ? document.activeElement.dataset.gfKey : undefined;
      element.hidden = !p.showWhen;
      element.dataset.spacing = p.spacing;
      element.dataset.height = p.height;
      element.dataset.borderStyle = p.borderStyle;
      element.dataset.shade = String(p.shadeAlternateRows);
      element.dataset.selectable = String(p.selectable);
      element.dataset.selectionStyle = p.selectionStyle;
      element.dataset.paging = p.pagingControls;
      if (!p.showWhen) { element.replaceChildren(); return; }

      const columns = p.columns.map((column, index) => ({ column, index })).filter(({ column }) => column.showWhen);
      const rows = sortedRows(p);
      const total = rows.length;
      const lastStart = Math.max(1, Math.floor((total - 1) / p.pageSize) * p.pageSize + 1);
      if (state.startIndex > lastStart) state.startIndex = lastStart;
      const page = rows.slice(state.startIndex - 1, state.startIndex - 1 + p.pageSize);
      const highlightOnly = HIGHLIGHT_ONLY.includes(p.selectionStyle);
      const atMax = p.maxSelections !== null && state.selection.length >= p.maxSelections;

      const table = make('table', 'gf-table');
      const colgroup = make('colgroup');
      if (p.selectable) colgroup.append(make('col', 'gf-select-col'));
      const relative = columns.filter(({ column }) => /X$/.test(column.width) || column.width === 'AUTO');
      const units = relative.reduce((sum, { column }) => sum + (column.width === 'AUTO' ? 0 : parseInt(column.width, 10)), 0);
      for (const { column } of columns) {
        const col = make('col');
        col.dataset.width = column.width;
        if (/X$/.test(column.width)) col.style.width = `${(parseInt(column.width, 10) / units) * 100}%`;
        colgroup.append(col);
      }

      const headRow = make('tr');
      if (p.selectable) {
        const th = make('th', 'gf-select-cell');
        th.scope = 'col';
        const selectable = page.filter((entry) => !isDisabled(p, entry));
        if (!highlightOnly && p.maxSelections === null && selectable.length) {
          const all = make('input');
          all.type = 'checkbox';
          all.dataset.gfKey = 'select-all';
          all.setAttribute('aria-label', 'Select all rows on this page');
          const count = selectable.filter((entry) => state.selection.includes(entry.identifier)).length;
          all.checked = count === selectable.length;
          all.indeterminate = count > 0 && count < selectable.length;
          all.addEventListener('change', () => {
            const ids = selectable.map((entry) => entry.identifier);
            setSelection(all.checked
              ? [...state.selection, ...ids.filter((value) => !state.selection.includes(value))]
              : state.selection.filter((value) => !ids.includes(value)));
          });
          th.append(all);
        } else {
          th.append(make('span', 'af-sr-only', 'Selection'));
        }
        headRow.append(th);
      }
      for (const { column, index } of columns) headRow.append(headerCell(p, column, index));
      const thead = make('thead');
      thead.append(headRow);

      const tbody = make('tbody');
      if (!page.length) {
        const tr = make('tr', 'gf-empty');
        const td = make('td', '', p.emptyGridMessage);
        td.colSpan = columns.length + (p.selectable ? 1 : 0) || 1;
        tr.append(td);
        tbody.append(tr);
      }
      for (const entry of page) {
        const tr = make('tr', 'gf-row');
        const selected = state.selection.includes(entry.identifier);
        if (p.selectable && selected) tr.dataset.selected = '';
        let checkbox = null;
        if (p.selectable) {
          const disabled = isDisabled(p, entry) || (!selected && atMax);
          if (disabled) tr.dataset.disabled = '';
          const td = make('td', 'gf-select-cell');
          checkbox = make('input');
          checkbox.type = 'checkbox';
          checkbox.checked = selected;
          checkbox.disabled = disabled;
          checkbox.dataset.gfKey = `select-${entry.identifier}`;
          checkbox.addEventListener('change', () => toggle(entry.identifier));
          td.append(checkbox);
          tr.append(td);
          if (highlightOnly && !disabled) {
            tr.addEventListener('click', (event) => {
              if (event.target.closest(INTERACTIVE)) return;
              toggle(entry.identifier);
            });
          }
        }
        for (const { column, index } of columns) tr.append(bodyCell(p, column, index, entry));
        if (checkbox) {
          const header = tr.querySelector('th[scope="row"]');
          const name = header ? header.textContent.trim() : '';
          checkbox.setAttribute('aria-label', name ? `Select ${name}` : `Select row ${entry.identifier}`);
        }
        tbody.append(tr);
      }
      if (columns.some(({ column }) => column.sortField)) table.append(make('caption', 'af-sr-only', 'Column headers with buttons are sortable'));
      table.append(colgroup, thead, tbody);

      const primary = activeSorts(p)[0];
      const sortedColumn = primary && columns.find(({ column }) => column.sortField === primary.field);
      const itemsStatus = make('span', 'af-sr-only', `${total} ${total === 1 ? 'item' : 'items'} available`);
      itemsStatus.setAttribute('aria-live', 'polite');
      itemsStatus.setAttribute('aria-atomic', 'true');
      const sortStatus = make('span', 'af-sr-only', sortedColumn ? `Sorted by ${sortedColumn.column.label} ${primary.ascending ? 'ascending' : 'descending'}` : '');
      sortStatus.setAttribute('aria-live', 'polite');
      const scroll = make('div', 'gf-scroll');
      scroll.append(itemsStatus, sortStatus, table);
      const toolbar = make('div', 'gf-toolbar');
      if (p.showSearchBox || p.showRefreshButton) {
        toolbar.dataset.tools = '';
        if (p.showSearchBox) toolbar.append(searchBox(p));
        if (p.showRefreshButton) toolbar.append(refreshButton());
      }
      const showCount = p.showSelectionCount === 'ON' || (p.showSelectionCount === 'AUTO' && p.selectable && state.selection.length > 0);
      if (showCount) {
        const count = make('span', 'gf-selection-count', `${state.selection.length} selected`);
        count.setAttribute('aria-live', 'polite');
        toolbar.append(count);
      }

      const footer = make('div', 'gf-footer');
      const rowCount = p.pagingControls === 'ROW_COUNT';
      const paged = total > p.pageSize;
      footer.hidden = !paged && !rowCount;
      if (paged) {
        const end = Math.min(state.startIndex + p.pageSize - 1, total);
        const range = make('span', 'gf-page-range', `${state.startIndex} – ${end}`);
        const atStart = state.startIndex <= 1;
        const atEnd = state.startIndex + p.pageSize > total;
        const prev = pageButton('prev', '\u2039', 'Previous page', atStart, Math.max(1, state.startIndex - p.pageSize));
        const next = pageButton('next', '\u203a', 'Next page', atEnd, state.startIndex + p.pageSize);
        if (rowCount) {
          footer.append(
            pageButton('first', '\u00ab', 'First page', atStart, 1), prev, range, document.createTextNode(` of ${total}`), next,
            pageButton('last', '\u00bb', 'Last page', atEnd, lastStart),
          );
        } else {
          footer.append(range, document.createTextNode(` of ${total}`), prev, next);
        }
      } else if (rowCount) {
        const word = total === 1 ? 'item' : 'items';
        const status = make('span', 'af-sr-only', `${total} ${word}`);
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');
        const count = make('span', 'gf-count');
        count.setAttribute('aria-hidden', 'true');
        count.append(make('strong', '', String(total)), ` ${word}`);
        footer.append(status, count);
      }

      const messages = [...p.validations];
      if (p.selectable && p.selectionRequired && state.touched && !state.selection.length) {
        messages.push(p.selectionRequiredMessage || 'A selection is required');
      }
      const errors = make('ul', 'af-errors');
      errors.id = `${id}-errors`;
      errors.setAttribute('aria-live', 'polite');
      for (const message of messages) errors.append(make('li', '', message));

      const body = make('div', 'gf-body');
      body.append(toolbar, scroll, footer);
      const { labelId, describedBy } = Shared.renderField(element, id, p, body, [errors]);
      if (labelId) table.setAttribute('aria-labelledby', labelId);
      const described = [describedBy, messages.length ? errors.id : null].filter(Boolean).join(' ');
      if (described) table.setAttribute('aria-describedby', described);

      if (focusKey) {
        const target = element.querySelector(`[data-gf-key="${focusKey}"]`);
        if (target && !target.disabled) target.focus();
        else if (['first', 'prev', 'next', 'last'].includes(focusKey)) footer.querySelector('button:not(:disabled)')?.focus();
      }
    }

    function update(patch = {}) {
      const p = normalize({ ...(api.properties || {}), ...patch });
      const first = api.properties === null;
      api.properties = p;
      if (first || 'data' in patch) state.startIndex = 1;
      if (first || 'initialSorts' in patch) state.sort = null;
      if (first || 'selectionValue' in patch) { state.selection = [...p.selectionValue]; state.touched = false; }
      render();
      return api;
    }

    update(input);
    return api;
  }

  root.AppianGridField = { spec, createGridField };
})(globalThis);
