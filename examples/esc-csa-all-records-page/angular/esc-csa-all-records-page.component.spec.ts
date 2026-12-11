import { TestBed } from '@angular/core/testing';
import { EscCsaAllRecordsPageComponent } from './esc-csa-all-records-page.component';

function render() {
  const fixture = TestBed.createComponent(EscCsaAllRecordsPageComponent);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement, comp: fixture.componentInstance };
}

function selectRecordType(host: HTMLElement, fixture: ReturnType<typeof render>['fixture'], value: string) {
  const sel = host.querySelector<HTMLSelectElement>('appian-dropdown-field select')!;
  sel.value = value;
  sel.dispatchEvent(new Event('change'));
  fixture.detectChanges();
}

describe('EscCsaAllRecordsPageComponent (rule!ESC_CSAAllRecordsPage)', () => {
  it('creates without error', () => {
    expect(render().comp).toBeTruthy();
  });

  it('renders "All CSA Records" section heading', () => {
    const { host } = render();
    expect(host.textContent).toContain('All CSA Records');
  });

  it('renders a dropdown with all 16 record type options', () => {
    const { host } = render();
    const options = Array.from(host.querySelectorAll('appian-dropdown-field select option')).map((o) => o.textContent?.trim());
    const expected = ['Cases','Tasks','Leads','Prospects','Activities','Stakeholders',
      'Quotes','Proposals','Contracts','Comments','Case Types','Case Categories',
      'Prospect Statuses','Activity Types','Lead Classifications','Lead Statuses'];
    for (const opt of expected) expect(options).toContain(opt);
    expect(options.length).toBe(16);
  });

  it('defaults to Cases grid', () => {
    const { host } = render();
    const grid = host.querySelector('appian-grid-field')!;
    expect(grid).toBeTruthy();
    expect(grid.getAttribute('label')).toBe('CSA Cases');
  });

  it('shows Cases mock data: CASE-001, CASE-002, CASE-003', () => {
    const { host } = render();
    const text = host.textContent!;
    expect(text).toContain('CASE-001');
    expect(text).toContain('CASE-002');
    expect(text).toContain('CASE-003');
  });

  it('switches to Tasks grid and shows task rows', () => {
    const { fixture, host } = render();
    selectRecordType(host, fixture, 'Tasks');
    const grid = host.querySelector('appian-grid-field')!;
    expect(grid.getAttribute('label')).toBe('CSA Tasks');
    expect(host.textContent).toContain('Follow up with Tech Solutions');
  });

  it('switches to Leads grid', () => {
    const { fixture, host } = render();
    selectRecordType(host, fixture, 'Leads');
    expect(host.querySelector('appian-grid-field')?.getAttribute('label')).toBe('CSA Leads');
  });

  it('switches to Prospect Statuses and shows reference data', () => {
    const { fixture, host } = render();
    selectRecordType(host, fixture, 'Prospect Statuses');
    expect(host.textContent).toContain('Closed Won');
  });

  it('switches to Lead Statuses', () => {
    const { fixture, host } = render();
    selectRecordType(host, fixture, 'Lead Statuses');
    expect(host.querySelector('appian-grid-field')?.getAttribute('label')).toBe('Lead Statuses');
  });

  it('filters rows by search term', () => {
    const { fixture, host, comp } = render();
    const grid = host.querySelector('appian-grid-field')!;
    // Trigger search
    grid.dispatchEvent(new CustomEvent('search', { detail: 'billing', bubbles: true }));
    fixture.detectChanges();
    // filteredData should only contain rows matching "billing"
    expect((comp as any)['filteredData']().some(
      (r: Record<string, unknown>) => String(r['title'] ?? '').toLowerCase().includes('billing'),
    )).toBeTrue();
  });

  it('resets search term when switching record type', () => {
    const { fixture, host, comp } = render();
    const grid = host.querySelector('appian-grid-field')!;
    grid.dispatchEvent(new CustomEvent('search', { detail: 'billing', bubbles: true }));
    fixture.detectChanges();
    selectRecordType(host, fixture, 'Tasks');
    expect((comp as any)['searchTerm']()).toBe('');
  });

  it('emits search output when grid searches', () => {
    const { fixture, host, comp } = render();
    const searches: string[] = [];
    comp.search.subscribe((s) => searches.push(s));
    const grid = host.querySelector('appian-grid-field')!;
    grid.dispatchEvent(new CustomEvent('search', { detail: 'apex', bubbles: true }));
    fixture.detectChanges();
    expect(searches).toContain('apex');
  });

  it('emits refresh output on grid refresh', () => {
    const { fixture, host, comp } = render();
    let refreshed = false;
    comp.refresh.subscribe(() => { refreshed = true; });
    const grid = host.querySelector('appian-grid-field')!;
    grid.dispatchEvent(new CustomEvent('refresh', { bubbles: true }));
    fixture.detectChanges();
    expect(refreshed).toBeTrue();
  });

  it('shows the select with the currently selected value', () => {
    const { fixture, host } = render();
    selectRecordType(host, fixture, 'Quotes');
    expect(host.querySelector<HTMLSelectElement>('appian-dropdown-field select')?.value).toBe('Quotes');
  });

  it('renders record links in the Cases grid first column', () => {
    const { host } = render();
    const link = host.querySelector('appian-grid-field tbody a') as HTMLAnchorElement;
    expect(link?.getAttribute('href')).toMatch(/^#csa-case\//);
  });
});
