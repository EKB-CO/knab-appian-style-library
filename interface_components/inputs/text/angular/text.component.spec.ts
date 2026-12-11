import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianTextFieldComponent } from './text.component';
import {
  TEXT_FIELD_ALIGNS, TEXT_FIELD_DEFAULTS, TEXT_FIELD_LABEL_POSITIONS, TEXT_FIELD_MARGINS,
} from './text.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { TextFieldSpec: { properties: Props } }).TextFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianTextFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianTextFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: TEXT_FIELD_LABEL_POSITIONS,
      align: TEXT_FIELD_ALIGNS,
      marginAbove: TEXT_FIELD_MARGINS,
      marginBelow: TEXT_FIELD_MARGINS,
    };
    expect(Object.keys(TEXT_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(TEXT_FIELD_DEFAULTS)) {
      const def = (TEXT_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) {
        expect(def, key).toEqual(specDef);
      } else {
        expect(def, key).toEqual(specDef);
      }
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders an input with ABOVE label', () => {
    const host = create({ label: 'Full name', value: 'Alice' });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('text');
    expect(input.value).toBe('Alice');
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Full name');
  });

  it('renders masked input as password type', () => {
    const input = create({ masked: true }).querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('password');
  });

  it('renders disabled and readOnly states', () => {
    expect(create({ disabled: true }).querySelector('input')?.disabled).toBe(true);
    expect(create({ readOnly: true }).querySelector('input')?.readOnly).toBe(true);
  });

  it('renders validation messages and sets aria-invalid', () => {
    const host = create({ validations: ['This field is required.', 'Invalid format.'] });
    expect(host.hasAttribute('data-invalid')).toBe(true);
    const messages = host.querySelectorAll('.ti-message');
    expect(messages.length).toBe(2);
    expect(messages[0].textContent).toBe('This field is required.');
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });

  it('applies characterLimit as maxLength', () => {
    const input = create({ characterLimit: 50 }).querySelector('input') as HTMLInputElement;
    expect(input.maxLength).toBe(50);
  });
});
