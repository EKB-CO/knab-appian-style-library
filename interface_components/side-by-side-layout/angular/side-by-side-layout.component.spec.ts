import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianSideBySideItemComponent, AppianSideBySideLayoutComponent } from './side-by-side-layout.component';
import {
  SBS_ALIGN_VERTICAL, SBS_ITEM_WIDTHS, SBS_MARGINS, SBS_SPACINGS, SBS_STACK_WHEN,
  SIDE_BY_SIDE_ITEM_DEFAULTS, SIDE_BY_SIDE_LAYOUT_DEFAULTS, type SbsItemWidth,
} from './side-by-side-layout.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
type Spec = { properties: Props; item: { properties: Props } };
const spec = (globalThis as unknown as { SideBySideLayoutSpec: Spec }).SideBySideLayoutSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianSideBySideLayoutComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

@Component({
  standalone: true,
  imports: [AppianSideBySideLayoutComponent, AppianSideBySideItemComponent],
  template: `
    <appian-side-by-side-layout alignVertical="MIDDLE" spacing="DENSE" [stackWhen]="['PHONE']">
      <appian-side-by-side-item width="MINIMIZE"><p class="a">A</p></appian-side-by-side-item>
      <appian-side-by-side-item [showWhen]="second()"><p class="b">B</p></appian-side-by-side-item>
      <appian-side-by-side-item [width]="width()"><p class="c">C</p></appian-side-by-side-item>
    </appian-side-by-side-layout>
  `,
})
class Host {
  readonly second = signal(true);
  readonly width = signal<SbsItemWidth>('2X');
}

describe('AppianSideBySideLayoutComponent', () => {
  it('mirrors every layout and item property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      alignVertical: SBS_ALIGN_VERTICAL, spacing: SBS_SPACINGS, marginAbove: SBS_MARGINS, marginBelow: SBS_MARGINS,
      stackWhen: SBS_STACK_WHEN, width: SBS_ITEM_WIDTHS,
    };
    for (const [defaults, props, projected] of [
      [SIDE_BY_SIDE_LAYOUT_DEFAULTS, spec.properties, 'items'],
      [SIDE_BY_SIDE_ITEM_DEFAULTS, spec.item.properties, 'item'],
    ] as const) {
      const inputs = Object.keys(defaults);
      expect([...inputs, projected].sort()).toEqual(Object.keys(props).sort());
      for (const key of inputs) {
        expect((defaults as Record<string, unknown>)[key], key).toEqual(props[key].default);
        expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(props[key].values);
      }
    }
  });

  it('renders defaults: TOP, STANDARD spacing, never stacks, margin tokens', () => {
    const host = create();
    expect(host.classList).toContain('sbs-layout');
    expect({ ...host.dataset }).toEqual({ alignVertical: 'TOP', spacing: 'STANDARD' });
    expect(host.style.getPropertyValue('--sbs-margin-below')).toBe('var(--sbs-space-standard)');
    expect(host.style.getPropertyValue('--sbs-margin-above')).toBe('var(--sbs-space-none)');
  });

  it('projects items with widths and hides items with showWhen false', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const layout = fixture.nativeElement.querySelector('appian-side-by-side-layout') as HTMLElement;
    expect(layout.dataset['alignVertical']).toBe('MIDDLE');
    expect(layout.dataset['spacing']).toBe('DENSE');
    expect(layout.dataset['stackPhone']).toBe('');
    const items = [...layout.querySelectorAll<HTMLElement>(':scope > .sbs-item')];
    expect(items.map((i) => i.dataset['width'])).toEqual(['MINIMIZE', 'AUTO', '2X']);
    expect(items[0].querySelector(':scope > .a')).not.toBeNull();
    fixture.componentInstance.second.set(false);
    fixture.detectChanges();
    expect(items[1].hidden).toBe(true);
    fixture.componentInstance.width.set('WIDE' as SbsItemWidth);
    expect(() => fixture.detectChanges()).toThrow(TypeError);
  });

  it('rejects invalid values and NEVER combined with others', () => {
    expect(() => create({ stackWhen: ['NEVER', 'PHONE'] })).toThrow(TypeError);
    expect(() => create({ spacing: 'WIDE' })).toThrow(TypeError);
    expect(() => create({ alignVertical: 'CENTER' })).toThrow(TypeError);
    expect(create({ stackWhen: 'DESKTOP_NARROW' }).dataset['stackDesktopNarrow']).toBe('');
    expect(create({ showWhen: false }).hidden).toBe(true);
  });
});
