import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianColumnLayoutComponent, AppianColumnsLayoutComponent } from './columns-layout.component';
import {
  COLUMNS_ALIGN_VERTICAL, COLUMNS_LAYOUT_DEFAULTS, COLUMNS_MARGINS, COLUMNS_SPACINGS, COLUMNS_STACK_WHEN,
  COLUMN_LAYOUT_DEFAULTS, COLUMN_WIDTHS, type ColumnWidth,
} from './columns-layout.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
type Spec = { properties: Props; column: { properties: Props } };
const spec = (globalThis as unknown as { ColumnsLayoutSpec: Spec }).ColumnsLayoutSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianColumnsLayoutComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

@Component({
  standalone: true,
  imports: [AppianColumnsLayoutComponent, AppianColumnLayoutComponent],
  template: `
    <appian-columns-layout [stackWhen]="['TABLET_PORTRAIT', 'PHONE']" spacing="SPARSE" [showDividers]="true">
      <appian-column-layout width="2X"><p class="a">A</p></appian-column-layout>
      <appian-column-layout [showWhen]="second()"><p class="b">B</p></appian-column-layout>
      <appian-column-layout [width]="width()"><p class="c">C</p></appian-column-layout>
    </appian-columns-layout>
  `,
})
class Host {
  readonly second = signal(true);
  readonly width = signal<ColumnWidth>('NARROW');
}

describe('AppianColumnsLayoutComponent', () => {
  it('mirrors every layout and column property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      alignVertical: COLUMNS_ALIGN_VERTICAL, marginBelow: COLUMNS_MARGINS, marginAbove: COLUMNS_MARGINS,
      stackWhen: COLUMNS_STACK_WHEN, spacing: COLUMNS_SPACINGS, width: COLUMN_WIDTHS,
    };
    for (const [defaults, props, projected] of [
      [COLUMNS_LAYOUT_DEFAULTS, spec.properties, 'columns'],
      [COLUMN_LAYOUT_DEFAULTS, spec.column.properties, 'contents'],
    ] as const) {
      const inputs = Object.keys(defaults);
      expect([...inputs, projected].sort()).toEqual(Object.keys(props).sort());
      for (const key of inputs) {
        expect((defaults as Record<string, unknown>)[key], key).toEqual(props[key].default);
        expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(props[key].values);
      }
    }
  });

  it('renders defaults: stack on phone only, STANDARD spacing and margin tokens', () => {
    const { host } = create();
    expect(host.classList).toContain('col-layout');
    expect({ ...host.dataset }).toEqual({ alignVertical: 'TOP', spacing: 'STANDARD', showDividers: 'false', stackPhone: '' });
    expect(host.style.getPropertyValue('--col-margin-below')).toBe('var(--col-space-standard)');
    expect(host.style.getPropertyValue('--col-margin-above')).toBe('var(--col-space-none)');
  });

  it('accepts a single stackWhen value and NEVER', () => {
    expect(create({ stackWhen: 'DESKTOP_WIDE' }).host.dataset['stackDesktopWide']).toBe('');
    const never = create({ stackWhen: ['NEVER'] }).host;
    expect(Object.keys(never.dataset).filter((key) => key.startsWith('stack'))).toEqual([]);
  });

  it('projects columns with widths and hides columns with showWhen false', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const layout = fixture.nativeElement.querySelector('appian-columns-layout') as HTMLElement;
    expect(layout.dataset['stackTabletPortrait']).toBe('');
    expect(layout.dataset['stackPhone']).toBe('');
    expect(layout.dataset['spacing']).toBe('SPARSE');
    expect(layout.dataset['showDividers']).toBe('true');
    const columns = [...layout.querySelectorAll<HTMLElement>(':scope > .col-column')];
    expect(columns.map((c) => c.dataset['width'])).toEqual(['2X', 'AUTO', 'NARROW']);
    expect(columns[0].querySelector(':scope > .col-inner > .a')).not.toBeNull();
    fixture.componentInstance.second.set(false);
    fixture.detectChanges();
    expect(columns[1].hidden).toBe(true);
    fixture.componentInstance.width.set('HUGE' as ColumnWidth);
    expect(() => fixture.detectChanges()).toThrow(TypeError);
  });

  it('rejects invalid values and NEVER combined with others', () => {
    expect(() => create({ stackWhen: ['NEVER', 'PHONE'] })).toThrow(TypeError);
    expect(() => create({ stackWhen: ['WATCH'] })).toThrow(TypeError);
    expect(() => create({ spacing: 'WIDE' })).toThrow(TypeError);
    expect(() => create({ alignVertical: 'CENTER' })).toThrow(TypeError);
    expect(create({ showWhen: false }).host.hidden).toBe(true);
  });
});
