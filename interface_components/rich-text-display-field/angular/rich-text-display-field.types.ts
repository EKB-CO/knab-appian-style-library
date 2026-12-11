// Typed mirror of ../properties.js (Appian 26.10 a!richTextDisplayField) plus the shared render
// model. Keep both in sync; rich-text-display-field.component.spec.ts fails when they drift.
import { RICH_TEXT_ICON_DEFAULTS, type RichTextIconColor, type RichTextIconLinkStyle, type RichTextIconSize } from '../../../icons/angular/icons.types';

export const RICH_TEXT_LABEL_POSITIONS = ['ABOVE', 'ADJACENT', 'COLLAPSED', 'JUSTIFIED'] as const;
export const RICH_TEXT_ALIGNS = ['LEFT', 'CENTER', 'RIGHT'] as const;
export const RICH_TEXT_MARGINS = ['NONE', 'EVEN_LESS', 'LESS', 'STANDARD', 'MORE', 'EVEN_MORE'] as const;
export const RICH_TEXT_STYLES = ['LIGHT', 'PLAIN', 'SEMI_BOLD', 'STRONG', 'EMPHASIS', 'UNDERLINE', 'STRIKETHROUGH'] as const;
export const RICH_TEXT_SIZES = ['SMALL', 'STANDARD', 'MEDIUM', 'MEDIUM_PLUS', 'LARGE', 'LARGE_PLUS', 'EXTRA_LARGE'] as const;
export const RICH_TEXT_COLORS = ['STANDARD', 'ACCENT', 'POSITIVE', 'NEGATIVE', 'WARN', 'SECONDARY'] as const;
export const RICH_TEXT_LINK_STYLES = ['INLINE', 'STANDALONE'] as const;
export const RICH_TEXT_OPEN_LINK_IN = ['SAME_TAB', 'NEW_TAB'] as const;
export const RICH_TEXT_FONT_WEIGHTS = { LIGHT: 300, PLAIN: 400, SEMI_BOLD: 600, STRONG: 700 } as const;
export const RICH_TEXT_NUMBERED_MARKERS = ['decimal', 'lower-alpha', 'lower-roman'] as const;
export const RICH_TEXT_BULLETED_MARKERS = ['disc', 'circle', 'square'] as const;
export const RICH_TEXT_HELP_TOOLTIP_MAX_LENGTH = 500;

export type RichTextLabelPosition = (typeof RICH_TEXT_LABEL_POSITIONS)[number];
export type RichTextAlign = (typeof RICH_TEXT_ALIGNS)[number];
export type RichTextMargin = (typeof RICH_TEXT_MARGINS)[number];
export type RichTextStyle = (typeof RICH_TEXT_STYLES)[number];
export type RichTextSize = (typeof RICH_TEXT_SIZES)[number];
export type RichTextColor = (typeof RICH_TEXT_COLORS)[number] | `#${string}`;
export type RichTextLinkStyle = (typeof RICH_TEXT_LINK_STYLES)[number];
export type RichTextWeight = keyof typeof RICH_TEXT_FONT_WEIGHTS;

/**
 * a!safeLink: URL string or { uri, openLinkIn }. a!dynamicLink: { dynamic: key } (emitted by
 * (linkClick)) or a function. Only http(s), mailto, tel and relative URLs are allowed.
 */
export type RichTextLink =
  | string
  | { readonly uri: string; readonly openLinkIn?: (typeof RICH_TEXT_OPEN_LINK_IN)[number] }
  | { readonly dynamic: string }
  | ((event: MouseEvent) => void);

export interface RichTextItem {
  readonly type: 'richTextItem';
  readonly text?: RichTextInline;
  readonly style?: RichTextStyle | readonly RichTextStyle[] | null;
  readonly size?: RichTextSize | null;
  readonly color?: RichTextColor | null;
  readonly link?: RichTextLink | null;
  readonly linkStyle?: RichTextLinkStyle | null;
  readonly showWhen?: boolean | null;
}

