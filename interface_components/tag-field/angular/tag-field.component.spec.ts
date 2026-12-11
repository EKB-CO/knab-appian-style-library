import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianTagFieldComponent } from './tag-field.component';
import {
  TAG_COLORS, TAG_FIELD_ALIGNS, TAG_FIELD_DEFAULTS, TAG_FIELD_LABEL_POSITIONS, TAG_FIELD_MARGINS, TAG_FIELD_SIZES,
  TAG_ITEM_DEFAULTS, TAG_TEXT_COLORS,
} from './tag-field.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
type Spec = { properties: Props; tag: { properties: Props } };
const spec = (globalThis as unknown as { TagFieldSpec: Spec }).TagFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianTagFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianTagFieldComponent', () => {
  it('mirrors every field and tag property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: TAG_FIELD_LABEL_POSITIONS, align: TAG_FIELD_ALIGNS, size: TAG_FIELD_SIZES,
      marginAbove: TAG_FIELD_MARGINS, marginBelow: TAG_FIELD_MARGINS, backgroundColor: TAG_COLORS, textColor: TAG_TEXT_COLORS,
    };
    for (const [defaults, props] of [[TAG_FIELD_DEFAULTS, spec.properties], [TAG_ITEM_DEFAULTS, spec.tag.properties]] as const) {
      expect(Object.keys(defaults).sort()).toEqual(Object.keys(props).sort());
      for (const key of Object.keys(defaults)) {
        expect((defaults as Record<string, unknown>)[key], key).toEqual(props[key].default);
        expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(props[key].values);
      }
    }
  });

  it('renders tags with colors, contrast text and a collapsed label', () => {
    const host = create({
      label: 'Alerts count', labelPosition: 'COLLAPSED', size: 'SMALL', marginBelow: 'NONE',
      tags: [{ text: 2, backgroundColor: 'NEGATIVE' }, { text: 'Low', backgroundColor: 'WARN' }, { text: 'Hex', backgroundColor: '#ffffff', textColor: '#ff0000' }, { text: 'x', showWhen: false }],
    });
    expect(host.dataset['size']).toBe('SMALL');
    expect(host.style.getPropertyValue('--af-margin-below')).toBe('var(--af-space-none)');
    expect(host.querySelector('.af-label')?.classList).toContain('af-sr-only');
    const tags = [...host.querySelectorAll<HTMLElement>('.tf-tag')];
    expect(tags.map((t) => t.textContent)).toEqual(['2', 'Low', 'Hex']);
    expect(tags[0].dataset['background']).toBe('NEGATIVE');
    expect(tags[0].dataset['dark']).toBe('');
    expect(tags[0].title).toBe('2');
    expect(tags[1].dataset['dark']).toBeUndefined();
    expect(tags[2].style.color).toBe('rgb(255, 0, 0)');
    expect(host.querySelector('.tf-tags')?.getAttribute('aria-labelledby')).toBe(host.querySelector('.af-label-text')?.id);
  });

  it('rejects invalid values', () => {
    expect(() => create({ size: 'LARGE' })).toThrow(TypeError);
    expect(() => create({ tags: [{ backgroundColor: 'BLUE' }] })).toThrow(TypeError);
    expect(() => create({ tags: [{ color: 'ACCENT' }] })).toThrow(TypeError);
    expect(create({ showWhen: false }).hidden).toBe(true);
  });
});
