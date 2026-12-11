import { TestBed } from '@angular/core/testing';
import '../properties.js';
import type { AppianLinkClick } from '../../shared/angular/appian-links';
import { AppianGridFieldComponent } from './grid-field.component';
import {
  GRID_BORDER_STYLES, GRID_COLUMN_ALIGNS, GRID_COLUMN_BACKGROUNDS, GRID_COLUMN_DEFAULTS, GRID_COLUMN_WIDTHS, GRID_FIELD_DEFAULTS,
  GRID_HEIGHTS, GRID_LABEL_POSITIONS, GRID_PAGING_CONTROLS, GRID_SELECTION_COUNTS, GRID_SELECTION_STYLES, GRID_SPACINGS, sortGridRows,
  type GridColumn, type GridPagingInfo,
} from './grid-field.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
type Spec = { properties: Props; column: { properties: Props } };
const spec = (globalThis as unknown as { GridFieldSpec: Spec }).GridFieldSpec;

type Lead = { name: string; score: number | null; owner?: { name: string } };
const leads: Lead[] = [
  { name: 'Bravo', score: 20, owner: { name: 'Zed' } },
  { name: 'Alpha', score: null, owner: { name: 'Amy' } },
  { name: 'Charlie', score: 5 },
];
const columns: GridColumn<Lead>[] = [
  { label: 'Name', sortField: 'name', value: (row) => ({ type: 'dynamicLink', label: row.name, value: row.name }) },
  { label: 'Score', sortField: 'score', align: 'END', value: (row) => row.score },
  { label: 'Owner', sortField: 'owner.name', value: (row) => row.owner?.name ?? '' },
];

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianGridFieldComponent<Lead>);
  for (const [key, value] of Object.entries({ data: leads, columns, ...inputs })) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const text = () => [...host.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('th, td:not(.gf-select-cell)')].map((c) => c.textContent!.trim()));
  const boxes = () => [...host.querySelectorAll<HTMLInputElement>('tbody input[type=checkbox]')];
  const click = (el: Element | null) => { (el as HTMLElement).click(); fixture.detectChanges(); };
  return { fixture, host, text, boxes, click };
}

