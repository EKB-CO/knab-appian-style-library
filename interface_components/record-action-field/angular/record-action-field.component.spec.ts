import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianRecordActionFieldComponent } from './record-action-field.component';
import {
  RECORD_ACTION_ALIGNS, RECORD_ACTION_DISPLAYS, RECORD_ACTION_FIELD_DEFAULTS, RECORD_ACTION_ITEM_DEFAULTS, RECORD_ACTION_STYLES,
  type RecordActionEvent,
} from './record-action-field.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
type Spec = { properties: Props; action: { properties: Props } };
const spec = (globalThis as unknown as { RecordActionFieldSpec: Spec }).RecordActionFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianRecordActionFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

const NEW_ITEM = { action: 'new', label: 'New Catalog Item', icon: 'plus', description: 'Action to create a new Catalog Item' };

describe('AppianRecordActionFieldComponent', () => {
  it('mirrors every field and item property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = { style: RECORD_ACTION_STYLES, display: RECORD_ACTION_DISPLAYS, align: RECORD_ACTION_ALIGNS };
    for (const [defaults, props] of [[RECORD_ACTION_FIELD_DEFAULTS, spec.properties], [RECORD_ACTION_ITEM_DEFAULTS, spec.action.properties]] as const) {
      expect(Object.keys(defaults).sort()).toEqual(Object.keys(props).sort());
      for (const key of Object.keys(defaults)) {
        expect((defaults as Record<string, unknown>)[key], key).toEqual(props[key].default);
        expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(props[key].values);
      }
    }
  });

  it('renders a SIDEBAR action as a full-width SMALL SECONDARY button and emits the action', () => {
    const { host, fixture } = create({ actions: [NEW_ITEM], style: 'SIDEBAR', align: 'CENTER' });
    const events: RecordActionEvent[] = [];
    fixture.componentInstance.action.subscribe((event) => events.push(event));
    expect(host.dataset['style']).toBe('SIDEBAR');
    const wrapper = host.querySelector('.bw-wrapper') as HTMLElement;
    expect(wrapper.dataset['width']).toBe('FILL');
    const button = wrapper.querySelector('button') as HTMLButtonElement;
    expect({ ...button.dataset }).toEqual({ style: 'OUTLINE', size: 'SMALL', color: 'SECONDARY' });
    expect(button.textContent?.replace(/\s+/g, ' ').trim()).toBe('New Catalog Item - Action to create a new Catalog Item');
    expect(button.querySelector('svg[data-icon="plus"]')).not.toBeNull();
    button.click();
    expect(events).toEqual([{ action: 'new', identifier: null }]);
  });

  it('renders ICON display with the label as the accessible name', () => {
    const { host } = create({ actions: [NEW_ITEM], display: 'ICON' });
    const button = host.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('New Catalog Item');
    expect(button.querySelector('.bw-text')).toBeNull();
  });

  it('rejects invalid values', () => {
    expect(() => create({ style: 'CARDS' })).toThrow(TypeError);
    expect(() => create({ actions: [{ name: 'x' }] })).toThrow(TypeError);
    expect(create({ showWhen: false }).host.hidden).toBe(true);
  });
});
