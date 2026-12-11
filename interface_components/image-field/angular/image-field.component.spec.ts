import { TestBed } from '@angular/core/testing';
import '../properties.js';
import { AppianImageFieldComponent } from './image-field.component';
import {
  IMAGE_FIELD_ALIGNS, IMAGE_FIELD_DEFAULTS, IMAGE_FIELD_LABEL_POSITIONS,
  IMAGE_FIELD_MARGIN_ABOVES, IMAGE_FIELD_MARGIN_BELOWS,
  IMAGE_FIELD_SIZES, IMAGE_FIELD_STYLES,
} from './image-field.types';

type Props = Record<string, { default: unknown; values?: string[] }>;
const spec = (globalThis as unknown as { ImageFieldSpec: { properties: Props } }).ImageFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianImageFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('AppianImageFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: IMAGE_FIELD_LABEL_POSITIONS,
      size: IMAGE_FIELD_SIZES,
      style: IMAGE_FIELD_STYLES,
      align: IMAGE_FIELD_ALIGNS,
      marginAbove: IMAGE_FIELD_MARGIN_ABOVES,
      marginBelow: IMAGE_FIELD_MARGIN_BELOWS,
    };
    expect(Object.keys(IMAGE_FIELD_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());
    for (const key of Object.keys(IMAGE_FIELD_DEFAULTS)) {
      const def = (IMAGE_FIELD_DEFAULTS as Record<string, unknown>)[key];
      const specDef = spec.properties[key].default;
      if (Array.isArray(def) && Array.isArray(specDef)) expect(def, key).toEqual(specDef);
      else expect(def, key).toEqual(specDef);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);
    }
  });

  it('renders with default props and sets data-label-position', () => {
    const host = create();
    expect(host.dataset['labelPosition']).toBe('ABOVE');
    expect(host.dataset['size']).toBe('MEDIUM');
    expect(host.dataset['style']).toBe('STANDARD');
    expect(host.dataset['align']).toBe('START');
  });

  it('renders an img element for a!webImage', () => {
    const host = create({
      label: 'Photo',
      images: { type: 'webImage', source: 'https://example.com/img.png', altText: 'A photo' },
    });
    expect(host.querySelector('.af-label-text')?.textContent).toBe('Photo');
    const img = host.querySelector('img.imf-img') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.src).toContain('https://example.com/img.png');
    expect(img.alt).toBe('A photo');
  });

  it('renders multiple images from an array', () => {
    const host = create({
      images: [
        { type: 'webImage', source: 'https://example.com/a.png', altText: 'A' },
        { type: 'webImage', source: 'https://example.com/b.png', altText: 'B' },
      ],
    });
    const imgs = host.querySelectorAll('img.imf-img');
    expect(imgs.length).toBe(2);
  });

  it('skips images where showWhen is false', () => {
    const host = create({
      images: [
        { type: 'webImage', source: 'https://example.com/a.png', altText: 'A', showWhen: false },
        { type: 'webImage', source: 'https://example.com/b.png', altText: 'B', showWhen: true },
      ],
    });
    const imgs = host.querySelectorAll('img.imf-img');
    expect(imgs.length).toBe(1);
    expect((imgs[0] as HTMLImageElement).alt).toBe('B');
  });

  it('resolves document images with imageResolver', () => {
    const resolver = (img: unknown) => `https://docs.example.com/${(img as { document: number }).document}`;
    const host = create({
      images: { type: 'documentImage', document: 42, altText: 'Doc' },
      imageResolver: resolver,
    });
    const img = host.querySelector('img.imf-img') as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.src).toContain('https://docs.example.com/42');
  });

  it('renders no img when document image has no resolver', () => {
    const host = create({
      images: { type: 'documentImage', document: 42, altText: 'Doc' },
    });
    const imgs = host.querySelectorAll('img.imf-img');
    expect(imgs.length).toBe(0);
  });

  it('sets data-size on the host element', () => {
    expect(create({ size: 'SMALL' }).dataset['size']).toBe('SMALL');
    expect(create({ size: 'GALLERY' }).dataset['size']).toBe('GALLERY');
  });

  it('sets data-style on the host element', () => {
    expect(create({ style: 'AVATAR' }).dataset['style']).toBe('AVATAR');
  });

  it('hides with showWhen false', () => {
    expect(create({ showWhen: false }).hidden).toBe(true);
  });

  it('rejects invalid labelPosition', () => {
    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);
  });

  it('rejects invalid size', () => {
    expect(() => create({ size: 'HUGE' })).toThrow(TypeError);
  });

  it('rejects invalid style', () => {
    expect(() => create({ style: 'CIRCLE' })).toThrow(TypeError);
  });

  it('rejects invalid align', () => {
    expect(() => create({ align: 'LEFT' })).toThrow(TypeError);
  });
});
