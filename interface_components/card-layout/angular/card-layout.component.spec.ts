import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { APPIAN_NAVIGATOR, type AppianLink, type AppianLinkClick } from '../../shared/angular/appian-links';
import { AppianCardLayoutComponent } from './card-layout.component';
import {
  CARD_BAR_COLORS, CARD_BAR_POSITIONS, CARD_BORDER_COLORS, CARD_BORDER_WEIGHTS, CARD_HEIGHTS, CARD_LAYOUT_DEFAULTS,
  CARD_SHAPES, CARD_SPACINGS, CARD_STYLES,
} from './card-layout.types';

type Spec = { properties: Record<string, { default: unknown; values?: string[] }> };
const spec = (globalThis as unknown as { CardLayoutSpec: Spec }).CardLayoutSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianCardLayoutComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

@Component({
  standalone: true,
  imports: [AppianCardLayoutComponent],
  template: `<appian-card-layout [link]="link()" (linkClick)="clicks.push($event)"><p class="inside">Body</p><button class="inner">Inner</button></appian-card-layout>`,
})
class Host {
  readonly link = signal<AppianLink>({ type: 'dynamicLink', label: 'Open', value: 'lead-1' });
  readonly clicks: AppianLinkClick[] = [];
}

@Component({
  standalone: true,
  imports: [AppianCardLayoutComponent],
  template: `<appian-card-layout class="literal" [style]="'CHARCOAL_SCHEME'" /><appian-card-layout class="bound" [style]="cardStyle" />`,
})
class StyleHost {
  readonly cardStyle = 'SUCCESS';
}

describe('AppianCardLayoutComponent', () => {
  // A static style="…" attribute is HTML styling and never reaches the input; bind it with [style].
  it('accepts style through a [style] binding', () => {
    const fixture = TestBed.createComponent(StyleHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const literal = root.querySelector('.literal') as HTMLElement;
    expect(literal.getAttribute('data-style')).toBe('CHARCOAL_SCHEME');
    expect(literal.hasAttribute('data-dark')).toBe(true);
    expect(root.querySelector('.bound')!.getAttribute('data-style')).toBe('SUCCESS');
  });
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      height: CARD_HEIGHTS, style: CARD_STYLES, marginBelow: CARD_SPACINGS, padding: CARD_SPACINGS, shape: CARD_SHAPES,
      marginAbove: CARD_SPACINGS, decorativeBarPosition: CARD_BAR_POSITIONS, decorativeBarColor: CARD_BAR_COLORS,
      borderColor: CARD_BORDER_COLORS, borderWeight: CARD_BORDER_WEIGHTS,
    };
    const inputs = Object.keys(CARD_LAYOUT_DEFAULTS);
    expect([...inputs, 'contents'].sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of inputs) {
      expect((CARD_LAYOUT_DEFAULTS as Record<string, unknown>)[key], key).toEqual(spec.properties[key].default);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders defaults as data attributes and margin tokens', () => {
    const { host } = create();
    expect(host.classList).toContain('cl-card');
    expect({ ...host.dataset }).toMatchObject({
      style: 'NONE', height: 'AUTO', padding: 'LESS', shape: 'SQUARED', showBorder: 'true', showShadow: 'false',
      borderWeight: 'THIN', bar: 'NONE', borderColor: 'STANDARD', barColor: 'ACCENT',
    });
    expect(host.dataset['dark']).toBeUndefined();
    expect(host.style.getPropertyValue('--cl-margin-below')).toBe('var(--cl-space-none)');
    expect(host.getAttribute('role')).toBeNull();
    expect(host.getAttribute('tabindex')).toBeNull();
  });

  it('resolves dark styles and hex colors', () => {
    expect(create({ style: 'NAVY_SCHEME' }).host.dataset['dark']).toBe('');
    expect(create({ style: 'INFO' }).host.dataset['dark']).toBeUndefined();
    const { host } = create({ style: '#102030', borderColor: '#fbfbfb', decorativeBarColor: '#abc', marginAbove: 'EVEN_MORE' });
    expect(host.dataset['style']).toBe('custom');
    expect(host.dataset['dark']).toBe('');
    expect(host.style.getPropertyValue('--cl-bg')).toBe('#102030');
    expect(host.dataset['borderColor']).toBe('custom');
    expect(host.style.getPropertyValue('--cl-border-color')).toBe('#fbfbfb');
    expect(host.style.getPropertyValue('--cl-bar-color')).toBe('#abc');
    expect(host.style.getPropertyValue('--cl-margin-above')).toBe('var(--cl-space-even-more)');
    expect(create({ style: '#f0f0f0' }).host.dataset['dark']).toBeUndefined();
  });

  it('activates dynamic links by click and keyboard but not from inner controls', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const card = fixture.nativeElement.querySelector('appian-card-layout') as HTMLElement;
    expect(card.getAttribute('role')).toBe('button');
    expect(card.tabIndex).toBe(0);
    expect(card.dataset['link']).toBe('dynamicLink');
    (card.querySelector('.inside') as HTMLElement).click();
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    card.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    (card.querySelector('.inner') as HTMLButtonElement).click();
    expect(fixture.componentInstance.clicks.map((c) => c.value)).toEqual(['lead-1', 'lead-1', 'lead-1']);
    fixture.componentInstance.link.set({ type: 'dynamicLink', label: 'Open', showWhen: false });
    fixture.detectChanges();
    expect(card.getAttribute('role')).toBeNull();
  });

  it('navigates URL links through APPIAN_NAVIGATOR', () => {
    const calls: [string, boolean][] = [];
    TestBed.configureTestingModule({ providers: [{ provide: APPIAN_NAVIGATOR, useValue: (href: string, newTab: boolean) => calls.push([href, newTab]) }] });
    const { host } = create({ link: { type: 'safeLink', uri: 'https://example.com/a', openLinkIn: 'NEW_TAB' }, tooltip: 'Go', accessibilityText: 'Opens A' });
    expect(host.getAttribute('role')).toBe('link');
    expect(host.title).toBe('Go');
    expect(host.getAttribute('aria-describedby')).toBe(host.querySelector('.af-sr-only')!.id);
    host.click();
    host.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(calls).toEqual([['https://example.com/a', true]]);
  });

  it('hides with showWhen and rejects invalid values', () => {
    expect(create({ showWhen: false }).host.hidden).toBe(true);
    expect(() => create({ style: 'PINK' })).toThrow(TypeError);
    expect(() => create({ style: '#12345' })).toThrow(TypeError);
    expect(() => create({ padding: 'HUGE' })).toThrow(TypeError);
    expect(() => create({ link: { type: 'safeLink', uri: 'javascript:void(0)' } })).toThrow(TypeError);
  });
});
