import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import '../properties.js';
import { AppianSectionLayoutComponent, AppianValidationGroups } from './section-layout.component';
import {
  SECTION_AUTO_HEADING_TAGS, SECTION_DIVIDERS, SECTION_DIVIDER_COLORS, SECTION_DIVIDER_WEIGHTS,
  SECTION_FONT_WEIGHTS, SECTION_HEADING_TAGS, SECTION_LABEL_COLORS, SECTION_LABEL_SIZES,
  SECTION_LAYOUT_DEFAULTS, SECTION_MARGINS,
} from './section-layout.types';

type Spec = { properties: Record<string, { default: unknown; values?: string[] }>; headingTags: Record<string, string> };
const spec = (globalThis as unknown as { SectionLayoutSpec: Spec }).SectionLayoutSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianSectionLayoutComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

@Component({
  standalone: true,
  imports: [AppianSectionLayoutComponent],
  template: `
    <appian-section-layout label="Outer" [isCollapsible]="true" [validations]="outer()">
      <p class="outer-content">Outer content</p>
      <appian-section-layout label="Inner" labelIcon="star" [showWhen]="innerShown()" [validations]="inner()" validationGroup="save">
        <i slLabelIcon class="custom-icon"></i>
      </appian-section-layout>
    </appian-section-layout>
  `,
})
class NestedHost {
  readonly outer = signal<string[]>([]);
  readonly inner = signal<string[]>(['Inner required']);
  readonly innerShown = signal(true);
}

