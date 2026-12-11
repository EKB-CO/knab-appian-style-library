import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianDateFieldComponent } from './date.component';
import {
  DATE_FIELD_DEFAULTS, DATE_FIELD_LABEL_POSITIONS, DATE_FIELD_MARGINS,
} from './date.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { DateFieldSpec: { properties: Props } }).DateFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianDateFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianDateFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: DATE_FIELD_LABEL_POSITIONS,
      marginAbove: DATE_FIELD_MARGINS,
      marginBelow: DATE_FIELD_MARGINS,
    };
    expect(Object.keys(DATE_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(DATE_FIELD_DEFAULTS)) {
      const def = (DATE_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) {
        expect(def, key).toEqual(specDef);
      } else {
        expect(def, key).toEqual(specDef);
      }
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders a date input with ABOVE label', () => {
    const host = create({ label: 'Start date', value: '2026-06-15' });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('date');
    expect(input.value).toBe('2026-06-15');
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Start date');
  });

  it('renders with null value', () => {
    const input = create({ value: null }).querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('');
  });

  it('renders disabled and readOnly states', () => {
    expect(create({ disabled: true }).querySelector('input')?.disabled).toBe(true);
    expect(create({ readOnly: true }).querySelector('input')?.readOnly).toBe(true);
  });

  it('renders validation messages and sets aria-invalid', () => {
    const host = create({ validations: ['Date is required.'] });
    expect(host.hasAttribute('data-invalid')).toBe(true);
    const messages = host.querySelectorAll('.dt-message');
    expect(messages.length).toBe(1);
    expect(messages[0].textContent).toBe('Date is required.');
    expect(host.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects invalid ISO date value', () => {
    expect(() => create({ value: '15/06/2026' })).toThrow(TypeError);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });
});
