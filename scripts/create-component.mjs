/**
 * Component scaffold generator.
 *
 * Usage:
 *   node scripts/create-component.mjs scripts/specs/<name>.json [--dry-run]
 *   npm run create:component -- scripts/specs/<name>.json
 *
 * Reads a JSON spec file (see scripts/component-spec.example.json for format),
 * generates all 6 component files + updates library-manifest.json.
 *
 * --dry-run  Print what would be written without touching the filesystem.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const DRY_RUN = process.argv.includes('--dry-run');

// ─── Load spec ───────────────────────────────────────────────────────────────

const specPath = process.argv.find((a) => a.endsWith('.json'));
if (!specPath) {
  console.error('Usage: node scripts/create-component.mjs <spec.json> [--dry-run]');
  process.exit(1);
}

// ─── Helpers (defined before use at top-level) ────────────────────────────────

function toPascal(str) {
  return str.split('-').map((s) => s[0].toUpperCase() + s.slice(1)).join('');
}
function toUpperSnake(str) {
  return str.replace(/([A-Z])/g, '_$1').replace(/-/g, '_').toUpperCase().replace(/^_/, '');
}
function getTsType(p) {
  if (p.type === 'Boolean') return '';
  if (p.type === 'Integer') return 'number | null';
  if (p.type === 'List of Variant') return 'InputValidations';
  if (p.type === 'Any Type') return 'unknown';
  if (p.type === 'Text' && p.values?.length) {
    const typeName = `${pascal}${toPascal(p.name)}`;
    return p.default === null ? `${typeName} | null` : typeName;
  }
  return 'string';
}
function getTsOutputType(valueProp) {
  if (!valueProp) return 'string';
  if (valueProp.type === 'Integer') return 'number | null';
  return 'string | null';
}
function formatTsDefault(p) {
  if (p.default === null) return 'null';
  if (p.type === 'Boolean') return String(p.default);
  if (p.type === 'Integer') return String(p.default);
  if (p.type === 'List of Variant') return '[] as InputValidations';
  if (p.type === 'Text' && p.values?.length) {
    const typeName = `${pascal}${toPascal(p.name)}`;
    return `'${p.default}' as ${typeName}`;
  }
  return `'${p.default}'`;
}
function validateSpec(s) {
  const required = ['name', 'prefix', 'folder', 'properties'];
  for (const k of required) {
    if (!s[k]) { console.error(`Spec missing required field: ${k}`); process.exit(1); }
  }
  if (!Array.isArray(s.properties)) { console.error('properties must be an array'); process.exit(1); }
}

// ─────────────────────────────────────────────────────────────────────────────

const spec = JSON.parse(readFileSync(specPath, 'utf8'));
validateSpec(spec);

// ─── Derived names ────────────────────────────────────────────────────────────

const name = spec.name;                        // e.g. "date-time-field"
const prefix = spec.prefix;                    // e.g. "dtm"
const folder = spec.folder;                    // e.g. "interface_components/inputs/date-time"
const kind = spec.kind ?? 'display';           // "input" | "display"
const isInput = kind === 'input';

// file base name: last segment of folder (e.g. "date-time") or spec.name
const fileBase = folder.split('/').pop();      // e.g. "date-time" or "stamp-field"

const pascal = toPascal(name);                 // "DateTimeField"
const upper = toUpperSnake(name);             // "DATE_TIME_FIELD"
const selector = `appian-${name}`;            // "appian-date-time-field"
const angularClass = `Appian${pascal}Component`;
const jsGlobal = `Appian${pascal}`;
const specGlobal = `${pascal}Spec`;
const factoryFn = `create${pascal}`;
const idPrefix = prefix;                       // used for `${idPrefix}-${++nextId}`

// Files live at {folder}/angular/, so depth from project root = folderDepth segments + 1 for angular/
// Going folderDepth levels up from {folder}/angular/ lands at the first segment's parent.
// For 'interface_components/inputs/paragraph' (depth 3): 3 up from angular/ = interface_components/
const folderDepth = folder.split('/').length;  // e.g. interface_components/inputs/paragraph = 3
const sharedRelative = '../'.repeat(folderDepth) + 'shared';

// ─── Property helpers ─────────────────────────────────────────────────────────

const props = spec.properties;
const textEnumProps = props.filter((p) => p.type === 'Text' && p.values?.length);
const hasValidations = props.some((p) => p.name === 'validations');
const hasAlign = props.some((p) => p.name === 'align');
const hasMargins = props.some((p) => p.name === 'marginAbove');

// Pre-build constNames map so all generators share it
const constNames = {};
for (const p of textEnumProps) {
  constNames[p.name] = `${upper}_${toUpperSnake(p.name)}S`;
}

// ─── File generators ──────────────────────────────────────────────────────────

function genPropertiesJs() {
  const lines = [];
  lines.push(`(function (root) {`);
  lines.push(`  'use strict';`);

  // extract shared const arrays
  const constBlocks = [];
  const propLines = [];

  // shared value lists (deduplicate)
  const seen = new Map();
  for (const p of props) {
    if (!p.values) continue;
    const key = JSON.stringify(p.values);
    if (!seen.has(key)) {
      const constName = `${toUpperSnake(p.name)}S`;
      seen.set(key, constName);
      constBlocks.push(`  const ${constName} = ${JSON.stringify(p.values)};`);
    }
  }
  if (constBlocks.length) lines.push(...constBlocks, '');

  lines.push(`  root.${specGlobal} = {`);
  lines.push(`    documentationVersion: '${spec.documentationVersion ?? '26.10'}',`);
  if (spec.scope) lines.push(`    scope: '${spec.scope}',`);
  lines.push(`    properties: {`);

  for (const p of props) {
    const def = p.default === null ? 'null' : JSON.stringify(p.default);
    const valuesRef = p.values ? `, values: ${seen.get(JSON.stringify(p.values)) ?? JSON.stringify(p.values)}` : '';
    const custom = p.custom ? `, custom: '${p.custom}'` : '';
    const desc = p.description ? `, description: '${p.description.replace(/'/g, "\\'")}'` : `, description: '${p.name.replace(/([A-Z])/g, ' $1').trim().toLowerCase()}'`;
    lines.push(`      ${p.name}: { type: '${p.type}', default: ${def}${valuesRef}${custom}${desc} },`);
  }

  lines.push(`    },`);
  lines.push(`  };`);
  lines.push(`})(globalThis);`);
  return lines.join('\n') + '\n';
}

function genCss() {
  const tokens = spec.cssTokens ?? {};
  const lines = [];
  lines.push(`/*`);
  lines.push(` * ${spec.sail?.[0] ?? name} analog.`);
  if (Object.keys(tokens).length) {
    lines.push(` * CSS token values measured from live Appian ${spec.documentationVersion ?? '26.10'} default theme.`);
  } else {
    lines.push(` * TODO: measure CSS values from live Appian and add to cssTokens in the spec.`);
  }
  lines.push(` * Override --${prefix}-* tokens on .${prefix}-field or an ancestor to theme.`);
  lines.push(` */`);
  lines.push(`.${prefix}-field {`);

  const tokenEntries = Object.entries(tokens).filter(([k]) => !k.startsWith('$'));
  if (tokenEntries.length) {
    for (const [k, v] of tokenEntries) {
      lines.push(`  ${k}: ${v};`);
    }
  } else {
    lines.push(`  /* TODO: add measured token values */`);
  }

  lines.push(`}`);
  lines.push(``);

  if (isInput) {
    lines.push(`/* TODO: add input element rules, focus, disabled, readonly, error states */`);
    if (hasValidations) {
      lines.push(``);
      lines.push(`.${prefix}-messages { margin-top: 4px; }`);
      lines.push(`.${prefix}-message {`);
      lines.push(`  color: var(--af-negative, #b2002c);`);
      lines.push(`  font-size: 12px;`);
      lines.push(`  line-height: 1.4;`);
      lines.push(`  margin: 0 0 2px;`);
      lines.push(`}`);
    }
  } else {
    lines.push(`/* TODO: add component-specific rules */`);
  }

  return lines.join('\n') + '\n';
}

