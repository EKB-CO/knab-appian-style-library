import { Component, signal, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianButtonArrayLayoutComponent, AppianButtonWidgetComponent } from './button-array-layout.component';
import {
  BUTTON_ARRAY_LAYOUT_DEFAULTS, BUTTON_COLORS, BUTTON_ICON_POSITIONS, BUTTON_LAYOUT_ALIGNS, BUTTON_LAYOUT_MARGINS,
  BUTTON_SIZES, BUTTON_STYLES, BUTTON_WIDGET_DEFAULTS, BUTTON_WIDTHS,
} from './button-array-layout.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
type Spec = { properties: Props; button: { properties: Props } };
const spec = (globalThis as unknown as { ButtonArrayLayoutSpec: Spec }).ButtonArrayLayoutSpec;

function create<T>(type: Type<T>, inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

@Component({
  standalone: true,
  imports: [AppianButtonArrayLayoutComponent, AppianButtonWidgetComponent],
  template: `
    <appian-button-array-layout align="START" marginBelow="NONE">
      <appian-button-widget label="Start" [value]="7" [saveInto]="save" (clicked)="clicked.set($event)" />
      <appian-button-widget icon="refresh" accessibilityText="Refresh" size="SMALL" [showWhen]="second()" />
    </appian-button-array-layout>
  `,
})
class Host {
  readonly second = signal(true);
  readonly clicked = signal<unknown>(null);
  saved: unknown = null;
  readonly save = (value: unknown) => { this.saved = value; };
}

describe('AppianButtonArrayLayoutComponent', () => {
  it('mirrors every layout and button property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      align: BUTTON_LAYOUT_ALIGNS, marginBelow: BUTTON_LAYOUT_MARGINS, marginAbove: BUTTON_LAYOUT_MARGINS,
      style: BUTTON_STYLES, color: BUTTON_COLORS, size: BUTTON_SIZES, width: BUTTON_WIDTHS, iconPosition: BUTTON_ICON_POSITIONS,
    };
    for (const [defaults, props, projected] of [
      [BUTTON_ARRAY_LAYOUT_DEFAULTS, spec.properties, ['buttons']],
      [BUTTON_WIDGET_DEFAULTS, spec.button.properties, []],
    ] as const) {
      const inputs = Object.keys(defaults);
      expect([...inputs, ...projected].sort()).toEqual(Object.keys(props).sort());
      for (const key of inputs) {
        expect((defaults as Record<string, unknown>)[key], key).toEqual(props[key].default);
        expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(props[key].values);
      }
    }
  });

  it('renders layout defaults: END align and margin tokens', () => {
    const { host } = create(AppianButtonArrayLayoutComponent);
    expect(host.classList).toContain('bal-layout');
    expect(host.dataset['align']).toBe('END');
    expect(host.style.getPropertyValue('--bal-margin-below')).toBe('var(--bal-space-standard)');
    expect(host.getAttribute('role')).toBeNull();
  });

  it('renders button defaults and a hex color', () => {
    const { host, fixture } = create(AppianButtonWidgetComponent, { label: 'Start' });
    const button = host.querySelector('button.bw-btn') as HTMLButtonElement;
    expect(host.classList).toContain('bw-wrapper');
    expect({ ...button.dataset }).toEqual({ style: 'OUTLINE', size: 'STANDARD', color: 'ACCENT' });
    expect(button.textContent?.trim()).toBe('Start');
    fixture.componentRef.setInput('color', '#ffcc00');
    fixture.detectChanges();
    expect(button.dataset['color']).toBe('HEX');
    expect(button.dataset['light']).toBe('');
    expect(button.style.getPropertyValue('--bw-color')).toBe('#ffcc00');
  });

  it('projects buttons, calls saveInto, emits clicked and labels icon-only buttons', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const layout = fixture.nativeElement.querySelector('appian-button-array-layout') as HTMLElement;
    expect(layout.dataset['align']).toBe('START');
    const buttons = [...layout.querySelectorAll<HTMLButtonElement>('button.bw-btn')];
    expect(buttons.length).toBe(2);
    buttons[0].click();
    expect(fixture.componentInstance.saved).toBe(7);
    expect(fixture.componentInstance.clicked()).toBe(7);
    expect(buttons[1].getAttribute('aria-label')).toBe('Refresh');
    expect(buttons[1].dataset['iconOnly']).toBe('');
    expect(buttons[1].querySelector('svg[data-icon="refresh"]')).not.toBeNull();
    fixture.componentInstance.second.set(false);
    fixture.detectChanges();
    expect((buttons[1].parentElement as HTMLElement).hidden).toBe(true);
  });

  it('rejects invalid values', () => {
    expect(() => create(AppianButtonWidgetComponent, { style: 'FLAT' })).toThrow(TypeError);
    expect(() => create(AppianButtonWidgetComponent, { color: 'BLUE' })).toThrow(TypeError);
    expect(() => create(AppianButtonWidgetComponent, { icon: 'no-such-icon' })).toThrow(TypeError);
    expect(() => create(AppianButtonArrayLayoutComponent, { align: 'LEFT' })).toThrow(TypeError);
  });
});
