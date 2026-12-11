import { TestBed } from '@angular/core/testing';
import type { AppianLinkClick } from '../../../interface_components/shared/angular/appian-links';
import type { RecordActionEvent } from '../../../interface_components/record-action-field/angular/record-action-field.types';
import { AdItSupportAdminDashboardComponent } from './ad-it-support-admin-dashboard.component';

describe('AdItSupportAdminDashboardComponent (AD_ITSupportAdminDashboard)', () => {
  function render() {
    const fixture = TestBed.createComponent(AdItSupportAdminDashboardComponent);
    fixture.detectChanges();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('renders the dark header card with the title and Start button', () => {
    const { fixture, host } = render();
    let starts = 0;
    fixture.componentInstance.start.subscribe(() => starts++);
    const header = host.querySelector('.hcl-header > appian-card-layout') as HTMLElement;
    expect(header.textContent).toContain('IT Support Admin Dashboard');
    const start = header.querySelector('appian-button-widget button') as HTMLButtonElement;
    expect(start.textContent?.trim()).toBe('Start');
    start.click();
    expect(starts).toBe(1);
  });

  it('renders three columns, three labelled sections and the Alerts/Tasks headings', () => {
    const { host } = render();
    expect(host.querySelectorAll('appian-columns-layout > appian-column-layout')).toHaveLength(3);
    const headings = [...host.querySelectorAll('h2.sl-heading')].map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Pending Requests', 'Quick Action', 'Quick Links']);
    const text = host.textContent ?? '';
    expect(text).toContain('Alerts');
    expect(text).toContain('Tasks');
  });

  it('shows count tags and emits card links for alerts and tasks', () => {
    const { fixture, host } = render();
    const tags = [...host.querySelectorAll('appian-tag-field')].map((t) => t.textContent?.trim());
    expect(tags).toEqual(['2', '2']);
    expect(host.querySelectorAll('appian-stamp-field')).toHaveLength(2);
    const clicks: AppianLinkClick[] = [];
    fixture.componentInstance.cardLink.subscribe((c) => clicks.push(c));
    const cards = host.querySelectorAll<HTMLElement>('appian-card-layout[data-link="dynamicLink"]');
    expect(cards).toHaveLength(4);
    cards[0].click();
    cards[3].click();
    expect(clicks.map((c) => c.label)).toEqual(['High Priority Request', 'Update catalog availability status']);
  });

  it('renders the requests grid with record links, search, refresh and a row count', () => {
    const { fixture, host } = render();
    const searches: string[] = [];
    let refreshes = 0;
    fixture.componentInstance.search.subscribe((s) => searches.push(s));
    fixture.componentInstance.refresh.subscribe(() => refreshes++);
    const grid = host.querySelector('appian-grid-field') as HTMLElement;
    expect(grid.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(grid.querySelector('tbody a')?.getAttribute('href')).toBe('#ad-request/1');
    expect(grid.querySelector('.gf-count')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('5 items');
    const input = grid.querySelector<HTMLInputElement>('.gf-search input')!;
    expect(input.placeholder).toBe('Search AD Requests');
    input.value = 'critical';
    input.dispatchEvent(new Event('input'));
    (grid.querySelector('.gf-search-button button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(grid.querySelectorAll('tbody tr')).toHaveLength(2);
    (grid.querySelector('.gf-refresh button') as HTMLButtonElement).click();
    expect(searches).toEqual(['critical']);
    expect(refreshes).toBe(1);
  });

  it('emits the New Catalog Item record action and renders the quick links', () => {
    const { fixture, host } = render();
    const events: RecordActionEvent[] = [];
    fixture.componentInstance.recordAction.subscribe((e) => events.push(e));
    const button = host.querySelector('appian-record-action-field button') as HTMLButtonElement;
    expect(button.textContent?.trim()).toBe('New Catalog Item');
    button.click();
    expect(events).toEqual([{ action: 'newCatalogItem', identifier: null }]);
    const links = host.querySelectorAll('appian-column-layout:last-child appian-rich-text-display-field');
    expect([...links].map((l) => l.textContent?.trim())).toEqual(['Vendor Contacts', 'Procurement Guidelines', 'Inventory Management']);
  });
});
