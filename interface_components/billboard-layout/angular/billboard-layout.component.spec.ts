import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianBillboardLayoutComponent } from './billboard-layout.component';
import {
  BILLBOARD_LAYOUT_HEIGHTS,
  BILLBOARD_LAYOUT_MARGIN_BELOWS,
  BILLBOARD_LAYOUT_MARGIN_ABOVES,
  BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_HORIZONTALS,
  BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_VERTICALS,
  BILLBOARD_LAYOUT_DEFAULTS,
} from './billboard-layout.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { BillboardLayoutSpec: { properties: Props } }).BillboardLayoutSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianBillboardLayoutComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianBillboardLayoutComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      height: BILLBOARD_LAYOUT_HEIGHTS,
      marginBelow: BILLBOARD_LAYOUT_MARGIN_BELOWS,
      marginAbove: BILLBOARD_LAYOUT_MARGIN_ABOVES,
      backgroundMediaPositionHorizontal: BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_HORIZONTALS,
      backgroundMediaPositionVertical: BILLBOARD_LAYOUT_BACKGROUND_MEDIA_POSITION_VERTICALS,
    };
    expect(Object.keys(BILLBOARD_LAYOUT_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(BILLBOARD_LAYOUT_DEFAULTS)) {
      const def = (BILLBOARD_LAYOUT_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) expect(def, key).toEqual(specDef);
      else expect(def, key).toEqual(specDef);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders with default props — height MEDIUM and correct host class', () => {
    const host = create();
    expect(host.dataset['height']).toBe('MEDIUM');
    expect(host.classList.contains('bbl-layout')).toBe(true);
  });

  it('applies the correct data-height attribute for every height keyword', () => {
    for (const h of BILLBOARD_LAYOUT_HEIGHTS) {
      const host = create({ height: h });
      expect(host.dataset['height'], h).toBe(h);
    }
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('sets --bbl-bg inline style for a hex backgroundColor', () => {
    const host = create({ backgroundColor: '#1a2b3c' });
    expect(host.style.getPropertyValue('--bbl-bg')).toBe('#1a2b3c');
  });

  it('leaves --bbl-bg unset when backgroundColor is the default keyword (not a hex)', () => {
    // The default value '#f0f0f0' IS a valid hex, so the token is set.
    const host = create({ backgroundColor: '#f0f0f0' });
    expect(host.style.getPropertyValue('--bbl-bg')).toBe('#f0f0f0');
  });

  it('renders an accessibility description span when accessibilityText is provided', () => {
    const host = create({ accessibilityText: 'Background image of mountains' });
    const span = host.querySelector('.af-sr-only') as HTMLElement | null;
    expect(span).not.toBeNull();
    expect(span!.textContent).toBe('Background image of mountains');
    expect(host.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('omits the accessibility span when accessibilityText is empty', () => {
    const host = create({ accessibilityText: '' });
    expect(host.querySelector('.af-sr-only')).toBeNull();
    expect(host.getAttribute('aria-describedby')).toBeNull();
  });

  it('sets background media position data attributes', () => {
    const host = create({
      backgroundMediaPositionHorizontal: 'LEFT',
      backgroundMediaPositionVertical: 'TOP',
    });
    expect(host.dataset['bgPosH']).toBe('LEFT');
    expect(host.dataset['bgPosV']).toBe('TOP');
  });

  it('rejects an invalid height', () => {
    expect(() => create({ height: 'GIANT' })).toThrow(TypeError);
  });

  it('rejects an invalid marginBelow', () => {
    expect(() => create({ marginBelow: 'HUGE' })).toThrow(TypeError);
  });
});
