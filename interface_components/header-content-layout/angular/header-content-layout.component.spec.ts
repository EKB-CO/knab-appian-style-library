import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianHeaderContentLayoutComponent } from './header-content-layout.component';
import { HCL_BACKGROUNDS, HCL_CONTENTS_WIDTHS, HCL_PADDINGS, HEADER_CONTENT_LAYOUT_DEFAULTS } from './header-content-layout.types';

type Spec = { properties: Record<string, { default: unknown; values?: string[] }> };
const spec = (globalThis as unknown as { HeaderContentLayoutSpec: Spec }).HeaderContentLayoutSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianHeaderContentLayoutComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

@Component({
  standalone: true,
  imports: [AppianHeaderContentLayoutComponent],
  template: `
    <appian-header-content-layout backgroundColor="#fbfbfb" [isHeaderFixed]="true">
      <h1 hclHeader class="title">Lead</h1>
      <p class="body">Body</p>
      <small hclFooter class="foot">Footer</small>
    </appian-header-content-layout>
  `,
})
class Host {}

describe('AppianHeaderContentLayoutComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      contentsWidth: HCL_CONTENTS_WIDTHS, backgroundColor: HCL_BACKGROUNDS, contentsPadding: HCL_PADDINGS,
    };
    const inputs = Object.keys(HEADER_CONTENT_LAYOUT_DEFAULTS);
    expect([...inputs, 'header', 'contents', 'footer'].sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of inputs) {
      expect((HEADER_CONTENT_LAYOUT_DEFAULTS as Record<string, unknown>)[key], key).toEqual(spec.properties[key].default);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders defaults as data attributes', () => {
    const { host } = create();
    expect(host.classList).toContain('hcl-layout');
    expect({ ...host.dataset }).toEqual({ background: 'WHITE', contentsWidth: 'FULL', contentsPadding: 'STANDARD', headerFixed: 'false' });
  });

  it('projects header, contents and footer into their regions', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const layout = fixture.nativeElement.querySelector('appian-header-content-layout') as HTMLElement;
    expect(layout.querySelector('.hcl-header > .title')).not.toBeNull();
    expect(layout.querySelector('.hcl-contents > .hcl-contents-inner > .body')).not.toBeNull();
    expect(layout.querySelector('.hcl-footer > .foot')).not.toBeNull();
    expect(layout.dataset['background']).toBe('custom');
    expect(layout.dataset['dark']).toBeUndefined();
    expect(layout.style.getPropertyValue('--hcl-bg')).toBe('#fbfbfb');
    expect(layout.dataset['headerFixed']).toBe('true');
  });

  it('marks dark schemes and dark hex colors', () => {
    expect(create({ backgroundColor: 'PLUM_SCHEME' }).host.dataset['dark']).toBe('');
    expect(create({ backgroundColor: '#1a1e21' }).host.dataset['dark']).toBe('');
    expect(create({ backgroundColor: 'TRANSPARENT' }).host.dataset['dark']).toBeUndefined();
  });

  it('hides with showWhen and rejects invalid values', () => {
    expect(create({ showWhen: false }).host.hidden).toBe(true);
    expect(() => create({ contentsWidth: 'HUGE' })).toThrow(TypeError);
    expect(() => create({ backgroundColor: 'ACCENT' })).toThrow(TypeError);
    expect(() => create({ contentsPadding: 'BIG' })).toThrow(TypeError);
  });
});
