import { TestBed } from '@angular/core/testing';
import '../properties.js';
import '../../../icons/icons-data.js';
import '../rich-text-display-field.js';
import { AppianRichTextDisplayFieldComponent, type RichTextLinkClick } from './rich-text-display-field.component';
import {
  RICH_TEXT_ALIGNS, RICH_TEXT_BULLETED_MARKERS, RICH_TEXT_COLORS, RICH_TEXT_DISPLAY_FIELD_DEFAULTS, RICH_TEXT_FONT_WEIGHTS,
  RICH_TEXT_HELP_TOOLTIP_MAX_LENGTH, RICH_TEXT_IMAGE_DEFAULTS, RICH_TEXT_ITEM_DEFAULTS, RICH_TEXT_LABEL_POSITIONS,
  RICH_TEXT_LINK_STYLES, RICH_TEXT_LIST_DEFAULTS, RICH_TEXT_LIST_ITEM_DEFAULTS, RICH_TEXT_MARGINS, RICH_TEXT_NUMBERED_MARKERS,
  RICH_TEXT_OPEN_LINK_IN, RICH_TEXT_SIZES, RICH_TEXT_STYLES, buildRichTextBlocks, documentImage, iconIndicator,
  richTextBulletedList, richTextIcon, richTextImage, richTextItem, richTextListItem, richTextNumberedList, webImage,
  type RichTextValue,
} from './rich-text-display-field.types';

type Definition = { default: unknown; values?: string[] };
type Spec = {
  properties: Record<string, Definition>;
  richTextItem: Record<string, Definition>;
  richTextBulletedList: Record<string, Definition>;
  richTextNumberedList: Record<string, Definition>;
  richTextListItem: Record<string, Definition>;
  richTextImage: Record<string, Definition>;
  fontWeights: Record<string, number>;
  numberedListMarkers: string[];
  bulletedListMarkers: string[];
  openLinkIn: string[];
  helpTooltipMaxLength: number;
};
const globals = globalThis as unknown as { RichTextDisplayFieldSpec: Spec; AppianRichText: { buildBlocks(value: unknown): unknown } };
const spec = globals.RichTextDisplayFieldSpec;

