import { TestBed } from '@angular/core/testing';
import { AdTestSectionLayoutComponent } from './ad-test-section-layout.component';

describe('AdTestSectionLayoutComponent (AD_test_section_layout)', () => {
  function render() {
    const fixture = TestBed.createComponent(AdTestSectionLayoutComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders an INFO card header above the section', () => {
    const host = render();
    const card = host.querySelector('.hcl-header > appian-card-layout');
    expect(card?.getAttribute('data-style')).toBe('INFO');
    expect(card?.getAttribute('data-height')).toBe('TALL');
    expect(card?.getAttribute('data-bar')).toBe('START');
    expect(card?.getAttribute('data-show-shadow')).toBe('true');
    expect(card?.querySelector('.cl-contents > appian-rich-text-display-field')?.textContent).toContain('Lorem ipsum');
    expect(host.querySelector('.hcl-contents-inner > appian-section-layout')).not.toBeNull();
  });

  it('renders the section with its label, icon and divider', () => {
    const host = render();
    const heading = host.querySelector('h2.sl-heading');
    expect(heading?.textContent?.trim()).toBe('Label of Section Layout');
    const icon = host.querySelector('.sl-label-icon');
    expect(icon?.getAttribute('aria-label')).toBe('Alt. text');
    expect(icon?.querySelector('svg[data-icon="address-book"]')).not.toBeNull();
    expect(host.querySelectorAll('hr.sl-divider')).toHaveLength(1);
    expect(host.querySelector('hr.sl-divider')?.previousElementSibling?.classList).toContain('sl-body');
  });

  it('renders the rich text field inside the section', () => {
    const host = render();
    const field = host.querySelector('.sl-body appian-rich-text-display-field');
    expect(field).not.toBeNull();
    expect(field!.querySelector('.rt-label-text')?.textContent).toBe('Label of Rich Text');
    expect(field!.querySelector('.rt-help-button svg[data-icon="question-circle"]')).not.toBeNull();
    expect(field!.querySelector('.rt-help-tip')?.textContent).toBe('It is a Help Tooltip');
    expect(field!.textContent).toContain('Here are the instructions.');
    expect(field!.textContent).toContain('Lorem ipsum dolor sit amet');
    expect(field!.querySelectorAll('svg[data-icon="file-pdf"]')).toHaveLength(2);
  });
});