describe('AppianSectionLayoutComponent', () => {
  it('mirrors every property, value list, default and heading tag in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      divider: SECTION_DIVIDERS, marginBelow: SECTION_MARGINS, marginAbove: SECTION_MARGINS,
      labelSize: SECTION_LABEL_SIZES, labelHeadingTag: SECTION_HEADING_TAGS, labelColor: SECTION_LABEL_COLORS,
      dividerColor: SECTION_DIVIDER_COLORS, dividerWeight: SECTION_DIVIDER_WEIGHTS, labelFontWeight: SECTION_FONT_WEIGHTS,
    };
    const inputs = Object.keys(SECTION_LAYOUT_DEFAULTS);
    expect([...inputs, 'contents'].sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of inputs) {
      expect((SECTION_LAYOUT_DEFAULTS as Record<string, unknown>)[key], key).toEqual(spec.properties[key].default);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
    expect(SECTION_AUTO_HEADING_TAGS).toEqual(spec.headingTags);
  });

  it('renders defaults: no heading, STANDARD/NONE margins, accent color, thin divider token', () => {
    const { host } = create();
    expect(host.classList).toContain('sl-section');
    expect(host.querySelector('.sl-heading')).toBeNull();
    expect(host.style.getPropertyValue('--sl-margin-above')).toBe('var(--sl-space-none)');
    expect(host.style.getPropertyValue('--sl-margin-below')).toBe('var(--sl-space-standard)');
    expect(host.style.getPropertyValue('--sl-label-color')).toBe('var(--sl-accent)');
    expect(host.style.getPropertyValue('--sl-divider-color')).toBe('var(--sl-divider-secondary)');
    expect(host.style.getPropertyValue('--sl-divider-weight')).toBe('var(--sl-line-thin)');
    expect(host.getAttribute('role')).toBeNull();
  });

  it('derives heading tag and font weight from labelSize, and allows overrides', () => {
    const auto = SECTION_LABEL_SIZES.map((labelSize) => {
      const { host } = create({ label: 'Heading', labelSize });
      return [host.querySelector('.sl-heading')!.tagName, host.style.getPropertyValue('--sl-label-weight')];
    });
    expect(auto).toEqual([['H1', '600'], ['H1', '600'], ['H2', '600'], ['H2', '700'], ['H3', '600'], ['H4', '700']]);
    const { host } = create({ label: 'Heading', labelHeadingTag: 'H6', labelFontWeight: 'LIGHT', labelSize: 'LARGE' });
    expect(host.querySelector('.sl-heading')!.tagName).toBe('H6');
    expect(host.style.getPropertyValue('--sl-label-weight')).toBe('300');
    expect(host.style.getPropertyValue('--sl-label-size')).toBe('var(--sl-size-large)');
    expect(host.getAttribute('aria-labelledby')).toBe(host.querySelector('.sl-heading')!.id);
  });

  it('places dividers and resolves token and hex colors', () => {
    const above = create({ label: 'L', divider: 'ABOVE', dividerColor: '#11223344', labelColor: '#abc', dividerWeight: 'THICK' }).host;
    expect(above.querySelector('.sl-divider')!.nextElementSibling!.classList).toContain('sl-heading');
    expect(above.style.getPropertyValue('--sl-divider-color')).toBe('#11223344');
    expect(above.style.getPropertyValue('--sl-label-color')).toBe('#abc');
    expect(above.style.getPropertyValue('--sl-divider-weight')).toBe('var(--sl-line-thick)');
    const below = create({ label: 'L', divider: 'BELOW', dividerColor: 'ACCENT', labelColor: 'NEGATIVE' }).host;
    expect(below.querySelector('.sl-body')!.nextElementSibling!.classList).toContain('sl-divider');
    expect(below.style.getPropertyValue('--sl-divider-color')).toBe('var(--sl-accent)');
    expect(below.style.getPropertyValue('--sl-label-color')).toBe('var(--sl-negative)');
  });

  it('rejects invalid enum, hex, group and icon values', () => {
    expect(() => create({ labelColor: '#abcd' })).toThrow(TypeError);
    expect(() => create({ marginBelow: 'HUGE' })).toThrow(TypeError);
    expect(() => create({ validationGroup: 'a b' })).toThrow(TypeError);
    expect(() => create({ label: 'L', labelIcon: 'bad icon' })).toThrow(TypeError);
  });

  it('collapses with an accessible toggle, starting collapsed only when requested', () => {
    const { fixture, host } = create({ label: 'Details', isCollapsible: true, isInitiallyCollapsed: true });
    const events: boolean[] = [];
    fixture.componentInstance.toggled.subscribe((e) => events.push(e.collapsed));
    const button = host.querySelector<HTMLButtonElement>('.sl-toggle')!;
    const body = host.querySelector<HTMLElement>('.sl-body')!;
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-controls')).toBe(body.id);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(body.hidden).toBe(true);
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(body.hidden).toBe(false);
    expect(events).toEqual([false]);
    expect(create({ isCollapsible: true, isInitiallyCollapsed: true }).host.querySelector('.sl-body')!.hasAttribute('hidden')).toBe(false);
  });

  it('shows validations, forces expansion and stays expanded after they clear', () => {
    const { fixture, host } = create({ label: 'Details', isCollapsible: true, isInitiallyCollapsed: true });
    fixture.componentRef.setInput('validations', ['Required', null, '']);
    fixture.detectChanges();
    expect([...host.querySelectorAll('.sl-errors li')].map((li) => li.textContent)).toEqual(['Required']);
    expect(host.querySelector('.sl-toggle')).toBeNull();
    expect(host.querySelector<HTMLElement>('.sl-body')!.hidden).toBe(false);
    fixture.componentRef.setInput('validations', []);
    fixture.detectChanges();
    expect(host.querySelector('.sl-toggle')!.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector<HTMLElement>('.sl-errors')!.hidden).toBe(true);
  });

  it('defers grouped validations, propagates nested errors and honours showWhen', () => {
    const fixture = TestBed.createComponent(NestedHost);
    fixture.detectChanges();
    const [outer, inner] = fixture.debugElement.queryAll(By.directive(AppianSectionLayoutComponent))
      .map((el) => el.componentInstance as AppianSectionLayoutComponent);
    expect(inner.validationMessages()).toEqual([]);
    TestBed.inject(AppianValidationGroups).activate('save');
    fixture.componentInstance.outer.set(['Outer error']);
    fixture.detectChanges();
    expect(outer.validationMessages()).toEqual(['Outer error', 'Inner required']);
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.sl-errors')!.textContent).toContain('Inner required');
    expect(root.querySelector('.sl-label-icon .custom-icon')).not.toBeNull();
    expect(root.querySelector('.fa-star')).toBeNull();
    fixture.componentInstance.innerShown.set(false);
    fixture.detectChanges();
    expect(outer.validationMessages()).toEqual(['Outer error']);
    expect(root.querySelectorAll('appian-section-layout')[1].hasAttribute('hidden')).toBe(true);
  });

  it('renders label icons with alt text, projected icons and accessibility text', () => {
    const { host } = create({ label: 'Lead', labelIcon: 'user', iconAltText: 'Person', accessibilityText: 'Lead details' });
    const icon = host.querySelector('.sl-label-icon')!;
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Person');
    expect(icon.querySelector('svg')!.getAttribute('data-icon')).toBe('user');
    expect(icon.querySelector('svg path')!.getAttribute('d')).toMatch(/^M224 256c70\.7/);
    const description = host.querySelector('.af-sr-only')!;
    expect(description.textContent).toBe('Lead details');
    expect(host.getAttribute('aria-describedby')).toBe(description.id);
    expect(create({ label: 'Lead', labelIcon: 'user' }).host.querySelector('.sl-label-icon')!.getAttribute('aria-hidden')).toBe('true');
  });
});
