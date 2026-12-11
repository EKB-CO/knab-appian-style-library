import { Component, signal, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import '../icons-data.js';
import { AppianIndicatorIconComponent, AppianNewsEventIconComponent, AppianRichTextIconComponent } from './icons.component';
import {
  APPIAN_STANDARD_ICONS, APPIAN_STANDARD_ICON_ALIASES, INDICATOR_ICONS, INDICATOR_ICON_KEYS,
  NEWS_EVENT_COLORS, NEWS_EVENT_ICONS, NEWS_EVENT_ICON_KEYS,
} from './icons.data';
import {
  RICH_TEXT_ICON_COLORS, RICH_TEXT_ICON_DEFAULTS, RICH_TEXT_ICON_LINK_STYLES, RICH_TEXT_ICON_SIZES,
  resolveStandardIcon, safeIconHref,
} from './icons.types';

type Spec = {
  standard: string[]; standardAliases: Record<string, string>; indicator: object[]; newsEvent: object[];
  newsEventColors: string[]; newsEventDefaultColor: string;
  richTextIcon: Record<string, { default: unknown; values?: string[] }>;
};
const spec = (globalThis as unknown as { AppianIconSpec: Spec }).AppianIconSpec;

function create<T>(type: Type<T>, inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}
const richText = (inputs: Record<string, unknown>) => create(AppianRichTextIconComponent, inputs);
/** Angular may reorder classes from a [class] binding; compare as sets. */
const classes = (element: Element | null) => [...element!.classList].sort().join(' ');
const sorted = (value: string | undefined) => value!.split(' ').sort().join(' ');

@Component({
  standalone: true,
  imports: [AppianRichTextIconComponent],
  template: `<appian-rich-text-icon icon="pencil" altText="Edit lead" [dynamicLink]="true" (linkClick)="clicks.set(clicks() + 1)" />`,
})
class DynamicHost { readonly clicks = signal(0); }

describe('icon data', () => {
  it('mirrors every list, alias, mapping and default in icons-data.js', () => {
    expect([...APPIAN_STANDARD_ICONS]).toEqual(spec.standard);
    expect({ ...APPIAN_STANDARD_ICON_ALIASES }).toEqual(spec.standardAliases);
    expect([...INDICATOR_ICONS]).toEqual(spec.indicator);
    expect([...NEWS_EVENT_ICONS]).toEqual(spec.newsEvent);
    expect([...INDICATOR_ICON_KEYS]).toEqual(INDICATOR_ICONS.map((item) => item.key));
    expect([...NEWS_EVENT_ICON_KEYS]).toEqual(NEWS_EVENT_ICONS.map((item) => item.key));
    expect([...NEWS_EVENT_COLORS]).toEqual(spec.newsEventColors);
    const p = spec.richTextIcon;
    expect([...Object.keys(RICH_TEXT_ICON_DEFAULTS), 'link'].sort()).toEqual(Object.keys(p).sort());
    for (const [key, value] of Object.entries(RICH_TEXT_ICON_DEFAULTS)) expect(value, key).toEqual(p[key].default);
    expect([...RICH_TEXT_ICON_SIZES]).toEqual(p['size'].values);
    expect([...RICH_TEXT_ICON_COLORS]).toEqual(p['color'].values);
    expect([...RICH_TEXT_ICON_LINK_STYLES]).toEqual(p['linkStyle'].values);
  });

  it('resolves standard keys to Appian glyphs and rejects unknown keys and unsafe links', () => {
    expect(resolveStandardIcon('user')).toEqual(expect.objectContaining({ viewBox: '0 0 448 512', d: expect.stringMatching(/^M224 256c70\.7/) }));
    expect(resolveStandardIcon('angle-down-bold')?.d).toBeTruthy();
    expect(resolveStandardIcon('not-an-appian-icon')).toBeNull();
    expect(safeIconHref(' /leads/7 ')).toBe('/leads/7');
    expect(safeIconHref('mailto:a@b.c')).toBe('mailto:a@b.c');
    for (const bad of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'java\tscript:alert(1)', 'data:text/html,x']) {
      expect(() => safeIconHref(bad), bad).toThrow(TypeError);
    }
  });
});

