import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { APPIAN_LINK_RESOLVER, type AppianLinkClick } from '../../shared/angular/appian-links';
import { AppianLinkFieldComponent } from './link-field.component';
import { LINK_FIELD_ALIGNS, LINK_FIELD_DEFAULTS, LINK_FIELD_LABEL_POSITIONS } from './link-field.types';

type Spec = { properties: Record<string, { default: unknown; values?: string[] }> };
const spec = (globalThis as unknown as { LinkFieldSpec: Spec }).LinkFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianLinkFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

describe('AppianLinkFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = { labelPosition: LINK_FIELD_LABEL_POSITIONS, align: LINK_FIELD_ALIGNS };
    const inputs = Object.keys(LINK_FIELD_DEFAULTS);
    expect([...inputs].sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of inputs) {
      expect((LINK_FIELD_DEFAULTS as Record<string, unknown>)[key], key).toEqual(spec.properties[key].default);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders safe and dynamic links, skips hidden ones and wires label/instructions', () => {
    const { fixture, host } = create({
      label: 'Actions',
      instructions: 'Pick one',
      align: 'RIGHT',
      links: [
        { type: 'safeLink', label: 'Docs', uri: 'https://example.com', openLinkIn: 'NEW_TAB' },
        { type: 'dynamicLink', label: 'Edit', value: 7 },
        { type: 'dynamicLink', label: 'Hidden', showWhen: false },
      ],
    });
    const anchor = host.querySelector('a.as-link') as HTMLAnchorElement;
    expect(anchor.getAttribute('href')).toBe('https://example.com');
    expect(anchor.target).toBe('_blank');
    expect(anchor.rel).toBe('noopener noreferrer');
    expect([...host.querySelectorAll('.as-link')].map((el) => el.textContent)).toEqual(['Docs', 'Edit']);
    expect(host.dataset['align']).toBe('RIGHT');
    expect(host.getAttribute('role')).toBe('group');
    expect(host.getAttribute('aria-labelledby')).toBe(host.querySelector('.af-label-text')!.id);
    expect(host.getAttribute('aria-describedby')).toBe(host.querySelector('.af-instructions')!.id);

    const clicks: AppianLinkClick[] = [];
    fixture.componentInstance.linkClick.subscribe((click) => clicks.push(click));
    (host.querySelector('button.as-link') as HTMLButtonElement).click();
    expect(clicks.map(({ type, value, label }) => ({ type, value, label }))).toEqual([{ type: 'dynamicLink', value: 7, label: 'Edit' }]);
  });

  it('accepts a single link and hides everything when showWhen is false', () => {
    expect(create({ links: { type: 'dynamicLink', label: 'One' } }).host.querySelectorAll('.as-link').length).toBe(1);
    const { host } = create({ label: 'L', showWhen: false });
    expect(host.hidden).toBe(true);
    expect(host.children.length).toBe(0);
    expect(host.getAttribute('role')).toBeNull();
  });

  it('resolves recordLink through APPIAN_LINK_RESOLVER and requires a provider', () => {
    expect(() => create({ links: [{ type: 'recordLink', label: 'Lead', identifier: 4 }] })).toThrow(TypeError);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: APPIAN_LINK_RESOLVER, useValue: (link: { identifier?: unknown }) => `/leads/${link.identifier}` }] });
    const { host } = create({ links: [{ type: 'recordLink', label: 'Lead', identifier: 4 }] });
    expect(host.querySelector('a')!.getAttribute('href')).toBe('/leads/4');
    expect(host.querySelector('a')!.dataset['linkType']).toBe('recordLink');
  });

  it('rejects unsafe URLs, unknown link keys and invalid enum values', () => {
    expect(() => create({ links: [{ type: 'safeLink', label: 'x', uri: 'javascript:alert(1)' }] })).toThrow(TypeError);
    expect(() => create({ links: [{ type: 'dynamicLink', label: 'x', saveInto: 1 }] })).toThrow(TypeError);
    expect(() => create({ align: 'MIDDLE' })).toThrow(TypeError);
    expect(() => create({ labelPosition: 'LEFT' })).toThrow(TypeError);
  });
});