function genVanillaJs() {
  const deps = [
    'shared/appian-links.js',
    'shared/appian-shared.js',
    `${folder}/${fileBase === name ? name : fileBase}/properties.js`.replace('//', '/'),
  ];
  const depsSimple = `shared/appian-links.js, shared/appian-shared.js and ${folder}/properties.js`;
  const lines = [];
  lines.push(`/*`);
  lines.push(` * ${spec.sail?.[0] ?? name} analog.`);
  lines.push(` * ${factoryFn}(input) returns { element, properties, update(patch) }.`);
  if (isInput) lines.push(` * saveInto is not implemented; listen to the native 'input' event for value changes.`);
  lines.push(` * Load ${depsSimple} before ${fileBase}.js.`);
  lines.push(` */`);
  lines.push(`(function (root) {`);
  lines.push(`  'use strict';`);
  lines.push(`  const spec = root.${specGlobal};`);
  lines.push(`  const Shared = root.AppianShared;`);
  lines.push(`  if (!spec || !Shared) throw new Error('Load shared/appian-links.js, shared/appian-shared.js and ${folder}/properties.js before ${fileBase}.js');`);
  lines.push(`  const { make, kebab } = Shared;`);
  lines.push(`  let nextId = 0;`);
  lines.push(``);

  if (hasValidations) {
    lines.push(`  function toMessages(validations) {`);
    lines.push(`    if (!validations || !validations.length) return [];`);
    lines.push(`    return validations.flatMap((v) => {`);
    lines.push(`      if (!v) return [];`);
    lines.push(`      if (typeof v === 'string') return [v];`);
    lines.push(`      if (typeof v === 'object' && v.message) return [String(v.message)];`);
    lines.push(`      return [String(v)];`);
    lines.push(`    });`);
    lines.push(`  }`);
    lines.push(``);
  }

  lines.push(`  function ${factoryFn}(input = {}) {`);
  lines.push(`    const id = \`${idPrefix}-\${++nextId}\`;`);
  lines.push(`    const element = make('div', 'af-field ${prefix}-field');`);
  lines.push(`    const api = { element, properties: null, update };`);
  lines.push(``);
  lines.push(`    function update(patch = {}) {`);
  lines.push(`      const p = Shared.normalizeProps(spec, { ...(api.properties || {}), ...patch }, '${name}');`);
  lines.push(`      api.properties = p;`);
  lines.push(`      element.hidden = !p.showWhen;`);
  if (hasMargins) {
    lines.push(`      element.style.setProperty('--af-margin-above', \`var(--af-space-\${kebab(p.marginAbove)})\`);`);
    lines.push(`      element.style.setProperty('--af-margin-below', \`var(--af-space-\${kebab(p.marginBelow)})\`);`);
  }
  if (hasAlign) {
    lines.push(`      if (p.align) element.dataset.align = p.align; else delete element.dataset.align;`);
  }
  if (hasValidations) {
    lines.push(`      const messages = toMessages(p.validations);`);
    lines.push(`      if (messages.length) element.dataset.invalid = ''; else delete element.dataset.invalid;`);
  }
  lines.push(`      if (!p.showWhen) { element.replaceChildren(); return api; }`);
  lines.push(``);
  lines.push(`      // TODO: build the component DOM here and call Shared.renderField`);
  lines.push(`      // const body = make('div', '${prefix}-body');`);
  lines.push(`      // ... render component content into body ...`);
  lines.push(`      // Shared.renderField(element, id, p, body);`);
  lines.push(`      return api;`);
  lines.push(`    }`);
  lines.push(``);
  lines.push(`    update(input);`);
  lines.push(`    return api;`);
  lines.push(`  }`);
  lines.push(``);
  lines.push(`  root.${jsGlobal} = { spec, ${factoryFn} };`);
  lines.push(`})(globalThis);`);
  return lines.join('\n') + '\n';
}

