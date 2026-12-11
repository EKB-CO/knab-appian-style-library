import { TestBed } from '@angular/core/testing';
import type { AppianLinkClick } from '../../../interface_components/shared/angular/appian-links';
import { NzcServiceRequestGridComponent, type NzcEmployee } from './nzc-service-request-grid.component';

describe('NzcServiceRequestGridComponent (NZC Service Request a!gridField_24r3)', () => {
  function render(technician?: NzcEmployee) {
    const fixture = TestBed.createComponent(NzcServiceRequestGridComponent);
    if (technician) fixture.componentRef.setInput('technician', technician);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  const SARAH: NzcEmployee = { guid: 'sarah.chen', fullName: 'Sarah Chen' };
  const MIKE: NzcEmployee = { guid: 'mike.torres', fullName: 'Mike Torres' };

  // ── Data and filtering ──────────────────────────────────────────────────

  it('renders all 6 requests when no technician filter is applied', () => {
    const { host } = render();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(6);
  });

  it('filters to Sarah Chen\'s 2 requests when her technician record is provided', () => {
    const { host } = render(SARAH);
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('filters to Mike Torres\'s 2 requests when his technician record is provided', () => {
    const { host } = render(MIKE);
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  // ── REQUEST column ──────────────────────────────────────────────────────

  it('renders a record link in the REQUEST column pointing to the row identifier', () => {
    const { host } = render();
    const links = host.querySelectorAll<HTMLAnchorElement>('tbody td a');
    // First link in the first row (sorted descending by createdOn → id=5 is first)
    expect(links[0].getAttribute('href')).toMatch(/nzc-service-request\/5/);
    expect(links[0].textContent?.trim()).toContain('Emergency');
    expect(links[0].textContent?.trim()).toContain('Chiller compressor failure');
  });

  it('shows customer name and created date in the REQUEST column', () => {
    const { host } = render();
    const firstRow = host.querySelector('tbody tr') as HTMLElement;
    expect(firstRow.textContent).toContain('City Centre Mall');
    expect(firstRow.textContent).toContain('10/05/2026');
  });

  // ── Column visibility ───────────────────────────────────────────────────

  it('shows INSTALLATION and TECHNICIAN columns without a technician filter', () => {
    const { host } = render();
    const headers = [...host.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
    expect(headers).toContain('INSTALLATION');
    expect(headers).toContain('TECHNICIAN');
  });

  it('hides INSTALLATION and TECHNICIAN columns when a technician filter is set', () => {
    const { host } = render(SARAH);
    const headers = [...host.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
    expect(headers).not.toContain('INSTALLATION');
    expect(headers).not.toContain('TECHNICIAN');
  });

  it('narrows the STATUS column width when a technician filter is set (data-width attribute)', () => {
    const { host: noTech } = render();
    const { host: withTech } = render(SARAH);
    const statusColNoTech = [...noTech.querySelectorAll('col')].at(-2);
    const statusColWithTech = [...withTech.querySelectorAll('col')].at(-2);
    expect(statusColNoTech?.getAttribute('data-width')).toBe('NARROW_PLUS');
    expect(statusColWithTech?.getAttribute('data-width')).toBe('NARROW');
  });

  // ── TECHNICIAN column ───────────────────────────────────────────────────

  it('shows the technician name for assigned requests', () => {
    const { host } = render();
    const rows = [...host.querySelectorAll('tbody tr')];
    // id=1 is assigned to Sarah Chen; it's sorted last (09/15/2026 is oldest)
    expect(rows.at(-1)!.textContent).toContain('Sarah Chen');
  });

  it('shows "Assign Tech (locked)" for pre-loaded test data (id ≤ 3) when unassigned', () => {
    const { host } = render();
    const allText = host.textContent ?? '';
    // id=3 is unassigned and ≤ NZC_ORIGINAL_REQUEST_MAX_ID
    expect(allText).toContain('Assign Tech (locked)');
  });

  it('shows Assign Tech as a dynamic link for user-created unassigned requests (id > 3)', () => {
    const { fixture, host } = render();
    const clicks: AppianLinkClick[] = [];
    fixture.componentInstance.linkClick.subscribe((c) => clicks.push(c));
    // id=5 is unassigned and id > NZC_ORIGINAL_REQUEST_MAX_ID → Assign Tech link
    const assignLinks = [...host.querySelectorAll<HTMLElement>('tbody td a')].filter(
      (a) => a.textContent?.trim() === 'Assign Tech',
    );
    expect(assignLinks.length).toBeGreaterThanOrEqual(1);
    assignLinks[0].click();
    expect(clicks).toHaveLength(1);
    expect(clicks[0].label).toBe('Assign Tech');
    expect((clicks[0].value as { action: string }).action).toBe('assignTech');
  });

  // ── UPDATED column ──────────────────────────────────────────────────────

  it('shows the updated date for completed requests', () => {
    const { host } = render();
    // id=1 is complete with updatedOn='10/01/2026', id=6 with '10/06/2026'
    const text = host.textContent ?? '';
    expect(text).toContain('10/01/2026');
    expect(text).toContain('10/06/2026');
  });

  it('shows recency text for open requests', () => {
    const { host } = render();
    const text = host.textContent ?? '';
    expect(text).toMatch(/Today|Yesterday|\d+ days ago/);
  });

  // ── Search box and search/refresh events ───────────────────────────────

  it('shows the search box without a technician filter and hides it when one is set', () => {
    const { host: noTech } = render();
    const { host: withTech } = render(SARAH);
    expect(noTech.querySelector('.gf-search input')).not.toBeNull();
    expect(withTech.querySelector('.gf-search input')).toBeNull();
  });

  it('filters rows and emits the search text when the search box is used', () => {
    const { fixture, host } = render();
    const searches: string[] = [];
    fixture.componentInstance.search.subscribe((s) => searches.push(s));
    const input = host.querySelector<HTMLInputElement>('.gf-search input')!;
    input.value = 'HVAC';
    input.dispatchEvent(new Event('input'));
    (host.querySelector('.gf-search-button button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(searches).toEqual(['HVAC']);
  });

  it('emits the refresh event when the refresh button is clicked', () => {
    const { fixture, host } = render();
    let refreshes = 0;
    fixture.componentInstance.refresh.subscribe(() => refreshes++);
    (host.querySelector('.gf-refresh button') as HTMLButtonElement).click();
    expect(refreshes).toBe(1);
  });
});
