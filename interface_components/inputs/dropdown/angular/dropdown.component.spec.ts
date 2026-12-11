import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianDropdownFieldComponent } from './dropdown.component';
import {
  DROPDOWN_FIELD_LABEL_POSITIONS, DROPDOWN_FIELD_SEARCH_DISPLAYS, DROPDOWN_FIELD_MARGIN_ABOVES, DROPDOWN_FIELD_MARGIN_BELOWS,
  DROPDOWN_FIELD_DEFAULTS,
} from './dropdown.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { DropdownFieldSpec: { properties: Props } }).DropdownFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianDropdownFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianDropdownFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: DROPDOWN_FIELD_LABEL_POSITIONS,
      searchDisplay: DROPDOWN_FIELD_SEARCH_DISPLAYS,
      marginAbove: DROPDOWN_FIELD_MARGIN_ABOVES,
      marginBelow: DROPDOWN_FIELD_MARGIN_BELOWS,
    };
    expect(Object.keys(DROPDOWN_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(DROPDOWN_FIELD_DEFAULTS)) {
      const def = (DROPDOWN_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) expect(def, key).toEqual(specDef);
      else expect(def, key).toEqual(specDef);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders a select element with ABOVE label position', () => {
    const host = create({
      label: 'Country',
      choiceLabels: ['Option A', 'Option B'],
      choiceValues: ['A', 'B'],
      value: null,
      placeholder: 'Select one',
    });
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    const select = host.querySelector('select') as HTMLSelectElement;
    expect(select).toBeTruthy();
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Country');
  });

  it('renders choice options in order', () => {
    const host = create({
      choiceLabels: ['Alpha', 'Beta', 'Gamma'],
      choiceValues: ['a', 'b', 'c'],
      placeholder: 'Pick one',
    });
    const options = host.querySelectorAll('select option');
    // first option is the placeholder
    expect(options[0].textContent).toBe('Pick one');
    expect((options[0] as HTMLOptionElement).value).toBe('');
    expect(options[1].textContent).toBe('Alpha');
    expect((options[1] as HTMLOptionElement).value).toBe('a');
    expect(options[3].textContent).toBe('Gamma');
    expect((options[3] as HTMLOptionElement).value).toBe('c');
  });

  it('marks the matching option selected when value is set', () => {
    const host = create({
      choiceLabels: ['Alpha', 'Beta'],
      choiceValues: ['a', 'b'],
      value: 'b',
    });
    const select = host.querySelector('select') as HTMLSelectElement;
    expect(select.value).toBe('b');
  });

  it('renders with no selection (null value and placeholder)', () => {
    const host = create({
      choiceLabels: ['A'],
      choiceValues: ['a'],
      value: null,
      placeholder: 'Select…',
    });
    expect(host.hasAttribute('data-showing-placeholder')).toBe(true);
    const select = host.querySelector('select') as HTMLSelectElement;
    expect(select.value).toBe('');
  });

  it('does not set data-showing-placeholder when value is set', () => {
    const host = create({
      choiceLabels: ['A'],
      choiceValues: ['a'],
      value: 'a',
      placeholder: 'Select…',
    });
    expect(host.hasAttribute('data-showing-placeholder')).toBe(false);
  });

  it('renders disabled state', () => {
    const host = create({
      choiceLabels: ['A'],
      choiceValues: ['a'],
      disabled: true,
      placeholder: 'Select…',
    });
    expect((host.querySelector('select') as HTMLSelectElement).disabled).toBe(true);
  });

  it('renders validation messages and sets aria-invalid', () => {
    const host = create({
      choiceLabels: ['A'],
      choiceValues: ['a'],
      placeholder: 'Select…',
      validations: ['This field is required.'],
    });
    expect(host.hasAttribute('data-invalid')).toBe(true);
    const messages = host.querySelectorAll('.dd-message');
    expect(messages.length).toBe(1);
    expect(messages[0].textContent).toBe('This field is required.');
    expect(host.querySelector('select')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });

  it('rejects invalid searchDisplay', () => {
    expect(() => create({ searchDisplay: 'ALWAYS' })).toThrow(TypeError);
  });

  it('renders no select when showWhen is false (no children)', () => {
    const host = create({ showWhen: false });
    expect(host.querySelector('select')).toBeNull();
  });

  it('label for attribute points to select id', () => {
    const host = create({ label: 'Size', choiceLabels: ['S', 'M'], choiceValues: ['s', 'm'], placeholder: 'Pick' });
    const label = host.querySelector('label.af-label-text') as HTMLLabelElement;
    const select = host.querySelector('select') as HTMLSelectElement;
    expect(label.htmlFor).toBe(select.id);
  });
});