function genTypes() {
  const lines = [];
  lines.push(`// Typed mirror of ../properties.js (Appian ${spec.documentationVersion ?? '26.10'} ${spec.sail?.[0] ?? name}). Keep both in sync;`);
  lines.push(`// ${fileBase}.component.spec.ts fails when they drift.`);
  lines.push(``);

  for (const p of textEnumProps) {
    lines.push(`export const ${constNames[p.name]} = ${JSON.stringify(p.values)} as const;`);
  }
  if (textEnumProps.length) lines.push(``);

  for (const p of textEnumProps) {
    const typeName = `${pascal}${toPascal(p.name)}`;
    lines.push(`export type ${typeName} = (typeof ${constNames[p.name]})[number];`);
  }
  if (textEnumProps.length) lines.push(``);

  if (hasValidations) {
    lines.push(`/** Appian \`validations\`: a string, a list of strings, or null/undefined entries are omitted. */`);
    lines.push(`export type InputValidations = string | readonly (string | null | undefined)[] | null | undefined;`);
    lines.push(``);
    lines.push(`export function toValidationMessages(value: InputValidations): string[] {`);
    lines.push(`  if (value == null || value === '') return [];`);
    lines.push(`  const items = typeof value === 'string' ? [value] : value;`);
    lines.push(`  return items.filter((item): item is string => typeof item === 'string' && item !== '');`);
    lines.push(`}`);
    lines.push(``);
  }

  lines.push(`export const ${upper}_DEFAULTS = {`);
  for (const p of props) {
    const def = formatTsDefault(p);
    lines.push(`  ${p.name}: ${def},`);
  }
  lines.push(`};`);

  return lines.join('\n') + '\n';
}