export interface RichTextIcon {
  readonly type: 'richTextIcon';
  readonly icon?: string | null;
  readonly altText?: string | null;
  readonly caption?: string | null;
  readonly size?: RichTextIconSize | null;
  readonly color?: RichTextIconColor | null;
  readonly link?: RichTextLink | null;
  readonly linkStyle?: RichTextIconLinkStyle | null;
  readonly showWhen?: boolean | null;
}

interface ImageBase { readonly altText?: string | null; readonly caption?: string | null; readonly showWhen?: boolean | null }
export interface WebImage extends ImageBase { readonly type: 'webImage'; readonly source: string }
export interface IconIndicator { readonly type: 'iconIndicator'; readonly icon: string }
/** `document` is an a!iconIndicator or an id resolved by the component's imageResolver. */
export interface DocumentImage extends ImageBase { readonly type: 'documentImage'; readonly document: IconIndicator | string | number }
export interface UserImage extends ImageBase { readonly type: 'userImage'; readonly user: string }
export type RichTextImageSource = WebImage | DocumentImage | UserImage;

export interface RichTextImage {
  readonly type: 'richTextImage';
  readonly image: RichTextImageSource;
  readonly showWhen?: boolean | null;
}

export type RichTextInline = string | number | null | undefined | RichTextItem | RichTextIcon | RichTextImage | readonly RichTextInline[];
export type RichTextListText = string | number | null | undefined | RichTextItem | readonly RichTextListText[];

export interface RichTextListItem {
  readonly type: 'richTextListItem';
  readonly text?: RichTextListText;
  readonly nestedList?: RichTextList | null;
  readonly showWhen?: boolean | null;
}

export type RichTextListEntry = RichTextListText | RichTextListItem | readonly RichTextListEntry[];

export interface RichTextList {
  readonly type: 'richTextBulletedList' | 'richTextNumberedList';
  readonly items?: RichTextListEntry;
  readonly showWhen?: boolean | null;
}

export type RichTextValue = RichTextInline | RichTextList | readonly RichTextValue[];

/** Defaults of every a!richTextDisplayField parameter (inputs of the component). */
export const RICH_TEXT_DISPLAY_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as RichTextLabelPosition,
  instructions: '',
  align: null as RichTextAlign | null,
  value: null as RichTextValue,
  helpTooltip: '',
  accessibilityText: '',
  showWhen: true,
  preventWrapping: false,
  tooltip: '',
  marginAbove: 'NONE' as RichTextMargin,
  marginBelow: 'STANDARD' as RichTextMargin,
};

export const RICH_TEXT_ITEM_DEFAULTS = {
  text: null, style: null, size: 'STANDARD', color: 'STANDARD', link: null, linkStyle: 'INLINE', showWhen: true,
} as const;
export const RICH_TEXT_LIST_DEFAULTS = { items: null, showWhen: true } as const;
export const RICH_TEXT_LIST_ITEM_DEFAULTS = { text: null, nestedList: null, showWhen: true } as const;
export const RICH_TEXT_IMAGE_DEFAULTS = { image: null, showWhen: true } as const;

// SAIL-style builders. They only add `type`; values are validated when rendered.
export const richTextItem = (params: Omit<RichTextItem, 'type'> = {}): RichTextItem => ({ type: 'richTextItem', ...params });
export const richTextIcon = (params: Omit<RichTextIcon, 'type'> = {}): RichTextIcon => ({ type: 'richTextIcon', ...params });
export const richTextImage = (params: Omit<RichTextImage, 'type'>): RichTextImage => ({ type: 'richTextImage', ...params });
export const richTextBulletedList = (params: Omit<RichTextList, 'type'> = {}): RichTextList => ({ type: 'richTextBulletedList', ...params });
export const richTextNumberedList = (params: Omit<RichTextList, 'type'> = {}): RichTextList => ({ type: 'richTextNumberedList', ...params });
export const richTextListItem = (params: Omit<RichTextListItem, 'type'> = {}): RichTextListItem => ({ type: 'richTextListItem', ...params });
export const webImage = (params: Omit<WebImage, 'type'>): WebImage => ({ type: 'webImage', ...params });
export const documentImage = (params: Omit<DocumentImage, 'type'>): DocumentImage => ({ type: 'documentImage', ...params });
export const userImage = (params: Omit<UserImage, 'type'>): UserImage => ({ type: 'userImage', ...params });
export const iconIndicator = (icon: string): IconIndicator => ({ type: 'iconIndicator', icon });

