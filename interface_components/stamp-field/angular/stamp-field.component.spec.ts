import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianStampFieldComponent } from './stamp-field.component';
import {
  STAMP_ALIGNS, STAMP_BACKGROUNDS, STAMP_CONTENT_COLORS, STAMP_FIELD_DEFAULTS, STAMP_LABEL_POSITIONS, STAMP_MARGINS,
  STAMP_SHAPES, STAMP_SIZES,
} from './stamp-field.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { StampFieldSpec: { properties: Props } }).StampFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianStampFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianStampFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: STAMP_LABEL_POSITIONS, backgroundColor: STAMP_BACKGROUNDS, contentColor: STAMP_CONTENT_COLORS,
      size: STAMP_SIZES, shape: STAMP_SHAPES, align: STAMP_ALIGNS, marginAbove: STAMP_MARGINS, marginBelow: STAMP_MARGINS,
    };
    expect(Object.keys(STAMP_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(STAMP_FIELD_DEFAULTS)) {
      expect((STAMP_FIELD_DEFAULTS as Record<string, unknown>)[key], key).toEqual(spec.properties[key].default);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders a TINY ACCENT bell stamp with an empty ABOVE label', () => {
    const host = create({ icon: 'BELL', size: 'TINY' });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    expect(host.querySelector('.af-label')).toBeNull();
    const stamp = host.querySelector('.sf-stamp') as HTMLElement;
    expect({ ...stamp.dataset }).toEqual({ size: 'TINY', shape: 'ROUNDED', background: 'ACCENT' });
    expect(stamp.querySelector('svg[data-icon="bell"]')).not.toBeNull();
  });

  it('renders text, hex colors and light backgrounds', () => {
    const host = create({ text: 'AB', backgroundColor: '#ffffff', contentColor: 'NEGATIVE', shape: 'SQUARED' });
    const stamp = host.querySelector('.sf-stamp') as HTMLElement;
    expect(stamp.querySelector('.sf-text')?.textContent).toBe('AB');
    expect(stamp.dataset['light']).toBe('');
    expect(stamp.dataset['content']).toBe('NEGATIVE');
    expect(stamp.style.getPropertyValue('--sf-background')).toBe('#ffffff');
    expect(create({ backgroundColor: 'TRANSPARENT' }).querySelector('.sf-stamp')?.hasAttribute('data-light')).toBe(true);
  });

  it('rejects invalid values', () => {
    expect(() => create({ size: 'HUGE' })).toThrow(TypeError);
    expect(() => create({ shape: 'CIRCLE' })).toThrow(TypeError);
    expect(() => create({ icon: 'no-such-icon' })).toThrow(TypeError);
    expect(create({ showWhen: false }).hidden).toBe(true);
  });
});