function genComponentTs() {
  const sharedCssPath = `${sharedRelative}/appian-shared.css`;
  const ownCssPath = `../${fileBase}.css`;

  const importedTypes = [];
  const usedConsts = textEnumProps.map((p) => `${upper}_${toUpperSnake(p.name)}S`);
  if (usedConsts.length) importedTypes.push(...usedConsts);
  importedTypes.push(`${upper}_DEFAULTS as D`);
  if (hasValidations) importedTypes.push('toValidationMessages', 'type InputValidations');
  for (const p of textEnumProps) {
    importedTypes.push(`type ${pascal}${toPascal(p.name)}`);
  }

  const lines = [];
  lines.push(`import {`);
  lines.push(`  ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input,`);
  if (isInput) lines.push(`  output,`);
  lines.push(`} from '@angular/core';`);
  lines.push(`import { AppianFieldHelpComponent } from '${sharedRelative}/angular/appian-shared.components';`);
  lines.push(`import {`);
  lines.push(`  ${importedTypes.join(', ')},`);
  lines.push(`} from './${fileBase}.types';`);
  lines.push(``);
  lines.push(`const kebab = (value: string) => value.toLowerCase().replaceAll('_', '-');`);
  lines.push(`let nextId = 0;`);
  lines.push(``);
  lines.push(`function check(name: string, value: string, values: readonly string[]): void {`);
  lines.push(`  if (!values.includes(value)) throw new TypeError(\`Invalid \${name}: \${value}\`);`);
  lines.push(`}`);
  lines.push(``);
  lines.push(`/**`);
  lines.push(` * Angular binding of the Style library \`${spec.sail?.[0] ?? name}\` analog. One input per Appian parameter.`);
  if (isInput) lines.push(` * Handle (valueChange) for user edits; saveInto is not supported.`);
  lines.push(` * Styles come from ../${fileBase}.css; shared field chrome from shared/appian-shared.css.`);
  lines.push(` */`);
  lines.push(`@Component({`);
  lines.push(`  selector: '${selector}',`);
  lines.push(`  standalone: true,`);
  lines.push(`  imports: [AppianFieldHelpComponent],`);
  lines.push(`  encapsulation: ViewEncapsulation.None,`);
  lines.push(`  changeDetection: ChangeDetectionStrategy.OnPush,`);
  lines.push(`  styleUrls: ['${sharedCssPath}', '${ownCssPath}'],`);
  lines.push(`  host: {`);
  lines.push(`    class: 'af-field ${prefix}-field',`);
  lines.push(`    '[attr.hidden]': 'showWhen() ? null : ""',`);
  lines.push(`    '[attr.data-label-position]': 'view().labelPosition',`);
  if (hasAlign) lines.push(`    '[attr.data-align]': 'view().align',`);
  if (hasValidations) lines.push(`    '[attr.data-invalid]': 'view().messages.length ? "" : null',`);
  if (hasMargins) {
    lines.push(`    '[style.--af-margin-above]': 'view().marginAbove',`);
    lines.push(`    '[style.--af-margin-below]': 'view().marginBelow',`);
  }
  lines.push(`  },`);
  lines.push(`  template: \``);
  lines.push(`    @if (showWhen()) {`);
  lines.push(`      @let v = view();`);
  lines.push(`      @if (label() || showHelp()) {`);
  lines.push(`        <div class="af-label" [class.af-sr-only]="labelPosition() === 'COLLAPSED'">`);
  if (isInput) {
    lines.push(`          @if (label()) { <label class="af-label-text" [for]="inputId" [id]="labelId">{{ label() }}</label> }`);
  } else {
    lines.push(`          @if (label()) { <span class="af-label-text" [id]="labelId">{{ label() }}</span> }`);
  }
  lines.push(`          @if (showHelp()) { <appian-field-help [content]="helpTooltip()" [helpId]="id + '-help'" /> }`);
  lines.push(`        </div>`);
  lines.push(`      }`);
  lines.push(`      <div class="af-body">`);
  lines.push(`        <!-- TODO: render component content -->`);
  if (hasValidations) {
    lines.push(`        @if (v.messages.length) {`);
    lines.push(`          <div class="${prefix}-messages" [id]="messagesId" role="alert">`);
    lines.push(`            @for (msg of v.messages; track $index) { <p class="${prefix}-message">{{ msg }}</p> }`);
    lines.push(`          </div>`);
    lines.push(`        }`);
  }
  lines.push(`        @if (instructions()) { <div class="af-instructions" [id]="instructionsId">{{ instructions() }}</div> }`);
  lines.push(`      </div>`);
  lines.push(`      @if (accessibilityText()) { <span class="af-sr-only" [id]="descriptionId">{{ accessibilityText() }}</span> }`);
  lines.push(`    }`);
  lines.push(`  \`,`);
  lines.push(`})`);
  lines.push(`export class ${angularClass} {`);

  for (const p of props) {
    const tsType = getTsType(p);
    const def = formatTsDefault(p);
    lines.push(`  readonly ${p.name} = input${tsType ? `<${tsType}>` : ''}(D.${p.name});`);
  }

  if (isInput) {
    const valueType = getTsOutputType(props.find((p) => p.name === 'value'));
    lines.push(``);
    lines.push(`  readonly valueChange = output<${valueType ?? 'unknown'}>();`);
  }

  lines.push(``);
  lines.push(`  protected readonly id             = \`${idPrefix}-\${++nextId}\`;`);
  if (isInput) lines.push(`  protected readonly inputId        = \`\${this.id}-input\`;`);
  lines.push(`  protected readonly labelId        = \`\${this.id}-label\`;`);
  lines.push(`  protected readonly instructionsId = \`\${this.id}-instructions\`;`);
  if (hasValidations) lines.push(`  protected readonly messagesId     = \`\${this.id}-messages\`;`);
  lines.push(`  protected readonly descriptionId  = \`\${this.id}-description\`;`);

  lines.push(``);
  lines.push(`  protected readonly view = computed(() => {`);
  for (const p of textEnumProps) {
    if (p.name === 'align') {
      lines.push(`    if (this.align() !== null) check('align', this.align()!, ${upper}_${toUpperSnake(p.name)}S);`);
    } else {
      lines.push(`    check('${p.name}', this.${p.name}(), ${upper}_${toUpperSnake(p.name)}S);`);
    }
  }
  if (hasValidations) {
    lines.push(`    const messages = toValidationMessages(this.validations());`);
    lines.push(`    const describedBy = [`);
    lines.push(`      this.instructions() ? this.instructionsId : null,`);
    lines.push(`      messages.length ? this.messagesId : null,`);
    lines.push(`      this.accessibilityText() ? this.descriptionId : null,`);
    lines.push(`    ].filter(Boolean).join(' ') || null;`);
  }
  lines.push(`    return {`);
  const labelPosConst = `${upper}_LABEL_POSITIONS`;
  lines.push(`      labelPosition: this.labelPosition(),`);
  if (hasAlign) lines.push(`      align: this.align() ?? null,`);
  if (hasValidations) {
    lines.push(`      messages,`);
    lines.push(`      ariaDescribedBy: describedBy,`);
  }
  if (hasMargins) {
    lines.push(`      marginAbove: \`var(--af-space-\${kebab(this.marginAbove())})\`,`);
    lines.push(`      marginBelow: \`var(--af-space-\${kebab(this.marginBelow())})\`,`);
  }
  lines.push(`    };`);
  lines.push(`  });`);

  lines.push(``);
  lines.push(`  protected readonly showHelp = computed(() => !!this.helpTooltip() && this.labelPosition() !== 'COLLAPSED');`);

  if (isInput) {
    lines.push(``);
    lines.push(`  protected onInput(event: Event): void {`);
    lines.push(`    // TODO: emit correct type (string, number, Date, etc.)`);
    lines.push(`    this.valueChange.emit((event.target as HTMLInputElement).value as never);`);
    lines.push(`  }`);
  }

  lines.push(`}`);
  return lines.join('\n') + '\n';
}