describe('AppianRichTextIconComponent', () => {
  it('renders nothing for a null icon or showWhen false', () => {
    expect(richText({}).host.hasAttribute('hidden')).toBe(true);
    const { host } = richText({ icon: 'user', showWhen: false });
    expect(host.hasAttribute('hidden')).toBe(true);
    expect(host.querySelector('.ai-icon')).toBeNull();
  });

  it('renders a decorative icon by default and an image with altText and caption', () => {
    let { host } = richText({ icon: 'user' });
    let icon = host.querySelector('.ai-icon')!;
    const svg = icon.querySelector('svg.ai-svg')!;
    expect(svg.getAttribute('data-icon')).toBe('user');
    expect(svg.getAttribute('viewBox')).toBe('0 0 448 512');
    expect(svg.querySelector('path')!.getAttribute('d')).toMatch(/^M224 256c70\.7/);
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('data-size')).toBe('STANDARD');
    expect(icon.hasAttribute('data-color')).toBe(false);
    ({ host } = richText({ icon: 'angry', altText: 'Angry', caption: 'Customer is angry', size: 'LARGE', color: 'NEGATIVE' }));
    icon = host.querySelector('.ai-icon')!;
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Angry');
    expect(icon.getAttribute('title')).toBe('Customer is angry');
    expect(icon.getAttribute('data-size')).toBe('LARGE');
    expect(icon.getAttribute('data-color')).toBe('NEGATIVE');
  });

  it('draws Appian-only keys and supports hex colors', () => {
    const { host } = richText({ icon: 'hand-up', color: '#AA3300' });
    const icon = host.querySelector<HTMLElement>('.ai-icon')!;
    expect(icon.querySelector('svg[data-icon="hand-up"] path')!.getAttribute('d')).toBeTruthy();
    expect(icon.style.getPropertyValue('--ai-icon-color')).toBe('#AA3300');
    expect(icon.hasAttribute('data-color')).toBe(false);
  });

  it('renders safe links, new-tab links, and labels them', () => {
    let { host } = richText({ icon: 'external-link', link: '/leads/7', linkStyle: 'STANDALONE' });
    let a = host.querySelector('a.ai-icon-link')!;
    expect(a.getAttribute('href')).toBe('/leads/7');
    expect(a.getAttribute('data-link-style')).toBe('STANDALONE');
    expect(a.getAttribute('aria-label')).toBe('external link');
    expect(a.hasAttribute('target')).toBe(false);
    expect(a.querySelector('.ai-icon')!.getAttribute('aria-hidden')).toBe('true');
    ({ host } = richText({ icon: 'globe', altText: 'Website', link: { uri: 'https://example.com', openLinkIn: 'NEW_TAB' } }));
    a = host.querySelector('a.ai-icon-link')!;
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    expect(a.getAttribute('aria-label')).toBe('Website');
  });

  it('emits linkClick for dynamic links', () => {
    const fixture = TestBed.createComponent(DynamicHost);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('button.ai-icon-link')!;
    expect(button.getAttribute('aria-label')).toBe('Edit lead');
    button.click();
    expect(fixture.componentInstance.clicks()).toBe(1);
  });

  it('rejects invalid icons, values and unsafe links', () => {
    for (const inputs of [
      { icon: 'nope' }, { icon: 'user', size: 'HUGE' }, { icon: 'user', color: 'BLUE' }, { icon: 'user', color: '#12345' },
      { icon: 'user', linkStyle: 'BOLD' }, { icon: 'user', link: 'javascript:alert(1)' },
      { icon: 'user', link: { uri: '/x', openLinkIn: 'POPUP' } },
    ]) {
      expect(() => richText(inputs), JSON.stringify(inputs)).toThrow(/Invalid/);
    }
  });
});

describe('AppianIndicatorIconComponent and AppianNewsEventIconComponent', () => {
  it('renders every indicator: glyph and tone, harvey fill, or rating bars', () => {
    for (const def of INDICATOR_ICONS) {
      const { host } = create(AppianIndicatorIconComponent, { icon: def.key });
      expect(host.getAttribute('data-icon')).toBe(def.key);
      if (def.glyph) {
        expect(classes(host.querySelector('i'))).toBe(sorted(def.glyph));
        expect(host.getAttribute('data-tone')).toBe(def.tone);
      }
      if (def.harvey !== undefined) expect(host.style.getPropertyValue('--ai-harvey-fill')).toBe(`${def.harvey}%`);
      if (def.rating) expect(host.querySelectorAll('.ai-on')).toHaveLength(def.rating);
    }
    const { host } = create(AppianIndicatorIconComponent, { icon: 'STATUS_OK', altText: 'Done' });
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('Done');
    expect(() => create(AppianIndicatorIconComponent, { icon: 'NOPE' })).toThrow(/Invalid icon/);
  });

  it('renders every news event icon and color', () => {
    for (const def of NEWS_EVENT_ICONS) {
      const { host } = create(AppianNewsEventIconComponent, { icon: def.key });
      expect(classes(host.querySelector('i'))).toBe(sorted(def.glyph));
      expect(host.getAttribute('data-color')).toBe(spec.newsEventDefaultColor);
      expect(host.getAttribute('aria-hidden')).toBe('true');
    }
    for (const color of NEWS_EVENT_COLORS) {
      expect(create(AppianNewsEventIconComponent, { icon: 'AIRPLANE', color }).host.getAttribute('data-color')).toBe(color);
    }
    expect(() => create(AppianNewsEventIconComponent, { icon: 'AIRPLANE', color: 'PINK' })).toThrow(/Invalid color/);
  });
});
