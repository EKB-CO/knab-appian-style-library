// Typed mirror of ../appian-links.js: Appian link objects for link fields, card links and grid cells.
import { InjectionToken } from '@angular/core';

export const APPIAN_LINK_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'] as const;
export const APPIAN_OPEN_LINK_IN = ['SAME_TAB', 'NEW_TAB'] as const;
export const APPIAN_RESOLVED_LINK_TYPES = [
  'recordLink', 'userRecordLink', 'documentDownloadLink', 'startProcessLink', 'processTaskLink', 'reportLink', 'newsEntryLink',
] as const;

export type AppianOpenLinkIn = (typeof APPIAN_OPEN_LINK_IN)[number];
export type AppianResolvedLinkType = (typeof APPIAN_RESOLVED_LINK_TYPES)[number];

export interface AppianSafeLink { type: 'safeLink'; label?: string; uri: string; openLinkIn?: AppianOpenLinkIn; showWhen?: boolean }
export interface AppianDynamicLink { type: 'dynamicLink'; label?: string; value?: unknown; showWhen?: boolean }
/** recordLink and similar: the remaining Appian parameters are passed to the resolver unchanged. */
export interface AppianResolvedLink {
  type: AppianResolvedLinkType;
  label?: string;
  openLinkIn?: AppianOpenLinkIn;
  showWhen?: boolean;
  [parameter: string]: unknown;
}
export type AppianLink = AppianSafeLink | AppianDynamicLink | AppianResolvedLink;

export interface AppianLinkModel {
  type: AppianLink['type'];
  label: string;
  showWhen: boolean;
  href?: string;
  newTab?: boolean;
  value?: unknown;
}

/** Emitted when a dynamicLink is activated (the vanilla 'appian:link' event). */
export interface AppianLinkClick { type: 'dynamicLink'; value: unknown; label: string; event: Event }

/** Returns the URL for recordLink and the other resolved link types. */
export const APPIAN_LINK_RESOLVER = new InjectionToken<(link: AppianResolvedLink) => string>('APPIAN_LINK_RESOLVER');
/** Replaces the default browser navigation of linked cards (e.g. with Router.navigateByUrl). */
export const APPIAN_NAVIGATOR = new InjectionToken<(href: string, newTab: boolean) => void>('APPIAN_NAVIGATOR');

const SIMPLE_KEYS: Record<string, readonly string[]> = {
  safeLink: ['type', 'label', 'uri', 'openLinkIn', 'showWhen'],
  dynamicLink: ['type', 'label', 'value', 'showWhen'],
};

export function checkedAppianUrl(value: unknown, name: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${name} must be a non-empty URL`);
  let url: URL;
  try { url = new URL(value, 'https://relative.invalid/'); } catch { throw new TypeError(`${name} is not a valid URL`); }
  if (!(APPIAN_LINK_PROTOCOLS as readonly string[]).includes(url.protocol)) throw new TypeError(`${name} protocol is not allowed: ${url.protocol}`);
  return value;
}

export function isAppianLink(value: unknown): value is AppianLink {
  return !!value && typeof value === 'object' && !Array.isArray(value) && typeof (value as { type?: unknown }).type === 'string';
}

export function normalizeAppianLink(link: AppianLink, resolver?: ((link: AppianResolvedLink) => string) | null): AppianLinkModel {
  if (!isAppianLink(link)) throw new TypeError('A link must be an object with a type');
  const { type } = link;
  const label = link.label == null ? '' : link.label;
  if (typeof label !== 'string' && typeof label !== 'number') throw new TypeError(`${type} label must be text`);
  const showWhen = link.showWhen === undefined ? true : link.showWhen;
  if (typeof showWhen !== 'boolean') throw new TypeError(`${type} showWhen must be a Boolean`);
  const allowed = SIMPLE_KEYS[type];
  if (allowed) for (const key of Object.keys(link)) if (!allowed.includes(key)) throw new TypeError(`Unknown ${type} property: ${key}`);
  const openLinkIn = ('openLinkIn' in link && link.openLinkIn !== undefined ? link.openLinkIn : 'SAME_TAB') as string;
  if (!(APPIAN_OPEN_LINK_IN as readonly string[]).includes(openLinkIn)) throw new TypeError(`Invalid openLinkIn: ${openLinkIn}`);
  const base = { type, label: String(label), showWhen };
  if (link.type === 'safeLink') return { ...base, href: checkedAppianUrl(link.uri, 'safeLink uri'), newTab: openLinkIn === 'NEW_TAB' };
  if (link.type === 'dynamicLink') return { ...base, value: link.value === undefined ? null : link.value };
  if ((APPIAN_RESOLVED_LINK_TYPES as readonly string[]).includes(type)) {
    if (typeof resolver !== 'function') throw new TypeError(`${type} needs an APPIAN_LINK_RESOLVER provider`);
    return { ...base, href: checkedAppianUrl(resolver(link as AppianResolvedLink), `${type} URL`), newTab: openLinkIn === 'NEW_TAB' };
  }
  throw new TypeError(`Unsupported link type: ${type}`);
}