function genSpec() {
  const listConsts = textEnumProps.map((p) => `${upper}_${toUpperSnake(p.name)}S`);
  const lines = [];
  lines.push(`import { TestBed } from '@angular/core/testing';`);
  lines.push(`import '../properties.js';`);
  lines.push(`import { ${angularClass} } from './${fileBase}.component';`);
  lines.push(`import {`);
  lines.push(`  ${listConsts.join(', ')},`);
  lines.push(`  ${upper}_DEFAULTS,`);
  lines.push(`} from './${fileBase}.types';`);
  lines.push(``);
  lines.push(`type Props = Record<string, { default: unknown; values?: string[] }>;`);
  lines.push(`const spec = (globalThis as unknown as { ${specGlobal}: { properties: Props } }).${specGlobal};`);
  lines.push(``);
  lines.push(`function create(inputs: Record<string, unknown> = {}) {`);
  lines.push(`  const fixture = TestBed.createComponent(${angularClass});`);
  lines.push(`  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);`);
  lines.push(`  fixture.detectChanges();`);
  lines.push(`  return fixture.nativeElement as HTMLElement;`);
  lines.push(`}`);
  lines.push(``);
  lines.push(`describe('${angularClass}', () => {`);
  lines.push(`  it('mirrors every property, value list and default in properties.js', () => {`);

  if (listConsts.length) {
    lines.push(`    const lists: Record<string, readonly string[]> = {`);
    for (const p of textEnumProps) {
      lines.push(`      ${p.name}: ${upper}_${toUpperSnake(p.name)}S,`);
    }
    lines.push(`    };`);
  } else {
    lines.push(`    const lists: Record<string, readonly string[]> = {};`);
  }

  lines.push(`    expect(Object.keys(${upper}_DEFAULTS).sort()).toEqual(Object.keys(spec.properties).sort());`);
  lines.push(`    for (const key of Object.keys(${upper}_DEFAULTS)) {`);
  lines.push(`      const def = (${upper}_DEFAULTS as Record<string, unknown>)[key];`);
  lines.push(`      const specDef = spec.properties[key].default;`);
  lines.push(`      if (Array.isArray(def) && Array.isArray(specDef)) expect(def, key).toEqual(specDef);`);
  lines.push(`      else expect(def, key).toEqual(specDef);`);
  lines.push(`      expect(lists[key] ? [...lists[key]] : undefined, key).toEqual(spec.properties[key].values);`);
  lines.push(`    }`);
  lines.push(`  });`);
  lines.push(``);
  lines.push(`  it('renders with default props', () => {`);
  lines.push(`    const host = create();`);
  lines.push(`    expect(host.dataset['labelPosition']).toBe('ABOVE');`);
  lines.push(`    // TODO: add component-specific render assertions`);
  lines.push(`  });`);
  lines.push(``);
  lines.push(`  it('hides with showWhen false', () => {`);
  lines.push(`    expect(create({ showWhen: false }).hidden).toBe(true);`);
  lines.push(`  });`);
  lines.push(``);
  if (textEnumProps.some((p) => p.name === 'labelPosition')) {
    lines.push(`  it('rejects invalid labelPosition', () => {`);
    lines.push(`    expect(() => create({ labelPosition: 'BOTTOM' })).toThrow(TypeError);`);
    lines.push(`  });`);
    lines.push(``);
  }
  lines.push(`  // TODO: add more behavioral tests`);
  lines.push(`});`);
  return lines.join('\n') + '\n';
}