// ---------- Render model (same shape as AppianRichText.buildBlocks in ../rich-text-display-field.js) ----------

export type RtLinkModel =
  | { readonly kind: 'href'; readonly href: string; readonly newTab: boolean }
  | { readonly kind: 'dynamic'; readonly key: string | null; readonly onClick: ((event: MouseEvent) => void) | null };

export interface RtItemModel {
  readonly size: RichTextSize | null;
  readonly color: (typeof RICH_TEXT_COLORS)[number] | 'HEX' | null;
  readonly hexColor: string | null;
  readonly weight: RichTextWeight | null;
  readonly italic: boolean;
  readonly decoration: string | null;
  readonly link: RtLinkModel | null;
  readonly linkStyle: RichTextLinkStyle;
}

export interface RtIconModel {
  readonly icon: string;
  readonly altText: string;
  readonly caption: string;
  readonly size: RichTextIconSize;
  readonly color: RichTextIconColor;
  readonly link: RtLinkModel | null;
  readonly linkStyle: RichTextIconLinkStyle;
}

export type RtImageModel =
  | { readonly kind: 'web'; readonly src: string; readonly altText: string; readonly caption: string }
  | { readonly kind: 'indicator'; readonly icon: string; readonly altText: string; readonly caption: string }
  | { readonly kind: 'document'; readonly document: string | number; readonly altText: string; readonly caption: string }
  | { readonly kind: 'user'; readonly user: string; readonly altText: string; readonly caption: string };

export type RtInlineNode =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'item'; readonly item: RtItemModel; readonly children: RtInlineNode[] }
  | { readonly kind: 'icon'; readonly icon: RtIconModel }
  | { readonly kind: 'image'; readonly image: RtImageModel };

export interface RtParagraph { readonly kind: 'paragraph'; readonly children: RtInlineNode[] }
export interface RtListEntry { readonly paragraphs: RtParagraph[]; readonly nested: RtList | null }
export interface RtList {
  readonly kind: 'list';
  readonly ordered: boolean;
  readonly depth: number;
  readonly marker: string;
  readonly entries: RtListEntry[];
}
export type RtBlock = RtParagraph | RtList;

type Context = 'value' | 'item' | 'list';
type Token =
  | { kind: 'break' }
  | { kind: 'list'; list: RtList }
  | { kind: 'text'; text: string; chain: RtItemModel[] }
  | { kind: 'icon'; icon: RtIconModel; chain: RtItemModel[] }
  | { kind: 'image'; image: RtImageModel; chain: RtItemModel[] };
type Node = Record<string, unknown>;

const LIST_TYPES = ['richTextBulletedList', 'richTextNumberedList'];
const NODE_TYPES = ['richTextItem', 'richTextIcon', 'richTextImage', 'richTextListItem', ...LIST_TYPES];
const IMAGE_KEYS: Readonly<Record<string, readonly string[]>> = {
  webImage: ['source', 'altText', 'caption', 'showWhen'],
  documentImage: ['document', 'altText', 'caption', 'showWhen'],
  userImage: ['user', 'altText', 'caption', 'showWhen'],
};
const ICON_DEFAULTS: Readonly<Record<string, unknown>> = { ...RICH_TEXT_ICON_DEFAULTS, link: null };
const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];
export const RICH_TEXT_IMAGE_PROTOCOLS = ['http:', 'https:', 'blob:'];

const fail = (message: string): never => { throw new TypeError(message); };
const fn = (type: string) => `a!${type}`;
const show = (value: unknown): string => {
  if (typeof value === 'function') return 'function';
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};

export const isRichTextHexColor = (value: unknown): value is `#${string}` =>
  typeof value === 'string' && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);