describe('AppianGridFieldComponent', () => {
  it('mirrors every grid and column property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: GRID_LABEL_POSITIONS, selectionStyle: GRID_SELECTION_STYLES, spacing: GRID_SPACINGS, height: GRID_HEIGHTS,
      borderStyle: GRID_BORDER_STYLES, showSelectionCount: GRID_SELECTION_COUNTS, pagingControls: GRID_PAGING_CONTROLS,
      align: GRID_COLUMN_ALIGNS, width: GRID_COLUMN_WIDTHS, backgroundColor: GRID_COLUMN_BACKGROUNDS,
    };
    for (const [defaults, props] of [[GRID_FIELD_DEFAULTS, spec.properties], [GRID_COLUMN_DEFAULTS, spec.column.properties]] as const) {
      const keys = Object.keys(defaults);
      expect([...keys].sort()).toEqual(Object.keys(props).sort());
      for (const key of keys) {
        expect((defaults as Record<string, unknown>)[key], key).toEqual(props[key].default);
        expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(props[key].values);
      }
    }
  });

  it('sorts stably with nulls last and dot paths', () => {
    expect(sortGridRows(leads, [{ field: 'score', ascending: true }]).map((r) => r.identifier)).toEqual([3, 1, 2]);
    expect(sortGridRows(leads, [{ field: 'score', ascending: false }]).map((r) => r.identifier)).toEqual([1, 3, 2]);
    expect(sortGridRows(leads, [{ field: 'owner.name', ascending: true }]).map((r) => r.identifier)).toEqual([2, 1, 3]);
  });

  it('renders rows, row headers, links and the empty message', () => {
    const { fixture, host, text } = create({ rowHeader: 1, initialSorts: [{ field: 'name', ascending: true }], label: 'Leads' });
    expect(text()).toEqual([['Alpha', '', 'Amy'], ['Bravo', '20', 'Zed'], ['Charlie', '5', '']]);
    expect(host.querySelector('tbody tr > th[scope=row] button.as-link')!.textContent).toBe('Alpha');
    expect(host.querySelector('thead th[aria-sort]')!.textContent).toContain('Name');
    expect(host.querySelector('table')!.getAttribute('aria-labelledby')).toBe(host.querySelector('.af-label-text')!.id);
    const clicks: AppianLinkClick[] = [];
    fixture.componentInstance.linkClick.subscribe((c) => clicks.push(c));
    (host.querySelector('.as-link') as HTMLElement).click();
    expect(clicks.map((c) => c.value)).toEqual(['Alpha']);
    expect(create({ data: [], emptyGridMessage: 'Nothing' }).text()).toEqual([['Nothing']]);
  });

  it('sorts on header click and reports paging info', () => {
    const paging: GridPagingInfo[] = [];
    const saved: GridPagingInfo[] = [];
    const { fixture, host, text, click } = create({ pagingSaveInto: (p: GridPagingInfo) => saved.push(p) });
    fixture.componentInstance.pagingChange.subscribe((p) => paging.push(p));
    const scoreButton = () => host.querySelectorAll('thead .gf-sort')[1];
    click(scoreButton());
    expect(text().map((r) => r[1])).toEqual(['5', '20', '']);
    click(scoreButton());
    expect(text().map((r) => r[1])).toEqual(['20', '5', '']);
    expect(host.querySelectorAll('thead th')[1].getAttribute('aria-sort')).toBe('descending');
    expect(paging).toEqual(saved);
    expect(paging.at(-1)).toEqual({ startIndex: 1, batchSize: 10, sort: [{ field: 'score', ascending: false }] });
    expect(host.querySelectorAll('thead th')[0].getAttribute('aria-sort')).toBe('none');
    expect(host.querySelectorAll('thead .gf-sort-arrow').length).toBe(1);
    expect(host.querySelectorAll('thead th')[1].querySelector('.gf-sort-arrow')!.getAttribute('data-icon')).toBe('long-arrow-down');
    expect(host.querySelector('.gf-scroll')!.textContent).toContain('Sorted by Score descending');
  });

  it('filters rows with the search box and emits search and refresh', () => {
    const { fixture, host, text, click } = create({ showSearchBox: true, showRefreshButton: true, searchPlaceholder: 'Search leads' });
    const searches: string[] = [];
    let refreshes = 0;
    fixture.componentInstance.search.subscribe((s) => searches.push(s));
    fixture.componentInstance.refresh.subscribe(() => refreshes++);
    const input = host.querySelector<HTMLInputElement>('.gf-search input')!;
    expect(input.placeholder).toBe('Search leads');
    expect(host.querySelector(`label[for="${input.id}"]`)!.textContent).toBe('Search leads');
    input.value = 'zed';
    input.dispatchEvent(new Event('input'));
    expect(text().length).toBe(3);
    click(host.querySelector('.gf-search-button button'));
    expect(text()).toEqual([['Bravo', '20', 'Zed']]);
    input.value = 'ALP';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(text().map((r) => r[0])).toEqual(['Alpha']);
    expect(searches).toEqual(['zed', 'ALP']);
    click(host.querySelector('.gf-refresh button'));
    expect(refreshes).toBe(1);
    expect(host.querySelector('.gf-refresh button')!.getAttribute('aria-label')).toBe('Refresh');
  });

  it('shows the row count footer with first and last buttons', () => {
    const data = Array.from({ length: 12 }, (_, i) => ({ name: `Lead ${i + 1}`, score: i }));
    const { host, text, click } = create({ data, pageSize: 5, pagingControls: 'ROW_COUNT' });
    expect(host.dataset['paging']).toBe('ROW_COUNT');
    const buttons = () => [...host.querySelectorAll<HTMLButtonElement>('.gf-footer button')];
    expect(buttons().map((b) => b.getAttribute('aria-label'))).toEqual(['First page', 'Previous page', 'Next page', 'Last page']);
    click(buttons()[3]);
    expect(text().map((r) => r[0])).toEqual(['Lead 11', 'Lead 12']);
    click(buttons()[0]);
    expect(text()[0][0]).toBe('Lead 1');
    const single = create({ pagingControls: 'ROW_COUNT' }).host;
    const footer = single.querySelector<HTMLElement>('.gf-footer')!;
    expect(footer.hidden).toBe(false);
    expect(footer.querySelector('.gf-count')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('3 items');
    expect(footer.querySelector('.gf-count strong')!.textContent).toBe('3');
  });

  it('pages through rows with the footer', () => {
    const data = Array.from({ length: 12 }, (_, i) => ({ name: `Lead ${i + 1}`, score: i }));
    const { fixture, host, text, click } = create({ data, pageSize: 5 });
    const paging: GridPagingInfo[] = [];
    fixture.componentInstance.pagingChange.subscribe((p) => paging.push(p));
    const footer = host.querySelector('.gf-footer') as HTMLElement;
    const [prev, next] = [...footer.querySelectorAll<HTMLButtonElement>('button')];
    expect(footer.hidden).toBe(false);
    expect(footer.textContent!.replace(/\s+/g, ' ')).toContain('1 – 5 of 12');
    expect(prev.disabled).toBe(true);
    click(next);
    click(next);
    expect(text().map((r) => r[0])).toEqual(['Lead 11', 'Lead 12']);
    expect(next.disabled).toBe(true);
    expect(paging.map((p) => p.startIndex)).toEqual([6, 11]);
    fixture.componentRef.setInput('data', data.slice(0, 7));
    fixture.detectChanges();
    expect(text()[0][0]).toBe('Lead 1');
    expect(create({ data: data.slice(0, 5), pageSize: 5 }).host.querySelector<HTMLElement>('.gf-footer')!.hidden).toBe(true);
  });

  it('selects rows with checkboxes, select-all, required message and disabled rows', () => {
    const selections: number[][] = [];
    const saved: number[][] = [];
    const { fixture, host, boxes, click } = create({
      selectable: true, rowHeader: 1, selectionRequired: true, selectionSaveInto: (s: number[]) => saved.push(s),
      disableRowSelectionWhen: (row: Lead) => row.name === 'Charlie',
    });
    fixture.componentInstance.selectionChange.subscribe((s) => selections.push(s));
    expect(boxes().map((b) => b.getAttribute('aria-label'))).toEqual(['Select Bravo', 'Select Alpha', 'Select Charlie']);
    expect(boxes()[2].disabled).toBe(true);
    click(boxes()[0]);
    expect(host.querySelector('tbody tr')!.hasAttribute('data-selected')).toBe(true);
    expect(host.querySelector('.gf-selection-count')!.textContent).toBe('1 selected');
    const all = host.querySelector<HTMLInputElement>('thead input[type=checkbox]')!;
    expect(all.indeterminate).toBe(true);
    click(all);
    expect(selections.at(-1)).toEqual([1, 2]);
    click(all);
    expect(selections.at(-1)).toEqual([]);
    expect(host.querySelector('.af-errors li')!.textContent).toBe('A selection is required');
    expect(host.querySelector('table')!.getAttribute('aria-describedby')).toContain(host.querySelector('.af-errors')!.id);
    expect(saved).toEqual(selections);
  });

  it('limits selections with maxSelections and supports row highlight clicks', () => {
    const { boxes, click, host } = create({ selectable: true, maxSelections: 1, selectionValue: [2] });
    expect(host.querySelector('thead input')).toBeNull();
    expect(boxes().map((b) => [b.checked, b.disabled])).toEqual([[false, true], [true, false], [false, true]]);
    const highlight = create({ selectable: true, selectionStyle: 'ROW_HIGHLIGHT' });
    highlight.click(highlight.host.querySelectorAll('tbody tr td')[2]);
    expect(highlight.host.querySelectorAll('tbody tr')[0].hasAttribute('data-selected')).toBe(true);
    highlight.click(highlight.host.querySelector('tbody .as-link'));
    expect(highlight.host.querySelectorAll('tbody tr[data-selected]').length).toBe(1);
  });

  it('applies column options, validations and host attributes', () => {
    const { host } = create({
      columns: [
        { label: 'Name', width: '3X', backgroundColor: '#17202b', value: (r: Lead) => r.name },
        { label: 'Score', width: '1X', backgroundColor: 'INFO', helpTooltip: 'Lead score', value: (r: Lead) => r.score },
        { label: 'Hidden', showWhen: false, value: 'x' },
      ],
      validations: 'Check data', borderStyle: 'STANDARD', spacing: 'DENSE', shadeAlternateRows: true, height: 'SHORT',
    });
    expect(host.querySelectorAll('thead th').length).toBe(2);
    expect([...host.querySelectorAll('col')].map((c) => (c as HTMLElement).style.width)).toEqual(['75%', '25%']);
    const cell = host.querySelector('tbody td') as HTMLElement;
    expect(cell.dataset['dark']).toBe('');
    expect(cell.style.background).not.toBe('');
    expect((host.querySelectorAll('tbody tr')[0].children[1] as HTMLElement).dataset['background']).toBe('INFO');
    expect(host.querySelector('thead appian-field-help')).not.toBeNull();
    expect(host.querySelector('.af-errors li')!.textContent).toBe('Check data');
    expect({ ...host.dataset }).toMatchObject({ borderStyle: 'STANDARD', spacing: 'DENSE', shade: 'true', height: 'SHORT' });
  });

  it('rejects invalid configuration', () => {
    expect(() => create({ pageSize: 0 })).toThrow(TypeError);
    expect(() => create({ rowHeader: 4 })).toThrow(TypeError);
    expect(() => create({ columns: [{ label: 'x', width: 'HUGE' }] })).toThrow(TypeError);
    expect(() => create({ columns: [{ label: 'x', sortable: true }] })).toThrow(TypeError);
    expect(() => create({ initialSorts: [{ field: 'name' }] })).toThrow(TypeError);
    expect(() => create({ columns: [{ value: () => ({ nope: 1 }) }] })).toThrow(TypeError);
    expect(create({ showWhen: false }).host.hidden).toBe(true);
  });
});