// ─── Write files ──────────────────────────────────────────────────────────────

const absFolder = join(ROOT, folder);
const angularFolder = join(absFolder, 'angular');

const files = [
  { path: join(absFolder, 'properties.js'),                          content: genPropertiesJs() },
  { path: join(absFolder, `${fileBase}.css`),                        content: genCss() },
  { path: join(absFolder, `${fileBase}.js`),                         content: genVanillaJs() },
  { path: join(angularFolder, `${fileBase}.types.ts`),               content: genTypes() },
  { path: join(angularFolder, `${fileBase}.component.ts`),           content: genComponentTs() },
  { path: join(angularFolder, `${fileBase}.component.spec.ts`),      content: genSpec() },
];

console.log(`\n${DRY_RUN ? '[DRY RUN] ' : ''}Generating ${name}...\n`);

for (const { path: filePath, content } of files) {
  const rel = relative(ROOT, filePath).replaceAll('\\', '/');
  if (DRY_RUN) {
    console.log(`  would write  ${rel}`);
  } else {
    mkdirSync(dirname(filePath), { recursive: true });
    if (existsSync(filePath)) {
      console.warn(`  skip (exists) ${rel}`);
    } else {
      writeFileSync(filePath, content, 'utf8');
      console.log(`  wrote        ${rel}`);
    }
  }
}