/** Returns the trimmed URL when its protocol is allowed (relative URLs count as https); throws otherwise. */
export function checkedRichTextUrl(value: unknown, protocols: readonly string[], name: string): string {
  if (typeof value !== 'string' || !value.trim()) return fail(`Invalid ${name}: ${show(value)}`);
  const href = value.trim();
  let protocol = '';
  try { protocol = new URL(href, 'https://relative.invalid/').protocol; } catch { /* rejected below */ }
  if (!protocols.includes(protocol)) fail(`Invalid ${name}: ${value}`);
  return href;
}

function oneOf<T>(name: string, value: unknown, values: readonly T[]): T {
  if (!values.includes(value as T)) fail(`Invalid ${name}: ${show(value)}`);
  return value as T;
}

function text(name: string, value: unknown): string {
  return typeof value === 'string' ? value : fail(`${name} must be Text`);
}

function params(node: Node, defaults: Readonly<Record<string, unknown>>, name: string): Record<string, unknown> {
  for (const key of Object.keys(node)) if (key !== 'type' && !(key in defaults)) fail(`Unknown ${name} property: ${key}`);
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(defaults)) result[key] = node[key] ?? value;
  if (typeof result['showWhen'] !== 'boolean') fail(`${name} showWhen must be Boolean`);
  return result;
}

function linkModel(value: unknown): RtLinkModel | null {
  if (value == null || value === '') return null;
  if (typeof value === 'function') return { kind: 'dynamic', key: null, onClick: value as (event: MouseEvent) => void };
  if (typeof value === 'string') return { kind: 'href', href: checkedRichTextUrl(value, LINK_PROTOCOLS, 'link'), newTab: false };
  if (typeof value === 'object' && !Array.isArray(value)) {
    const link = value as Node;
    const keys = Object.keys(link);
    if ('dynamic' in link) {
      if (keys.length !== 1 || typeof link['dynamic'] !== 'string' || !link['dynamic']) fail(`Invalid dynamic link: ${show(value)}`);
      return { kind: 'dynamic', key: link['dynamic'] as string, onClick: null };
    }
    if ('uri' in link && keys.every((key) => key === 'uri' || key === 'openLinkIn')) {
      if (link['openLinkIn'] != null) oneOf('openLinkIn', link['openLinkIn'], RICH_TEXT_OPEN_LINK_IN);
      return { kind: 'href', href: checkedRichTextUrl(link['uri'], LINK_PROTOCOLS, 'link'), newTab: link['openLinkIn'] === 'NEW_TAB' };
    }
  }
  return fail(`Invalid link: ${show(value)}`);
}

function itemModel(node: Node): { showWhen: boolean; text: unknown; model: RtItemModel } {
  const p = params(node, RICH_TEXT_ITEM_DEFAULTS, fn('richTextItem'));
  const styles: unknown[] = p['style'] == null ? [] : Array.isArray(p['style']) ? p['style'] : [p['style']];
  for (const style of styles) oneOf('style', style, RICH_TEXT_STYLES);
  oneOf('size', p['size'], RICH_TEXT_SIZES);
  const hex = isRichTextHexColor(p['color']);
  if (!hex) oneOf('color', p['color'], RICH_TEXT_COLORS);
  oneOf('linkStyle', p['linkStyle'], RICH_TEXT_LINK_STYLES);
  const weights = (Object.keys(RICH_TEXT_FONT_WEIGHTS) as RichTextWeight[]).filter((key) => styles.includes(key))
    .sort((a, b) => RICH_TEXT_FONT_WEIGHTS[b] - RICH_TEXT_FONT_WEIGHTS[a]);
  return {
    showWhen: p['showWhen'] as boolean,
    text: p['text'],
    model: {
      size: node['size'] == null ? null : (p['size'] as RichTextSize),
      color: node['color'] == null ? null : hex ? 'HEX' : (p['color'] as RtItemModel['color']),
      hexColor: hex ? (p['color'] as string) : null,
      weight: weights[0] ?? (p['color'] === 'SECONDARY' ? 'LIGHT' : null),
      italic: styles.includes('EMPHASIS'),
      decoration: ['UNDERLINE', 'STRIKETHROUGH'].filter((key) => styles.includes(key)).join(' ') || null,
      link: linkModel(p['link']),
      linkStyle: p['linkStyle'] as RichTextLinkStyle,
    },
  };
}

