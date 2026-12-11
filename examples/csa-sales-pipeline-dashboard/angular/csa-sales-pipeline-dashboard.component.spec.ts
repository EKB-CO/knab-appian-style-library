import { TestBed } from '@angular/core/testing';
import { CsaSalesPipelineDashboardComponent } from './csa-sales-pipeline-dashboard.component';

describe('CsaSalesPipelineDashboardComponent (CSA Sales Pipeline Dashboard)', () => {
  function render() {
    const fixture = TestBed.createComponent(CsaSalesPipelineDashboardComponent);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('creates the component without error', () => {
    const { fixture } = render();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the billboard with the Sales Pipeline title and four KPI stamps', () => {
    const { host } = render();
    const billboard = host.querySelector('csa-billboard') as HTMLElement;
    expect(billboard).toBeTruthy();
    // The billboard contains 4 KPI stamps (one per kpi item)
    const kpiStamps = billboard.querySelectorAll('appian-stamp-field');
    expect(kpiStamps.length).toBe(4);
    // Billboard title text should appear
    expect(billboard.textContent).toContain('Sales Pipeline');
    expect(billboard.textContent).toContain('Customer Service Auto');
  });

  it('renders KPI labels for all four KPI tiles', () => {
    const { host } = render();
    const billboard = host.querySelector('csa-billboard') as HTMLElement;
    const text = billboard.textContent ?? '';
    expect(text).toContain('Open Leads');
    expect(text).toContain('Prospects');
    expect(text).toContain('Alerts');
    expect(text).toContain('My Tasks');
  });

  it('renders three columns in the main layout', () => {
    const { host } = render();
    const cols = host.querySelectorAll('appian-columns-layout > appian-column-layout');
    expect(cols.length).toBe(3);
  });

  it('renders four alert cards with stamps in the left column', () => {
    const { host } = render();
    // Alerts section is in the first appian-section-layout of the first column-layout
    const leftCol = host.querySelector('appian-column-layout') as HTMLElement;
    const alertsSection = leftCol.querySelector('appian-section-layout') as HTMLElement;
    // 4 alert card-layouts inside the alerts section
    const alertCards = alertsSection.querySelectorAll('appian-card-layout');
    expect(alertCards.length).toBe(4);
    // 5 stamp fields in alerts section: 1 section-header stamp + 4 card stamps
    const stamps = alertsSection.querySelectorAll('appian-stamp-field');
    expect(stamps.length).toBe(5);
  });

  it('renders alerts heading and count tag with correct count', () => {
    const { host } = render();
    const leftCol = host.querySelector('appian-column-layout') as HTMLElement;
    expect(leftCol.textContent).toContain('Alerts');
    // Tag should show "4"
    const tags = leftCol.querySelectorAll('appian-tag-field');
    const tagTexts = [...tags].map((t) => t.textContent?.trim());
    expect(tagTexts).toContain('4');
  });

  it('renders tasks section header with count but no task cards', () => {
    const { host } = render();
    const leftCol = host.querySelector('appian-column-layout') as HTMLElement;
    // Tasks heading
    expect(leftCol.textContent).toContain('Tasks');
    // Task count tag shows "7"
    const tags = [...leftCol.querySelectorAll('appian-tag-field')];
    const taskTag = tags.find((t) => t.textContent?.trim() === '7');
    expect(taskTag).toBeTruthy();
    // No task cards rendered (task forEach is commented out in source)
    // The tasks section has a stamp + heading + tag but zero appian-card-layout children
    const sections = leftCol.querySelectorAll('appian-section-layout');
    const tasksSection = sections[1] as HTMLElement;
    expect(tasksSection.querySelectorAll('appian-card-layout').length).toBe(0);
  });

  it('renders the Recent Leads section in the centre column with an image and grid', () => {
    const { host } = render();
    const centreCol = host.querySelectorAll('appian-column-layout')[1] as HTMLElement;
    expect(centreCol.textContent).toContain('Recent Leads');
    // Image fallback
    const img = centreCol.querySelector('img.csa-img') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.src).toContain('unsplash.com');
    // Grid renders
    const grid = centreCol.querySelector('appian-grid-field') as HTMLElement;
    expect(grid).toBeTruthy();
    // All 7 mock leads are loaded (pageSize=5 so only 5 rows show)
    const rows = grid.querySelectorAll('tbody tr');
    expect(rows.length).toBe(5);
  });

  it('renders record links in the grid pointing to #csa-lead/{identifier}', () => {
    const { host } = render();
    const grid = host.querySelector('appian-grid-field') as HTMLElement;
    const firstLink = grid.querySelector('tbody a') as HTMLAnchorElement;
    expect(firstLink?.getAttribute('href')).toMatch(/^#csa-lead\//);
  });

  it('emits search and refresh events from the grid', () => {
    const { fixture, host } = render();
    const searches: string[] = [];
    let refreshes = 0;
    fixture.componentInstance.search.subscribe((s) => searches.push(s));
    fixture.componentInstance.refresh.subscribe(() => refreshes++);

    const grid = host.querySelector('appian-grid-field') as HTMLElement;
    const input = grid.querySelector<HTMLInputElement>('.gf-search input')!;
    input.value = 'apex';
    input.dispatchEvent(new Event('input'));
    (grid.querySelector('.gf-search-button button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(searches).toEqual(['apex']);

    (grid.querySelector('.gf-refresh button') as HTMLButtonElement).click();
    expect(refreshes).toBe(1);
  });

  it('renders All CSA Records section header but no records card', () => {
    const { host } = render();
    const centreCol = host.querySelectorAll('appian-column-layout')[1] as HTMLElement;
    expect(centreCol.textContent).toContain('All CSA Records');
    // The All CSA Records section should have no appian-card-layout (body disabled)
    const sections = centreCol.querySelectorAll('appian-section-layout');
    const allRecordsSection = sections[1] as HTMLElement;
    expect(allRecordsSection.querySelectorAll('appian-card-layout').length).toBe(0);
  });

  it('renders four quick-link cards in the right column', () => {
    const { host } = render();
    const rightCol = host.querySelectorAll('appian-column-layout')[2] as HTMLElement;
    expect(rightCol.textContent).toContain('Quick Links');
    // Quick Links section cards
    const linksSection = rightCol.querySelector('appian-section-layout') as HTMLElement;
    const cards = linksSection.querySelectorAll('appian-card-layout');
    expect(cards.length).toBe(4);
    expect(rightCol.textContent).toContain('Sales Playbook');
    expect(rightCol.textContent).toContain('Pricing Guide');
    expect(rightCol.textContent).toContain('Pipeline Report');
    expect(rightCol.textContent).toContain('Team Directory');
  });

  it('renders the team focus card with an image and "This week\'s focus" text', () => {
    const { host } = render();
    const rightCol = host.querySelectorAll('appian-column-layout')[2] as HTMLElement;
    expect(rightCol.textContent).toContain("This week's focus");
    const teamImg = rightCol.querySelector('appian-card-layout:last-child img.csa-img') as HTMLImageElement;
    expect(teamImg).toBeTruthy();
    expect(teamImg.alt).toBe('Team planning session');
  });

  it('shows "NARROW" column width at 769–1280 px and "NARROW_PLUS" otherwise', () => {
    // Verifies the computed signal without triggering real matchMedia (jsdom ignores media queries).
    const { fixture } = render();
    const comp = fixture.componentInstance as unknown as { narrow: { set: (v: boolean) => void }; sideWidth: () => string };
    // Simulate narrow viewport
    comp['narrow'].set(true);
    fixture.detectChanges();
    expect(comp['sideWidth']()).toBe('NARROW');
    // Simulate wide viewport
    comp['narrow'].set(false);
    fixture.detectChanges();
    expect(comp['sideWidth']()).toBe('NARROW_PLUS');
  });
});