// ─── Update library-manifest.json ────────────────────────────────────────────

const manifestPath = join(ROOT, 'library-manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

const existingEntry = manifest.components.find((c) => c.id === spec.id);
if (existingEntry) {
  console.log(`\n  manifest     already has entry for "${spec.id}" — skipped`);
} else {
  const entry = {
    id: spec.id ?? name,
    sail: spec.sail,
    status: 'available',
    folder,
    dependsOn: spec.dependsOn ?? [],
    selector,
    angularClass,
    angularFiles: [
      `${fileBase}.css`,
      `angular/${fileBase}.component.ts`,
      `angular/${fileBase}.types.ts`,
    ],
    parameterMapping: {
      ...(isInput ? {
        value: '[value] input; handle (valueChange) for edits',
        saveInto: 'not supported — use (valueChange) output',
      } : {}),
      '*': 'every other SAIL parameter is an input with the same name and keyword values',
    },
    propertySpec: `${folder}/properties.js`,
    css: `${folder}/${fileBase}.css`,
    vanillaRenderer: `${folder}/${fileBase}.js`,
  };

  if (DRY_RUN) {
    console.log(`\n  would append manifest entry for "${entry.id}"`);
  } else {
    manifest.components.push(entry);
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    console.log(`\n  manifest     appended entry for "${entry.id}"`);
  }
}

console.log(`\n${DRY_RUN ? '[DRY RUN] done — no files written' : 'Done.'}`);
if (!DRY_RUN && files.length) {
  console.log(`\nNext steps:`);
  console.log(`  1. Fill in the CSS state rules (focus, disabled, readonly, error) in ${folder}/${fileBase}.css`);
  console.log(`  2. Implement the rendering body in ${folder}/${fileBase}.js`);
  console.log(`  3. Write the Angular template in ${folder}/angular/${fileBase}.component.ts`);
  console.log(`  4. Expand the behavioral tests in ${folder}/angular/${fileBase}.component.spec.ts`);
}

