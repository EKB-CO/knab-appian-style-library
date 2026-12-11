// Typed mirror of ../properties.js (Appian 26.10 a!imageField). Keep both in sync;
// image-field.component.spec.ts fails when they drift.

export const IMAGE_FIELD_LABEL_POSITIONS = ["ABOVE","ADJACENT","COLLAPSED","JUSTIFIED"] as const;
export const IMAGE_FIELD_SIZES = ["ICON","ICON_PLUS","TINY","EXTRA_SMALL","SMALL","SMALL_PLUS","MEDIUM","MEDIUM_PLUS","LARGE","LARGE_PLUS","EXTRA_LARGE","FIT","GALLERY"] as const;
export const IMAGE_FIELD_STYLES = ["STANDARD","AVATAR"] as const;
export const IMAGE_FIELD_ALIGNS = ["START","CENTER","END"] as const;
export const IMAGE_FIELD_MARGIN_ABOVES = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;
export const IMAGE_FIELD_MARGIN_BELOWS = ["NONE","EVEN_LESS","LESS","STANDARD","MORE","EVEN_MORE"] as const;

export type ImageFieldLabelPosition = (typeof IMAGE_FIELD_LABEL_POSITIONS)[number];
export type ImageFieldSize = (typeof IMAGE_FIELD_SIZES)[number];
export type ImageFieldStyle = (typeof IMAGE_FIELD_STYLES)[number];
export type ImageFieldAlign = (typeof IMAGE_FIELD_ALIGNS)[number];
export type ImageFieldMarginAbove = (typeof IMAGE_FIELD_MARGIN_ABOVES)[number];
export type ImageFieldMarginBelow = (typeof IMAGE_FIELD_MARGIN_BELOWS)[number];

/** a!webImage() SAIL object. */
export interface ImageFieldWebImage {
  readonly type: 'webImage';
  readonly source: string;
  readonly altText?: string;
  readonly caption?: string;
  readonly showWhen?: boolean;
}

/** a!documentImage() SAIL object. Document value is a document ID or reference. */
export interface ImageFieldDocumentImage {
  readonly type: 'documentImage';
  readonly document: unknown;
  readonly altText?: string;
  readonly caption?: string;
  readonly showWhen?: boolean;
}

/** a!userImage() SAIL object. User value is a username or user reference. */
export interface ImageFieldUserImage {
  readonly type: 'userImage';
  readonly user: unknown;
  readonly altText?: string;
  readonly caption?: string;
  readonly showWhen?: boolean;
}

export type ImageFieldImage = ImageFieldWebImage | ImageFieldDocumentImage | ImageFieldUserImage;

/**
 * Resolver for a!documentImage and a!userImage — called with the image object and must return
 * a URL string. Web images (a!webImage) use their `source` property directly.
 */
export type ImageFieldImageResolver = (image: ImageFieldDocumentImage | ImageFieldUserImage) => string;

/** Internal rendered image model. */
export interface ImageModel {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
}

/**
 * Process the `images` input (Any Type: single or array) into an array of ImageModel objects
 * that can be rendered. Web images use `source` directly; document/user images call the resolver.
 */
export function toImageModels(
  images: unknown,
  imageResolver?: ImageFieldImageResolver | null,
): ImageModel[] {
  if (images == null) return [];
  const list: unknown[] = Array.isArray(images) ? images : [images];
  const result: ImageModel[] = [];
  for (const img of list) {
    if (!img || typeof img !== 'object') continue;
    const record = img as Record<string, unknown>;
    if (record['showWhen'] === false) continue;
    const alt = typeof record['altText'] === 'string' ? record['altText'] : '';
    const caption = typeof record['caption'] === 'string' ? record['caption'] : '';
    if (record['type'] === 'webImage') {
      const src = typeof record['source'] === 'string' ? record['source'] : '';
      result.push({ src, alt, caption });
    } else if ((record['type'] === 'documentImage' || record['type'] === 'userImage') && typeof imageResolver === 'function') {
      const src = imageResolver(img as ImageFieldDocumentImage | ImageFieldUserImage);
      result.push({ src: typeof src === 'string' ? src : '', alt, caption });
    }
  }
  return result;
}

export const IMAGE_FIELD_DEFAULTS = {
  label: '',
  labelPosition: 'ABOVE' as ImageFieldLabelPosition,
  instructions: '',
  helpTooltip: '',
  images: null as unknown,
  showWhen: true,
  size: 'MEDIUM' as ImageFieldSize,
  isThumbnail: false,
  style: 'STANDARD' as ImageFieldStyle,
  align: 'START' as ImageFieldAlign,
  accessibilityText: '',
  marginAbove: 'NONE' as ImageFieldMarginAbove,
  marginBelow: 'STANDARD' as ImageFieldMarginBelow,
};