function create(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(AppianRichTextDisplayFieldComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

const defaults = (definition: Record<string, Definition>) => Object.fromEntries(Object.entries(definition).map(([key, d]) => [key, d.default]));

const SAMPLE: RichTextValue = [
  'Lead ',
  richTextItem({ text: ['Jane ', richTextItem({ text: 'Doe', style: 'EMPHASIS' })], style: ['STRONG', 'LIGHT'], size: 'LARGE', color: '#8056a3' }),
  '\nsecond line',
  richTextIcon({ icon: 'USER', altText: 'Person', link: { dynamic: 'open' } }),
  richTextItem({ text: 'muted', color: 'SECONDARY', link: { uri: 'https://example.com', openLinkIn: 'NEW_TAB' }, linkStyle: 'STANDALONE' }),
  richTextNumberedList({
    items: ['One', null, richTextListItem({ text: richTextItem({ text: 'Two', style: ['UNDERLINE', 'STRIKETHROUGH'] }), nestedList: richTextNumberedList({ items: [richTextListItem({ text: 'a', nestedList: richTextBulletedList({ items: 'deep' }) })] }) })],
  }),
  richTextImage({ image: documentImage({ document: iconIndicator('face_happy'), altText: 'Happy' }) }),
  richTextImage({ image: webImage({ source: '/avatar.svg', altText: 'Avatar', caption: 'Me' }) }),
];

describe('AppianRichTextDisplayFieldComponent', () => {
  it('mirrors every property, value list and default in properties.js', () => {
    const lists: Record<string, readonly string[]> = {
      labelPosition: RICH_TEXT_LABEL_POSITIONS, align: RICH_TEXT_ALIGNS, marginAbove: RICH_TEXT_MARGINS, marginBelow: RICH_TEXT_MARGINS,
    };
    expect(Object.keys(RICH_TEXT_DISPLAY_FIELD_DEFAULTS)).toEqual(Object.keys(spec.properties));
    for (const [key, d] of Object.entries(spec.properties)) {
      expect((RICH_TEXT_DISPLAY_FIELD_DEFAULTS as Record<string, unknown>)[key], key).toEqual(d.default);
      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(d.values);
    }
    expect(RICH_TEXT_ITEM_DEFAULTS).toEqual(defaults(spec.richTextItem));
    expect([spec.richTextItem['style'].values, spec.richTextItem['size'].values, spec.richTextItem['color'].values, spec.richTextItem['linkStyle'].values])
      .toEqual([[...RICH_TEXT_STYLES], [...RICH_TEXT_SIZES], [...RICH_TEXT_COLORS], [...RICH_TEXT_LINK_STYLES]]);
    expect(RICH_TEXT_LIST_DEFAULTS).toEqual(defaults(spec.richTextBulletedList));
    expect(RICH_TEXT_LIST_DEFAULTS).toEqual(defaults(spec.richTextNumberedList));
    expect(RICH_TEXT_LIST_ITEM_DEFAULTS).toEqual(defaults(spec.richTextListItem));
    expect(RICH_TEXT_IMAGE_DEFAULTS).toEqual(defaults(spec.richTextImage));
    expect(RICH_TEXT_FONT_WEIGHTS).toEqual(spec.fontWeights);
    expect([[...RICH_TEXT_NUMBERED_MARKERS], [...RICH_TEXT_BULLETED_MARKERS], [...RICH_TEXT_OPEN_LINK_IN], RICH_TEXT_HELP_TOOLTIP_MAX_LENGTH])
      .toEqual([spec.numberedListMarkers, spec.bulletedListMarkers, spec.openLinkIn, spec.helpTooltipMaxLength]);
  });

  it('builds the same render model as the vanilla renderer', () => {
    const json = (value: unknown) => JSON.parse(JSON.stringify(value));
    expect(json(buildRichTextBlocks(SAMPLE))).toEqual(json(globals.AppianRichText.buildBlocks(SAMPLE)));
  });

  it('renders defaults: STANDARD/NONE margins, ABOVE label, no role without label', () => {
    const { host } = create({ value: 'Plain' });
    expect(host.classList).toContain('rt-field');
    expect(host.getAttribute('data-label-position')).toBe('ABOVE');
    expect(host.style.getPropertyValue('--rt-margin-above')).toBe('var(--rt-space-none)');
    expect(host.style.getPropertyValue('--rt-margin-below')).toBe('var(--rt-space-standard)');
    expect(host.getAttribute('role')).toBeNull();
    expect(host.querySelector('.rt-paragraph')!.textContent).toBe('Plain');
  });

  it('renders paragraphs, merged item wrappers, styles, links, icons and images', () => {
    const { host } = create({ label: 'Lead', value: SAMPLE });
    const paragraphs = [...host.querySelectorAll(':scope .rt-value > .rt-paragraph')];
    expect(paragraphs.map((p) => p.textContent)).toEqual(['Lead Jane Doe', 'second linemuted', '']);
    expect(paragraphs[2].querySelectorAll('.rt-image')).toHaveLength(2);
    const item = paragraphs[0].querySelector('.rt-item')!;
    expect([item.getAttribute('data-size'), item.getAttribute('data-color'), item.getAttribute('data-weight')]).toEqual(['LARGE', 'HEX', 'STRONG']);
    expect((item as HTMLElement).style.getPropertyValue('--rt-item-color')).toBe('#8056a3');
    expect(item.querySelector('[data-emphasis]')!.textContent).toBe('Doe');
    const anchor = host.querySelector('a.rt-link')!;
    expect([anchor.getAttribute('href'), anchor.getAttribute('target'), anchor.getAttribute('rel'), anchor.getAttribute('data-link-style')])
      .toEqual(['https://example.com', '_blank', 'noopener noreferrer', 'STANDALONE']);
    expect(anchor.querySelector('.rt-item')!.getAttribute('data-weight')).toBe('LIGHT');
    expect(host.querySelector('appian-rich-text-icon svg[data-icon="user"]')).not.toBeNull();
    expect(host.querySelector('appian-indicator-icon.rt-image')!.getAttribute('aria-label')).toBe('Happy');
    const img = host.querySelector<HTMLImageElement>('img.rt-image')!;
    expect([img.getAttribute('src'), img.alt, img.title]).toEqual(['/avatar.svg', 'Avatar', 'Me']);
  });

  it('renders nested lists with Appian numbering and empty items', () => {
    const { host } = create({ value: SAMPLE, align: 'CENTER' });
    const outer = host.querySelector('.rt-value > ol.rt-list')!;
    expect(outer.getAttribute('data-marker')).toBe('decimal');
    expect(outer.children).toHaveLength(3);
    expect(outer.children[1].textContent).toBe('');
    expect(outer.querySelector('ol')!.getAttribute('data-marker')).toBe('lower-alpha');
    expect(outer.querySelector('ol ul')!.getAttribute('data-marker')).toBe('square');
    expect(outer.querySelector('[data-decoration]')!.getAttribute('data-decoration')).toBe('UNDERLINE STRIKETHROUGH');
    expect(host.getAttribute('data-align')).toBe('CENTER');
  });

  it('emits dynamic links from items and icons', () => {
    const calls: string[] = [];
    const { fixture, host } = create({ value: [richTextItem({ text: 'Edit', link: { dynamic: 'edit' } }), richTextIcon({ icon: 'pencil', link: () => calls.push('fn') })] });
    const events: RichTextLinkClick[] = [];
    fixture.componentInstance.linkClick.subscribe((e) => events.push(e));
    host.querySelector<HTMLButtonElement>('button.rt-link')!.click();
    host.querySelector<HTMLButtonElement>('appian-rich-text-icon button')!.click();
    expect(events.map((e) => e.key)).toEqual(['edit', null]);
    expect(calls).toEqual(['fn']);
  });

  it('labels, help tooltip, instructions and accessibility text are accessible', () => {
    const { fixture, host } = create({ label: 'Email', helpTooltip: 'x'.repeat(600), instructions: 'Work email', accessibilityText: 'Contact' });
    const tip = host.querySelector('.rt-help-tip')!;
    expect(tip.textContent).toHaveLength(500);
    expect(host.querySelector('.rt-help-button')!.getAttribute('aria-describedby')).toBe(tip.id);
    expect(host.getAttribute('role')).toBe('group');
    expect(host.getAttribute('aria-labelledby')).toBe(host.querySelector('.rt-label-text')!.id);
    expect(host.getAttribute('aria-describedby')).toBe(`${host.querySelector('.rt-instructions')!.id} ${host.querySelector('.af-sr-only:not(.rt-label)')!.id}`);
    fixture.componentRef.setInput('labelPosition', 'COLLAPSED');
    fixture.detectChanges();
    expect(host.querySelector('.rt-label')!.classList).toContain('af-sr-only');
    expect(host.querySelector('.rt-help')).toBeNull();
    expect(host.getAttribute('aria-labelledby')).toBe(host.querySelector('.rt-label-text')!.id);
  });

  it('does not evaluate the value while hidden and rejects invalid values', () => {
    const { fixture, host } = create({ showWhen: false, value: [richTextItem({ text: 'x', size: 'HUGE' as never })] });
    expect(host.hasAttribute('hidden')).toBe(true);
    expect(host.childElementCount).toBe(0);
    expect(() => { fixture.componentRef.setInput('showWhen', true); fixture.detectChanges(); }).toThrow(TypeError);
    const invalid: unknown[] = [
      { type: 'richTextItem', text: richTextBulletedList({ items: 'x' }) },
      richTextListItem({ text: 'x' }),
      richTextItem({ text: 'x', link: 'javascript:alert(1)' }),
      richTextImage({ image: webImage({ source: 'javascript:alert(1)' }) }),
      { type: 'richTextBulletedList', items: [richTextIcon({ icon: 'user' })] },
      { type: 'richTextItem', bogus: 1 },
      { html: '<b>x</b>' },
    ];
    for (const value of invalid) expect(() => buildRichTextBlocks(value), JSON.stringify(value)).toThrow(TypeError);
    expect(() => create({ labelPosition: 'LEFT' })).toThrow(TypeError);
    expect(() => create({ value: richTextImage({ image: { type: 'userImage', user: 'jdoe' } }) })).toThrow(TypeError);
    const resolved = create({ value: richTextImage({ image: { type: 'userImage', user: 'jdoe' } }), imageResolver: () => 'https://example.com/u.png' }).host;
    expect(resolved.querySelector('img')!.getAttribute('src')).toBe('https://example.com/u.png');
  });

  it('escapes text', () => {
    const { host } = create({ label: '<img src=x>', value: ['<script>x</script>', richTextItem({ text: '<b>bold</b>' })] });
    expect(host.querySelectorAll('img, script, b')).toHaveLength(0);
    expect(host.querySelector('.rt-value')!.textContent).toBe('<script>x</script><b>bold</b>');
  });
});
