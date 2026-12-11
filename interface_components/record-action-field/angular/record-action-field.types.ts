// Typed mirror of ../properties.js (Appian 26.10 a!recordActionField / a!recordActionItem). Keep both
// in sync; record-action-field.component.spec.ts fails when they drift.

export const RECORD_ACTION_STYLES = ['TOOLBAR', 'SIDEBAR'] as const;
export const RECORD_ACTION_DISPLAYS = ['LABEL_AND_ICON', 'LABEL', 'ICON'] as const;
export const RECORD_ACTION_ALIGNS = ['START', 'CENTER', 'END'] as const;

export type RecordActionStyle = (typeof RECORD_ACTION_STYLES)[number];
export type RecordActionDisplay = (typeof RECORD_ACTION_DISPLAYS)[number];
export type RecordActionAlign = (typeof RECORD_ACTION_ALIGNS)[number];

/** a!recordActionItem. label, icon and description are library-only. */
export interface RecordActionItem {
  action?: unknown;
  identifier?: unknown;
  label?: string;
  icon?: string;
  description?: string;
}

export interface RecordActionEvent {
  action: unknown;
  identifier: unknown;
}

export const RECORD_ACTION_ITEM_DEFAULTS: Required<RecordActionItem> = {
  action: null,
  identifier: null,
  label: '',
  icon: '',
  description: '',
};

export const RECORD_ACTION_FIELD_DEFAULTS = {
  actions: [] as readonly RecordActionItem[],
  style: 'TOOLBAR' as RecordActionStyle,
  display: 'LABEL_AND_ICON' as RecordActionDisplay,
  align: 'START' as RecordActionAlign,
  accessibilityText: '',
  showWhen: true,
};
