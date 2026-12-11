import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianParagraphFieldComponent } from './paragraph.component';
import {
  PARAGRAPH_FIELD_LABEL_POSITIONS, PARAGRAPH_FIELD_HEIGHTS, PARAGRAPH_FIELD_REFRESH_AFTERS, PARAGRAPH_FIELD_MARGIN_ABOVES, PARAGRAPH_FIELD_MARGIN_BELOWS,
  PARAGRAPH_FIELD_DEFAULTS,
} from './paragraph.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { ParagraphFieldSpec: { properties: Props } }).ParagraphFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianParagraphFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianParagraphFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: PARAGRAPH_FIELD_LABEL_POSITIONS,
      height: PARAGRAPH_FIELD_HEIGHTS,
      refreshAfter: PARAGRAPH_FIELD_REFRESH_AFTERS,
      marginAbove: PARAGRAPH_FIELD_MARGIN_ABOVES,
      marginBelow: PARAGRAPH_FIELD_MARGIN_BELOWS,
    };
    expect(Object.keys(PARAGRAPH_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(PARAGRAPH_FIELD_DEFAULTS)) {
      const def = (PARAGRAPH_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) expect(def, key).toEqual(specDef);
      else expect(def, key).toEqual(specDef);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders a textarea with ABOVE label', () => {
    const host = create({ label: 'Notes', value: 'Hello' });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    const ta = host.querySelector('textarea') as HTMLTextAreaElement;
    expect(ta).not.toBeNull();
    expect(ta.value).toBe('Hello');
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Notes');
  });

  it('applies MEDIUM height by default', () => {
    expect(create().dataset['height']).toBe('MEDIUM');
  });

  it('applies SHORT and TALL height variants', () => {
    expect(create({ height: 'SHORT' }).dataset['height']).toBe('SHORT');
    expect(create({ height: 'TALL' }).dataset['height']).toBe('TALL');
  });

  it('renders disabled and readOnly states', () => {
    expect(create({ disabled: true }).querySelector('textarea')?.disabled).toBe(true);
    expect(create({ readOnly: true }).querySelector('textarea')?.readOnly).toBe(true);
  });

  it('renders validation messages and sets aria-invalid', () => {
    const host = create({ validations: ['This field is required.'] });
    expect(host.hasAttribute('data-invalid')).toBe(true);
    const msgs = host.querySelectorAll('.pf-message');
    expect(msgs.length).toBe(1);
    expect(msgs[0].textContent).toBe('This field is required.');
    expect(host.querySelector('textarea')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('shows character count when showCharacterCount and characterLimit are set', () => {
    const host = create({ characterLimit: 100, showCharacterCount: true, value: 'Hi' });
    const counter = host.querySelector('.pf-char-count');
    expect(counter).not.toBeNull();
    expect(counter?.textContent).toContain('98');
  });

  it('hides character count when showCharacterCount is false', () => {
    const host = create({ characterLimit: 100, showCharacterCount: false });
    expect(host.querySelector('.pf-char-count')).toBeNull();
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });

  it('rejects invalid height', () => {
    expect(() => create({ height: 'EXTRA_TALL' })).toThrow(TypeError);
  });
});
