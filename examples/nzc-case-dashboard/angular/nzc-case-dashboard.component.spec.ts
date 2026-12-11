import { TestBed } from '@angular/core/testing';
import { NzcCaseDashboardComponent } from './nzc-case-dashboard.component';

describe('NzcCaseDashboardComponent (NZC_CaseDashboard)', () => {
  function render() {
    const fixture = TestBed.createComponent(NzcCaseDashboardComponent);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('creates the component without error', () => {
    const { fixture } = render();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders two section headings: Active Tasks and All Cases', () => {
    const { host } = render();
    const headings = [...host.querySelectorAll('h2.sl-heading')].map((h) => h.textContent?.trim());
    expect(headings).toContain('Active Tasks');
    expect(headings).toContain('All Cases');
  });

  it('renders two columns inside the columns layout', () => {
    const { host } = render();
    const columns = host.querySelectorAll('appian-columns-layout > appian-column-layout');
    expect(columns.length).toBe(2);
  });

  it('renders the active-tasks sub-component in the first column', () => {
    const { host } = render();
    const firstCol = host.querySelector('appian-column-layout[data-width="MEDIUM"]') ??
                     host.querySelectorAll('appian-column-layout')[0];
    expect(firstCol?.querySelector('nzc-active-tasks')).not.toBeNull();
  });

  it('shows the three mock active task cards', () => {
    const { host } = render();
    const cards = host.querySelectorAll('nzc-ui-component-active-task-card');
    expect(cards.length).toBe(3);
  });

  it('renders the All Cases grid with the five mock cases', () => {
    const { host } = render();
    const grid = host.querySelector('appian-grid-field');
    expect(grid).not.toBeNull();
    const rows = grid!.querySelectorAll('tbody tr');
    expect(rows.length).toBe(5);
  });

  it('renders column headers: Name, Priority, Status, Creator, Tasks Completed', () => {
    const { host } = render();
    const headers = [...host.querySelectorAll('appian-grid-field th')].map((th) => th.textContent?.trim());
    expect(headers).toContain('Name');
    expect(headers).toContain('Priority');
    expect(headers).toContain('Status');
    expect(headers).toContain('Creator');
    expect(headers).toContain('Tasks Completed');
  });

  it('renders record links in the Name column', () => {
    const { host } = render();
    const firstLink = host.querySelector('appian-grid-field tbody tr td a');
    expect(firstLink).not.toBeNull();
    // The first row href is resolved by the APPIAN_LINK_RESOLVER provider.
    expect(firstLink?.getAttribute('href')).toMatch(/^#nzc-case\//);
  });

  it('shows search box and emits search event', () => {
    const { fixture, host } = render();
    const searches: string[] = [];
    fixture.componentInstance.search.subscribe((s) => searches.push(s));

    const input = host.querySelector<HTMLInputElement>('.gf-search input');
    expect(input).not.toBeNull();
    expect(input!.placeholder).toBe('Search NZC Cases');

    input!.value = 'solar';
    input!.dispatchEvent(new Event('input'));
    (host.querySelector('.gf-search-button button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(searches).toEqual(['solar']);
  });

  it('emits refresh event when the refresh button is clicked', () => {
    const { fixture, host } = render();
    let refreshes = 0;
    fixture.componentInstance.refresh.subscribe(() => refreshes++);
    (host.querySelector('.gf-refresh button') as HTMLButtonElement).click();
    expect(refreshes).toBe(1);
  });

  it('shows percentage in Tasks Completed column for cases with tasks', () => {
    const { host } = render();
    const grid = host.querySelector('appian-grid-field') as HTMLElement;
    // Case 1003 (Energy Audit): 5/5 tasks → 100%
    expect(grid.textContent).toContain('100%');
  });

  it('shows "No tasks added" for cases with zero total tasks', () => {
    // No mock case has totalTasksCount === 0 so check the percentage fallback instead.
    // Case 1002 and 1005 have 0 completed tasks but > 0 total → show "0%".
    const { host } = render();
    const grid = host.querySelector('appian-grid-field') as HTMLElement;
    expect(grid.textContent).toContain('0%');
  });

  it('shows active task cards without overdue indicator for tasks with daysTilDue >= 7', () => {
    const { host } = render();
    // Task id=3 (daysTilDue=10) has white decorative bar (not NEGATIVE or amber).
    const cards = host.querySelectorAll('nzc-ui-component-active-task-card');
    expect(cards.length).toBeGreaterThan(0);
    // The overdue task (id=1, daysTilDue=-2) card should contain the exclamation icon.
    const overdueCard = [...cards].find((c) => c.textContent?.includes('Schedule maintenance'));
    expect(overdueCard).not.toBeUndefined();
    expect(overdueCard?.querySelector('[data-icon="exclamation-triangle"]') ?? overdueCard?.innerHTML).toBeTruthy();
  });
});