function iconModel(node: Node): RtIconModel | null {
  const p = params(node, ICON_DEFAULTS, fn('richTextIcon'));
  if (!p['showWhen'] || p['icon'] == null || p['icon'] === '') return null;
  return {
    icon: text('a!richTextIcon icon', p['icon']).toLowerCase(),
    altText: text('a!richTextIcon altText', p['altText']),
    caption: text('a!richTextIcon caption', p['caption']),
    size: p['size'] as RichTextIconSize,
    color: p['color'] as RichTextIconColor,
    link: linkModel(p['link']),
    linkStyle: p['linkStyle'] as RichTextIconLinkStyle,
  };
}

function imageModel(node: Node): RtImageModel | null {
  const p = params(node, RICH_TEXT_IMAGE_DEFAULTS, fn('richTextImage'));
  if (!p['showWhen']) return null;
  const image = p['image'] as Node | null;
  const keys = image && typeof image === 'object' ? IMAGE_KEYS[image['type'] as string] : undefined;
  if (!image || !keys) return fail(`a!richTextImage image must be a!webImage, a!documentImage or a!userImage: ${show(image)}`);
  const type = image['type'] as string;
  for (const key of Object.keys(image)) if (key !== 'type' && !keys.includes(key)) fail(`Unknown ${fn(type)} property: ${key}`);
  if (image['showWhen'] != null && typeof image['showWhen'] !== 'boolean') fail(`${fn(type)} showWhen must be Boolean`);
  if (image['showWhen'] === false) return null;
  const altText = text(`${fn(type)} altText`, image['altText'] ?? '');
  const caption = text(`${fn(type)} caption`, image['caption'] ?? '');
  if (type === 'webImage') return { kind: 'web', src: checkedRichTextUrl(image['source'], RICH_TEXT_IMAGE_PROTOCOLS, 'a!webImage source'), altText, caption };
  if (type === 'userImage') {
    if (image['user'] == null || image['user'] === '') fail('a!userImage requires user');
    return { kind: 'user', user: image['user'] as string, altText, caption };
  }
  const doc = image['document'];
  if (doc && typeof doc === 'object' && (doc as Node)['type'] === 'iconIndicator') {
    const indicator = doc as Node;
    if (Object.keys(indicator).some((key) => key !== 'type' && key !== 'icon') || typeof indicator['icon'] !== 'string') fail(`Invalid a!iconIndicator: ${show(doc)}`);
    return { kind: 'indicator', icon: (indicator['icon'] as string).toUpperCase(), altText, caption };
  }
  if (doc == null || doc === '') fail('a!documentImage requires document');
  return { kind: 'document', document: doc as string | number, altText, caption };
}

function kindOf(value: unknown): string {
  if (value == null) return 'null';
  if (typeof value === 'string' || typeof value === 'number') return 'text';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object' && NODE_TYPES.includes((value as Node)['type'] as string)) return (value as Node)['type'] as string;
  return fail(`Unsupported rich text value: ${show(value)}`);
}

function collect(value: unknown, context: Context, chain: RtItemModel[], out: Token[]): void {
  const kind = kindOf(value);
  if (kind === 'null') return;
  if (kind === 'array') { for (const entry of value as unknown[]) collect(entry, context, chain, out); return; }
  if (kind === 'text') {
    String(value).split(/\r?\n/).forEach((part, index) => {
      if (index) out.push({ kind: 'break' });
      if (part) out.push({ kind: 'text', text: part, chain });
    });
    return;
  }
  if (kind === 'richTextItem') {
    const item = itemModel(value as Node);
    if (item.showWhen) collect(item.text, 'item', [...chain, item.model], out);
    return;
  }
  if (kind === 'richTextIcon' || kind === 'richTextImage') {
    if (context === 'list') fail(`${fn(kind)} must be wrapped in a!richTextItem inside list items`);
    if (kind === 'richTextIcon') {
      const icon = iconModel(value as Node);
      if (icon) out.push({ kind: 'icon', icon, chain });
    } else {
      const image = imageModel(value as Node);
      if (image) out.push({ kind: 'image', image, chain });
    }
    return;
  }
  if (LIST_TYPES.includes(kind)) {
    if (context !== 'value') fail(`${fn(kind)} cannot be nested in ${context === 'item' ? 'a!richTextItem' : 'list item text; use nestedList'}`);
    const list = listModel(value as Node, 0);
    if (list) out.push({ kind: 'list', list });
    return;
  }
  fail('a!richTextListItem is only valid in the items of a!richTextBulletedList or a!richTextNumberedList');
}

