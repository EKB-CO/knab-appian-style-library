import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianDateTimeFieldComponent } from './date-time.component';
import {
  DATE_TIME_FIELD_LABEL_POSITIONS, DATE_TIME_FIELD_MARGIN_ABOVES, DATE_TIME_FIELD_MARGIN_BELOWS,
  DATE_TIME_FIELD_DEFAULTS,
} from './date-time.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { DateTimeFieldSpec: { properties: Props } }).DateTimeFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianDateTimeFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianDateTimeFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: DATE_TIME_FIELD_LABEL_POSITIONS,
      marginAbove: DATE_TIME_FIELD_MARGIN_ABOVES,
      marginBelow: DATE_TIME_FIELD_MARGIN_BELOWS,
    };
    expect(Object.keys(DATE_TIME_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(DATE_TIME_FIELD_DEFAULTS)) {
      const def = (DATE_TIME_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) expect(def, key).toEqual(specDef);
      else expect(def, key).toEqual(specDef);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders a datetime-local input with ABOVE label', () => {
    const host = create({ label: 'Start time', value: '2026-06-15T10:30' });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    const input = host.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('datetime-local');
    expect(input.value).toBe('2026-06-15T10:30');
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Start time');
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
    const host = create({ validations: ['Date and time is required.'] });
    expect(host.hasAttribute('data-invalid')).toBe(true);
    const messages = host.querySelectorAll('.dtm-message');
    expect(messages.length).toBe(1);
    expect(messages[0].textContent).toBe('Date and time is required.');
    expect(host.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });

  it('rejects invalid marginAbove', () => {
    expect(() => create({ marginAbove: 'HUGE' })).toThrow(TypeError);
  });

  it('applies label for attribute linking input', () => {
    const host = create({ label: 'Event time' });
    const label = host.querySelector('label') as HTMLLabelElement;
    const input = host.querySelector('input') as HTMLInputElement;
    expect(label.htmlFor).toBe(input.id);
  });
});
