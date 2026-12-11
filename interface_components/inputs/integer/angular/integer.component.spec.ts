import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianIntegerFieldComponent } from './integer.component';
import {
  INTEGER_FIELD_ALIGNS, INTEGER_FIELD_DEFAULTS, INTEGER_FIELD_LABEL_POSITIONS, INTEGER_FIELD_MARGINS,
} from './integer.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { IntegerFieldSpec: { properties: Props } }).IntegerFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianIntegerFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianIntegerFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: INTEGER_FIELD_LABEL_POSITIONS,
      align: INTEGER_FIELD_ALIGNS,
      marginAbove: INTEGER_FIELD_MARGINS,
      marginBelow: INTEGER_FIELD_MARGINS,
    };
    expect(Object.keys(INTEGER_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(INTEGER_FIELD_DEFAULTS)) {
      const def = (INTEGER_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) {
        expect(def, key).toEqual(specDef);
      } else {
        expect(def, key).toEqual(specDef);
      }
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders a number input with ABOVE label', () => {
    const host = create({ label: 'Score', value: 42 });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('number');
    expect(input.value).toBe('42');
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Score');
  });

  it('renders with null value as empty input', () => {
    const input = create({ value: null }).querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('');
  });

  it('renders disabled and readOnly states', () => {
    expect(create({ disabled: true }).querySelector('input')?.disabled).toBe(true);
    expect(create({ readOnly: true }).querySelector('input')?.readOnly).toBe(true);
  });

  it('renders validation messages and sets aria-invalid', () => {
    const host = create({ validations: ['Must be a positive number.'] });
    expect(host.hasAttribute('data-invalid')).toBe(true);
    const messages = host.querySelectorAll('.ni-message');
    expect(messages.length).toBe(1);
    expect(messages[0].textContent).toBe('Must be a positive number.');
    expect(host.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects a non-integer value', () => {
    expect(() => create({ value: 3.14 })).toThrow(TypeError);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });

  it('applies END text alignment', () => {
    const host = create({ align: 'END' });
    expect(host.dataset['align']).toBe('END');
  });
});