function toBlocks(tokens: Token[]): RtBlock[] {
  const blocks: RtBlock[] = [];
  let open: RtParagraph | null = null;
  let stack: Extract<RtInlineNode, { kind: 'item' }>[] = [];
  for (const token of tokens) {
    if (token.kind === 'list') { blocks.push(token.list); open = null; continue; }
    if (token.kind === 'break') {
      if (open) open = null;
      else if (!blocks.length || blocks[blocks.length - 1].kind !== 'list') blocks.push({ kind: 'paragraph', children: [] });
      continue;
    }
    if (!open) { open = { kind: 'paragraph', children: [] }; blocks.push(open); stack = []; }
    let depth = 0;
    while (depth < stack.length && depth < token.chain.length && stack[depth].item === token.chain[depth]) depth++;
    stack.length = depth;
    let children = depth ? stack[depth - 1].children : open.children;
    for (const item of token.chain.slice(depth)) {
      const node = { kind: 'item' as const, item, children: [] as RtInlineNode[] };
      children.push(node);
      stack.push(node);
      children = node.children;
    }
    if (token.kind === 'text') children.push({ kind: 'text', text: token.text });
    else if (token.kind === 'icon') children.push({ kind: 'icon', icon: token.icon });
    else children.push({ kind: 'image', image: token.image });
  }
  return blocks;
}

function paragraphs(value: unknown, context: Context): RtBlock[] {
  const tokens: Token[] = [];
  collect(value, context, [], tokens);
  return toBlocks(tokens);
}

function listModel(node: Node, depth: number): RtList | null {
  const ordered = node['type'] === 'richTextNumberedList';
  const p = params(node, RICH_TEXT_LIST_DEFAULTS, fn(node['type'] as string));
  if (!p['showWhen']) return null;
  const entries: RtListEntry[] = [];
  for (const entry of p['items'] == null ? [] : [p['items']].flat(Infinity)) {
    if (entry == null) { entries.push({ paragraphs: [], nested: null }); continue; }
    if (typeof entry === 'object' && (entry as Node)['type'] === 'richTextListItem') {
      const li = params(entry as Node, RICH_TEXT_LIST_ITEM_DEFAULTS, fn('richTextListItem'));
      if (!li['showWhen']) continue;
      let nested: RtList | null = null;
      const nestedList = li['nestedList'] as Node | null;
      if (nestedList != null) {
        if (!LIST_TYPES.includes(nestedList['type'] as string)) fail(`nestedList must be a!richTextBulletedList or a!richTextNumberedList: ${show(nestedList)}`);
        nested = listModel(nestedList, depth + 1);
      }
      entries.push({ paragraphs: paragraphs(li['text'], 'list') as RtParagraph[], nested });
      continue;
    }
    entries.push({ paragraphs: paragraphs(entry, 'list') as RtParagraph[], nested: null });
  }
  if (!entries.length) return null;
  const markers = ordered ? RICH_TEXT_NUMBERED_MARKERS : RICH_TEXT_BULLETED_MARKERS;
  return { kind: 'list', ordered, depth, marker: markers[depth % markers.length], entries };
}

/** Validates a rich text value (throws TypeError like SAIL would) and returns its paragraphs and lists. */
export function buildRichTextBlocks(value: RichTextValue | unknown): RtBlock[] {
  return paragraphs(value, 'value');
}
