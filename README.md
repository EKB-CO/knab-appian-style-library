# Appian Style Library

HTML/CSS/JS analogs of Appian interface components, with Angular 18+ standalone bindings and an AI-assisted converter for Appian → Angular migration. The library covers **26 components** across layouts, fields, inputs, icons and rich text. Converted interfaces live in `examples/`.

Catalogs: [section layout](index.html) · [icons](icons.html) · [rich text](rich-text.html) · [layouts & grid](layouts.html).

## Getting started

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+ (bundled with Node)
- **Chromium** for Playwright tests — install once with `npx playwright install chromium`

### Install and run

```bash
# 1. Install all dependencies (run once, or after pulling changes)
npm ci

# 2. Start the local dev server (no build step needed)
npm run serve
# → open http://127.0.0.1:4178
```

The root page (`index.html`) is the section layout catalog. Navigate to any other catalog or example from there, or open the URLs below directly.

Opening `index.html` as a local file (`file://`) also works after `npm ci`; some browser clipboard APIs may be restricted on local files.

### Run tests

```bash
# Full suite (Playwright browser tests + Angular/Vitest unit tests)
npm test

# Browser tests only (Playwright)
npm run test:web

# Angular/Vitest unit tests only
npm run test:angular
```

Test output and failure screenshots are written to `test-results/` (git-ignored).

---

## Examples

Each example is a self-contained Appian interface converted to both **vanilla JS** and **Angular**. Open `examples/<slug>/index.html` in the running server or directly in a browser.

| Example | Appian interface | Vanilla JS demo | Angular component |
|---|---|---|---|
| `ad-test-section-layout` | `AD_test_section_layout` | [index.html](examples/ad-test-section-layout/index.html) | [.component.ts](examples/ad-test-section-layout/angular/ad-test-section-layout.component.ts) |
| `ad-it-support-admin-dashboard` | `AD_ITSupportAdminDashboard` | [index.html](examples/ad-it-support-admin-dashboard/index.html) | [.component.ts](examples/ad-it-support-admin-dashboard/angular/ad-it-support-admin-dashboard.component.ts) |
| `ad-input-fields-test` | `AD_input_fields_test` | [index.html](examples/ad-input-fields-test/index.html) | [.component.ts](examples/ad-input-fields-test/angular/ad-input-fields-test.component.ts) |
| `nzc-service-request-grid` | `NZC_ServiceRequestGrid` | [index.html](examples/nzc-service-request-grid/index.html) | [.component.ts](examples/nzc-service-request-grid/angular/nzc-service-request-grid.component.ts) |
| `employee-request-dashboard` | `EmployeeRequestDashboard` | [index.html](examples/employee-request-dashboard/index.html) | — |
| `csa-sales-pipeline-dashboard` | `CSA_SalesPipelineDashboard` | [index.html](examples/csa-sales-pipeline-dashboard/index.html) | [.component.ts](examples/csa-sales-pipeline-dashboard/angular/csa-sales-pipeline-dashboard.component.ts) |
| `csa-cmpt-landing-page-alert-card` | `CSA_CMPT_LandingPageAlertCard` | [index.html](examples/csa-cmpt-landing-page-alert-card/index.html) | [.component.ts](examples/csa-cmpt-landing-page-alert-card/angular/csa-cmpt-landing-page-alert-card.component.ts) |
| `csa-cmpt-landing-page-task-card` | `CSA_CMPT_LandingPageTaskCard` | [index.html](examples/csa-cmpt-landing-page-task-card/index.html) | [.component.ts](examples/csa-cmpt-landing-page-task-card/angular/csa-cmpt-landing-page-task-card.component.ts) |
| `esc-csa-all-records-page` | `ESC_CSAAllRecordsPage` | [index.html](examples/esc-csa-all-records-page/index.html) | [.component.ts](examples/esc-csa-all-records-page/angular/esc-csa-all-records-page.component.ts) |

Each example folder has four files:

```
examples/<slug>/
  index.html                      # standalone vanilla JS demo, loads only what it needs
  <slug>.js                       # vanilla JS page script (IIFE, uses window.Appian* globals)
  angular/
    <slug>.component.ts           # Angular standalone component (signals, OnPush)
    <slug>.component.spec.ts      # Vitest unit tests
```

Sub-interfaces that are referenced by a parent interface (e.g. `CSA_CMPT_LandingPageAlertCard` inside `csa-sales-pipeline-dashboard`) are created as their own full examples and imported by the parent Angular component, mirroring the SAIL `rule!X()` → standalone component pattern.

---

## Extending the library

Two kinds of work, kept separate on purpose:

| You have | Output location |
|---|---|
| A built-in Appian SAIL function (`a!dropdownField`, `a!cardLayout`, …) that isn't in the library yet | A new component under `interface_components/` |
| A custom Appian interface / expression rule (`rule!ESC_CSAAllRecordsPage`, …) | An example under `examples/<slug>/` |

**Built-in SAIL components** (listed at [docs.appian.com/suite/help/26.10/SAIL_Components.html](https://docs.appian.com/suite/help/26.10/SAIL_Components.html)) belong in `interface_components/`. A component is six files: `properties.js`, CSS, the vanilla renderer, and the `angular/` binding, types and unit spec, plus an entry in `library-manifest.json`. Take property definitions from the Appian 26.10 documentation and CSS values from measurement of the real component, never from guesses. [scripts/create-component.mjs](scripts/create-component.mjs) scaffolds the files from a spec (see [scripts/component-spec.example.json](scripts/component-spec.example.json)).

**Custom interfaces** — anything you'd find as an expression rule in Appian Designer — belong in `examples/`. Each one produces four files: the Angular component, its spec, a vanilla JS version and a demo `index.html`. Nested interfaces called via `rule!X()` are converted as their own examples and imported by the parent, not inlined. The source can be SAIL text or a raw `.sail` file; anything the source references but does not contain (record types, constants, other rules) is mocked and listed as an open item. If an interface uses a built-in component the library lacks, add that component first.

Both workflows can be automated with AI agents, which are maintained outside this repository (the shared `knab-ai-sdlc-agents` catalog: `appian-component-creator`, `appian-interface-converter`).

---

## Files and integration

Each component lives in `interface_components/<name>/` and follows the same layout:

```
interface_components/<name>/
  properties.js          # property spec, valid values, defaults (global <Name>Spec)
  <name>.css             # CSS styles and --token definitions
  <name>.js              # vanilla DOM factory (global Appian<Name>)
  angular/
    <name>.component.ts  # Angular standalone component
    <name>.types.ts      # TypeScript types mirroring properties.js
    <name>.component.spec.ts
```

Top-level support files:

- [library-manifest.json](library-manifest.json): machine-readable component index for migration tooling — selector, `angularFiles`, `dependsOn` chain, `parameterMapping`.
- [icons/](icons/): icon data, SVGs and renderers (loaded before any component that uses icons).
- [interface_components/shared/](interface_components/shared/): link model (`AppianLinks`), field chrome (`AppianShared`, `appian-shared.css`) — required by most components.
- [angular.json](angular.json) and [tsconfig.spec.json](tsconfig.spec.json): Angular/Vitest test harness only; not needed in a consuming app.
- [scripts/create-component.mjs](scripts/create-component.mjs): scaffold generator invoked by `npm run create:component`.

## Use in the Appian → Angular migration

This folder is meant to be a read-only, canonical component source for migrated interfaces. [library-manifest.json](library-manifest.json) tells a consumer, such as a code generator, how to use each `available` component:

- Copy the entry's `angularFiles` into `src/app/shared/appian-style-library/<folder>/` in the Angular app, mirroring this library's folder structure (for example `interface_components/rich-text-display-field/angular/…` and `icons/angular/…`), because components import each other by relative path. Also install every `dependsOn` entry (matched by `id`) and the top-level `globalDependencies` (Open Sans). Never edit the copies; to upgrade, copy them again.
- Render the entry's `selector`, passing each SAIL parameter as the input of the same name with the same keyword value. `parameterMapping` lists the exceptions.
- Theme the component by overriding its CSS tokens (`--sl-*`, `--rt-*`, `--af-*`, `--cl-*`, `--col-*`, `--hcl-*`, `--gf-*`, `--sbs-*`, `--bal-*`, `--bw-*`, `--sf-*`) in the app's `src/styles.scss`, not by restyling it.

When adding a component: create `interface_components/<folder>/` with `properties.js`, CSS, the vanilla renderer, `angular/` binding and tests, then add an `available` entry to the manifest and remove it from `planned`.

### Converting a SAIL interface

[examples/ad-test-section-layout/angular/ad-test-section-layout.component.ts](examples/ad-test-section-layout/angular/ad-test-section-layout.component.ts) is a complete conversion: each SAIL call becomes the matching element, each parameter an input with the same name and keyword. The manifest's `conversion` object holds the same rules in machine-readable form.

Available components: `a!sectionLayout`, `a!richTextDisplayField` (with its value functions), the icons, `a!cardLayout`, `a!columnsLayout`, `a!headerContentLayout`, `a!billboardLayout`, `a!sideBySideLayout`, `a!buttonArrayLayout` / `a!buttonWidget`, `a!tagField`, `a!stampField`, `a!recordActionField`, `a!gridField`, `a!linkField`, `a!imageField`, `a!textField`, `a!dateField`, `a!dateTimeField`, `a!integerField`, `a!paragraphField` and `a!dropdownField`. An interface that uses any other component can't be converted with this library alone yet.

SAIL expressions are not evaluated by the components. Convert them in the page component:

| SAIL | Angular |
| --- | --- |
| `ri!name` | `input()` on the page component, or data loaded by its service |
| `local!name` | `signal()`; derived values use `computed()` |
| `a!defaultValue(value, default)` | `value`, or `default` when `value` is null, empty text or an empty list |
| `if(c, a, b)` | ternary, or `@if` / `@else` |
| `a!forEach(items, …)` | `@for` or `items.map()`; `fv!item` is the loop variable, `fv!index` is `$index + 1` |
| `showWhen` | `@if` around the element |
| `char(10)` | `'\n'` in a rich text value |
| `&`, `concat()` | template literal |
| `text()`, number and date display | `DatePipe` / `DecimalPipe` / `CurrencyPipe` with the user's locale |
| `ri!record[recordType!X.fields.{uuid}field]` | `record.field` on the backend DTO (the name after the UUID); relationship paths become nested properties |
| `…fields.{uuid}field.properties.{displayName}displayName` | the literal display name, looked up on the record type at migration time |
| `a!recordLink` | the app's route: a safe link with the route URL, or a dynamic link that calls `Router` in `(linkClick)` |
| `a!dynamicLink`, `a!submitLink` | dynamic link and a `(linkClick)` handler that does the `saveInto` / submit work |
| `a!isPageWidth`, `a!isNativeMobile` | CDK `BreakpointObserver` or media queries, with the target app's breakpoints |
| `rule!X(…)`, `a!queryRecordType` | TypeScript function or service; queries become backend REST calls |

Page context: components style only themselves. The host page loads Open Sans and sets the page background and padding. Appian record views and site pages show interfaces on white with about 16px 24px padding; an interface whose root is a header content layout fills the page edge to edge and gets its padding from the layout, as in [examples/ad-test-section-layout/index.html](examples/ad-test-section-layout/index.html). Dialogs and embedded sites differ, so measure the target page.

Per-app conventions the library can't know: the route for each record type (`a!recordLink`), the URL endpoint for `a!documentImage` / `a!userImage` (`[imageResolver]`), and the locale for formatting.

Theming: all values are Appian's default theme. For a branded site, set `--sl-accent`, `--rt-accent`, `--ai-accent` and the size tokens (`--sl-size-*`, `--rt-size-*`, `--ai-size-*`) to the site's values in `src/styles.scss`, after the library CSS. Set `--sl-*` on `.sl-section` and `--rt-*` on `.rt-field`, where the defaults are declared.

### Angular binding

`AppianSectionLayoutComponent` (selector `appian-section-layout`) is standalone, uses signal inputs and OnPush, and supports Angular 18+. It was verified by AOT compile with Angular 18.2 (`strictTemplates`) and unit tests on Angular 22.3. Its styles come from [section-layout.css](interface_components/section-layout/section-layout.css) through `styleUrl` with no encapsulation.

```html
<appian-section-layout label="Details" labelSize="MEDIUM" labelColor="STANDARD" marginBelow="MORE"
                       [isCollapsible]="true" [validations]="errors()" validationGroup="save">
  <!-- contents -->
</appian-section-layout>
```

- Every parameter except `contents` is an input with the Appian name, keyword values and default. TypeScript types reject unknown keywords; invalid hex colors, groups and icon identifiers throw `TypeError` at render.
- Wrap the element in `@if` for SAIL `showWhen`, so hidden content is not created. The `showWhen` input exists for parity and only hides the section.
- `AppianValidationGroups.activate(group)` triggers grouped validations. Provide the service on a form component to scope groups to it. `validationMessages()` returns own and nested errors.
- `labelIcon` renders the Appian glyph as inline `<svg>` (load the `icons/` scripts; otherwise it falls back to `<i class="fa fa-<name>">`). To use `@fortawesome/angular-fontawesome`, also project `<fa-icon slLabelIcon …>`.
- `(toggled)` emits `{ collapsed }`; like `sl:toggle`, it is a library hook, not an Appian parameter.
- [section-layout.types.ts](interface_components/section-layout/angular/section-layout.types.ts) mirrors [properties.js](interface_components/section-layout/properties.js); the spec fails if they drift.

Load the component CSS, then the properties script followed by the renderer script. The globals are `SectionLayoutSpec` and `AppianStyleLibrary`. Label icons are optional. To show them as Appian glyphs, load `icons/icons.css`, `icons/icons-data.js`, `icons/icons-svg.js` and `icons/icons.js` before the renderer, or pass your own icon adapter. Without the `icons/` scripts, label icons fall back to Font Awesome `<i>` classes.

Call `AppianStyleLibrary.createSectionLayout(properties, adapters?)`. It returns an object with:

| API | Purpose |
| --- | --- |
| `element` | A real `<section>` DOM element to mount anywhere. |
| `properties` | Current normalized property snapshot. |
| `update(patch)` | Validate a partial update, then rebuild the section. Initial collapse is not reapplied. |
| `refreshValidations()` | Re-evaluate the current validation source without rebuilding contents; returns effective errors. |
| `validationMessages` | Own and nested section errors, in document order. |

Use the catalog's generated JavaScript configuration as a starting point. Replace `yourContentNode` with a DOM node or a function that creates one. The factory never interprets strings as HTML. To use static HTML/CSS without JavaScript, the generated HTML snapshot preserves styling and heading semantics, **but collapse buttons will not work**; use the factory for interactive layouts.

## Property contract

| Property | Default | Supported values |
| --- | --- | --- |
| `label` | Empty | Text; empty hides the heading. |
| `contents` | Empty | DOM Node, text, arrays, nested arrays, or a zero-argument lazy function returning these. Existing DOM nodes are moved, not cloned. |
| `validations` | `[]` | Strings, arrays, nested arrays, `{ message }` objects, or a lazy function. Null, empty strings and false are omitted. Other literal values become text. This is a display adapter, not an Appian expression evaluator. |
| `validationGroup` | Empty | Arbitrary text without whitespace. |
| `isCollapsible` | `false` | `true`, `false`. A nonempty label is needed for an accessible toggle. |
| `isInitiallyCollapsed` | `false` | `true`, `false`; initial construction only. |
| `showWhen` | `true` | `true`, `false`. False skips contents/validations and removes child DOM. |
| `divider` | `NONE` | `NONE`, `ABOVE` (line at the top of the section), `BELOW` (line under the contents, before `marginBelow`). |
| `marginBelow` | `STANDARD` | `NONE`, `EVEN_LESS`, `LESS`, `STANDARD`, `MORE`, `EVEN_MORE`. |
| `accessibilityText` | Empty | Text announced via `aria-describedby`; visually hidden. |
| `labelIcon` | Empty | Icon identifier, e.g. `user`, `address-card`, `info-circle`. |
| `iconAltText` | Empty | Accessible icon name. Empty makes the icon decorative. |
| `labelSize` | `MEDIUM` | `LARGE_PLUS`, `LARGE`, `MEDIUM_PLUS`, `MEDIUM`, `SMALL`, `EXTRA_SMALL`. |
| `labelHeadingTag` | Size-dependent | `H1`–`H6`. Visual size stays independent. |
| `labelColor` | `ACCENT` | `ACCENT`, `STANDARD`, `POSITIVE`, `NEGATIVE`, `SECONDARY`, or #RGB / #RRGGBB. |
| `dividerColor` | `SECONDARY` | `SECONDARY`, `STANDARD`, `ACCENT`, or #RGB / #RGBA / #RRGGBB / #RRGGBBAA. Alpha digits follow the color digits. |
| `dividerWeight` | `THIN` | `THIN`, `MEDIUM`, `THICK`. |
| `marginAbove` | `NONE` | Same six spacing values as `marginBelow`. |
| `labelFontWeight` | Size-dependent | `LIGHT`, `REGULAR`, `SEMI_BOLD`, `BOLD`. |

Omitting a property, or supplying null/undefined, selects the default. Unknown parameters and invalid booleans, enums, groups and colors throw `TypeError` instead of silently falling back. Text parameters are literal text; no Appian expressions are evaluated.

### Automatic typography

| Label size | Heading tag | Font weight | Size |
| --- | --- | --- | --- |
| `LARGE_PLUS` | H1 | 600 | 52px |
| `LARGE` | H1 | 600 | 30px |
| `MEDIUM_PLUS` | H2 | 600 | 26px |
| `MEDIUM` | H2 | 700 | 22px |
| `SMALL` | H3 | 600 | 17px |
| `EXTRA_SMALL` | H4 | 700 | 14px |

Explicit font weights are 300 / 400 / 600 / 700. Headings use line-height 1 and a 14px bottom margin; the label icon is 1em with a 3px gap (4px for `LARGE`/`LARGE_PLUS`). Spacing tokens are 0 / 4 / 7 / 14 / 28 / 56px (`NONE` … `EVEN_MORE`). Divider thicknesses are 1 / 3 / 5px, with 14px between the line and the contents; `SECONDARY` is #d4d4d4. Adjust `.sl-section` custom properties in your own stylesheet **after** the library stylesheet. The component defines its own token defaults, so override tokens on `.sl-section` (or a more specific section selector), not only on an ancestor. Override `--sl-font-family` on an ancestor or the section.

### Collapse and validation

- Toggle buttons support native Enter/Space activation, focus restoration, `aria-expanded`, and `aria-controls`. Hidden bodies are absent from the accessibility tree and tab sequence.
- Ungrouped validations evaluate immediately. A nonempty `validationGroup` defers its validation function until `AppianStyleLibrary.validateGroup(container, matchingGroup)` is called. The container may be the section itself or any ancestor DOM node.
- A validation action returns all active own errors under the container (without duplicate ancestor summaries), including already-active errors from other groups. It triggers evaluation only for the matching group. The adapter does not implement application-wide form submission or prevent it automatically.
- Active messages force expansion and remove the collapse control. Clearing errors restores the collapse control but leaves the section expanded.
- Nested section errors also appear above ancestor sections. A nested factory instance notifies ancestors after `update()` or `refreshValidations()`. Directly moving/removing a nested element outside the factory requires the parent's `refreshValidations()` to synchronize its summary.
- `update()` rebuilds contents; use a lazy factory to recreate content or return retained DOM nodes. Hidden sections do not preserve child DOM. A previously activated validation group remains activated until the group name changes; hiding does not reset group activation.
- `sl:toggle` events bubble with `{ collapsed }` in `event.detail`. No `saveInto` parameter exists on the documented section component; the browser event is a library integration hook, not a purported Appian property.

### Icons and extension boundary

`labelIcon` accepts identifier strings, not a finite enum. With the `icons/` scripts loaded it renders Appian's glyph for any key in the 26.10 icon list (see [Icons](#icons)) and throws `TypeError` for other keys. Without them it falls back to a Font Awesome `<i class="fa fa-<name>">`, which shows only if the app loads Font Awesome. Pass `{ iconResolver: name => yourIconNode }` as the factory's second argument to use another icon source. The wrapper supplies `iconAltText` accessibility; adapter nodes should be decorative within it. No proprietary icon assets are copied.

### Scope and fidelity

This is a reusable HTML/CSS component plus a small JS behavioral adapter, not Appian's renderer. All documented section parameters are represented. Unbounded text, content, validation and icon inputs use adapters rather than claiming a finite list of every possible value. SAIL expressions, record querying, reactive variable evaluation, async placeholders, button submission rules and other Appian components are outside this first component's scope.

Theme colors, font sizes, line heights, spacing and divider geometry are the **default-theme values of Appian 26.9**, read from the Sites stylesheet (SectionLayout2, FieldLayout, SizedText, ColorText and IconWidget rules) and checked against a live render of AD_test_section_layout: every measured box matches within 1px. Sites with custom branding (accent color, heading sizes) differ; override the tokens. Still estimates: the collapse chevron spacing, the `ABOVE` divider position (not present in the test interface), the validation list styling, and Appian's extra top margin for a divider without a label (not implemented).

Font: components ask for `"Open Sans"` with an Arial fallback. Appian serves its own "Appian Open Sans"; this library uses the OFL-licensed `@fontsource/open-sans` package instead (load `300.css`, `400.css`, `400-italic.css`, `600.css`, `700.css`, as in [examples/ad-test-section-layout/index.html](examples/ad-test-section-layout/index.html)). Without it, the fallback font changes text widths and line breaks. The catalog deliberately uses its own green navigation chrome; the section's default accent is separately configurable.

Sample cards, fields, nested examples and tables in the section catalog are illustrative contents, not completed `a!cardLayout`, `a!columnsLayout` or `a!gridField` analogs. Sample lead values are invented. The Appian application was not modified.

## Icons

Files in [icons/](icons/icons.js):

- [icons/icons-data.js](icons/icons-data.js): generated icon lists and `a!richTextIcon` property definitions (global `AppianIconSpec`).
- [icons/icons-svg.js](icons/icons-svg.js): generated glyphs (global `AppianIconSvgs`). Run `npm run build:icons` ([icons/scripts/build-icons.mjs](icons/scripts/build-icons.mjs)) to regenerate it and `icons/angular/icons.svg.ts` from [icons/scripts/standard-icon-sources.json](icons/scripts/standard-icon-sources.json).
- [icons/icons.css](icons/icons.css): rich text icon sizes/colors/links, indicator tones, harvey balls, ratings and news event tiles.
- [icons/icons.js](icons/icons.js): vanilla renderer (global `AppianIcons`).
- [icons/angular/](icons/angular/icons.component.ts): standalone components, typed contracts, generated data and Vitest spec.
- [icons.html](icons.html) and [icons/icons-showcase.js](icons/icons-showcase.js): catalog with playground, searchable galleries and property reference.
- [tests/icons.spec.cjs](tests/icons.spec.cjs): browser tests.

Standard icons render as inline SVG, like Appian (`1em` box, `vertical-align: -0.15em`, `fill: currentColor`), with the same glyph and viewBox Appian uses. 1125 of 1127 glyphs come from Font Awesome Free 5.15.4 (CC BY 4.0) or Font Awesome 4.7 (SIL OFL 1.1). `air-freshener` and `th-large` are Appian-only drawings and use the closest free glyph. Indicator and news event icons are still Font Awesome Free 6 analogs.

Load `icons/icons.css`, `icons/icons-data.js`, `icons/icons-svg.js` and `icons/icons.js`. Add Font Awesome Free 6 `all.min.css` only if you use indicator or news event icons.

| API | Appian | Returns |
| --- | --- | --- |
| `AppianIcons.createRichTextIcon(props)` | `a!richTextIcon` | `{ element, properties, update(patch) }` |
| `AppianIcons.createIndicatorIcon({ icon, altText })` | `a!iconIndicator` | `<span>` element |
| `AppianIcons.createNewsEventIcon({ icon, color, altText })` | `a!iconNewsEvent` | `<span>` element |
| `AppianIcons.resolveStandardIcon(key)` | — | `{ viewBox, d, transform }`, or `null` for unknown keys |
| `AppianIcons.createStandardIconSvg(key)` | — | inline `<svg>` element |

`createRichTextIcon` supports `icon`, `altText`, `caption`, `size` (`SMALL` … `EXTRA_LARGE`, default `STANDARD`), `color` (`STANDARD`, `ACCENT`, `POSITIVE`, `NEGATIVE`, `WARN`, `SECONDARY` or #RGB / #RRGGBB), `link`, `linkStyle` (`INLINE`, `STANDALONE`) and `showWhen`. `link` accepts a URL string, `{ uri, openLinkIn }` (a!safeLink) or a function (a!dynamicLink, rendered as a `<button>`). Only http(s), mailto, tel and relative URLs are accepted. `NEW_TAB` adds `rel="noopener noreferrer"`. Unknown properties, icon keys and values throw `TypeError`.

Angular:

```html
<appian-rich-text-icon icon="user" size="MEDIUM" color="ACCENT" altText="Owner" />
<appian-rich-text-icon icon="pencil" [dynamicLink]="true" caption="Edit" (linkClick)="edit()" />
<appian-indicator-icon icon="STATUS_OK" altText="Complete" />
<appian-news-event-icon icon="BRIEFCASE" color="GREEN" />
```

For `a!recordLink` or router navigation, wrap the component in your own link. An icon with `altText` gets `role="img"`; without it the icon is decorative. Linked icons are labelled by `altText`, then `caption`, then the icon name.

Theme with `--ai-accent`, `--ai-positive`, `--ai-negative`, `--ai-warn`, `--ai-secondary`, `--ai-disabled`, `--ai-size-*`, `--ai-indicator-size`, `--ai-news-size` and `--ai-news-<color>` on `:root` or any ancestor.

### Icon fidelity

- 1125 of the 1127 rich text keys use the same glyph and viewBox as Appian. `air-freshener` and `th-large` are Appian-only drawings; they use the closest free glyph and are marked ≈ in the catalog.
- Indicator and news event icons are Appian images. They are drawn with Font Awesome glyphs and CSS (harvey balls, rating bars, colored tiles), so shapes and colors are approximate.
- Rich text icon sizes (12 / 14 / 17 / 24 / 32 / 52 / 72px), line heights and colors are Appian 26.9 default-theme values (see [Scope and fidelity](#scope-and-fidelity)). Indicator and news event sizes, colors and tile dimensions are estimates. No Appian image assets are copied.

## Rich text display

Files in [interface_components/rich-text-display-field/](interface_components/rich-text-display-field/rich-text-display-field.js):

- [properties.js](interface_components/rich-text-display-field/properties.js): the 12 field parameters plus the parameters of every value function (global `RichTextDisplayFieldSpec`).
- [rich-text-display-field.css](interface_components/rich-text-display-field/rich-text-display-field.css): `.rt-*` styles and `--rt-*` tokens.
- [rich-text-display-field.js](interface_components/rich-text-display-field/rich-text-display-field.js): vanilla renderer (global `AppianRichText`).
- [angular/](interface_components/rich-text-display-field/angular/rich-text-display-field.component.ts): standalone component, typed builders and Vitest spec.
- [rich-text.html](rich-text.html), [rich-text-showcase.js](rich-text-showcase.js) and [catalog-assets/avatar.svg](catalog-assets/avatar.svg): catalog with playground, 52 variants, property reference and the source field from ESC_CSALeadSummary.
- [tests/rich-text.spec.cjs](tests/rich-text.spec.cjs): browser tests.

It depends on the icons component: load `icons/icons.css`, `icons/icons-data.js`, `icons/icons-svg.js` and `icons/icons.js` (plus Font Awesome Free 6 if you use indicator images), then `rich-text-display-field.css`, `properties.js` and `rich-text-display-field.js`. The help icon is Appian's `question-circle` glyph.

```js
const { richTextItem, richTextNumberedList } = AppianRichText;
const field = AppianRichText.createRichTextDisplayField({
  label: 'Lead status',
  value: ['Score ', richTextItem({ text: '82', style: 'STRONG', color: 'POSITIVE' }), '\nNext steps',
          richTextNumberedList({ items: ['Call', 'Send offer'] })]
}, { imageResolver: image => urlFor(image) });
host.append(field.element);   // field.update(patch) re-renders; field.properties is the normalized snapshot
```

Angular:

```html
<appian-rich-text-display-field label="Lead status" labelPosition="ADJACENT" [value]="value"
  [imageResolver]="resolveImage" (linkClick)="onLinkClick($event.key)" />
```

Build `value` with `richTextItem()`, `richTextIcon()`, `richTextImage()`, `richTextBulletedList()`, `richTextNumberedList()`, `richTextListItem()`, `webImage()`, `documentImage()`, `userImage()` and `iconIndicator()` from [rich-text-display-field.types.ts](interface_components/rich-text-display-field/angular/rich-text-display-field.types.ts). The catalog generates SAIL, Angular, JavaScript configuration and HTML for every playground state.

- Text is never parsed as HTML. `\n` (SAIL `char(10)`) starts a new paragraph; text, items, icons and images between list values form one paragraph.
- Links: a URL string or `{ uri, openLinkIn }` is `a!safeLink`; only http(s), mailto, tel and relative URLs are accepted, and `NEW_TAB` adds `rel="noopener noreferrer"`. `{ dynamic: 'key' }` is `a!dynamicLink`/`a!submitLink`: it renders a `<button>` and emits `(linkClick)` in Angular or a bubbling `rt:link` event with `{ key }` in vanilla JS. Convert record and document links to one of these.
- Images: `a!webImage` uses its URL. `a!documentImage` and `a!userImage` need `imageResolver` to supply a URL; `a!documentImage(a!iconIndicator(…))` renders the indicator icon without one.
- Lists use Appian's markers by depth: numbered `1.` / `a.` / `i.` and bulleted disc / circle / square, repeating after three levels. `align` applies to paragraphs, not lists. Lists can't be nested inside items, as in Appian.
- Icon keys are lowercased before lookup. `showWhen` on the field, items, icons, images, lists and list items removes the element; a hidden field doesn't evaluate a lazy `value` function.
- Unknown parameters, invalid keywords, colors, URLs and help tooltips over 500 characters throw `TypeError`.

### Rich text fidelity

Item sizes (12 / 14 / 17 / 24 / 32 / 52 / 72px with Appian's line heights), colors, field margins (0 / 4 / 7 / 10 / 28 / 56px), the bold label with 6px spacing, the 14px accent help icon and 13px instructions are Appian 26.9 default-theme values (see [Scope and fidelity](#scope-and-fidelity)). Estimates: the help popup, link styling, list indentation, adjacent label widths and image sizes. The avatar image is an original placeholder; no Appian assets are copied.

## Layouts, grid and links

Each component has its own folder in `interface_components/` with `properties.js` (global `CardLayoutSpec`, `ColumnsLayoutSpec`, `HeaderContentLayoutSpec`, `GridFieldSpec`, `LinkFieldSpec`), a CSS file, a vanilla renderer and an `angular/` binding with types and a Vitest spec:

| SAIL | Folder | Vanilla factory | Angular |
| --- | --- | --- | --- |
| `a!cardLayout` | [card-layout](interface_components/card-layout/card-layout.js) | `AppianCardLayout.createCardLayout` | `<appian-card-layout>` |
| `a!columnsLayout` / `a!columnLayout` | [columns-layout](interface_components/columns-layout/columns-layout.js) | `AppianColumnsLayout.createColumnsLayout` | `<appian-columns-layout>` + `<appian-column-layout>` |
| `a!headerContentLayout` | [header-content-layout](interface_components/header-content-layout/header-content-layout.js) | `AppianHeaderContentLayout.createHeaderContentLayout` | `<appian-header-content-layout>` (`hclHeader` / `hclFooter` slots) |
| `a!gridField` / `a!gridColumn` | [grid-field](interface_components/grid-field/grid-field.js) | `AppianGridField.createGridField` | `<appian-grid-field>` |
| `a!linkField` | [link-field](interface_components/link-field/link-field.js) | `AppianLinkField.createLinkField` | `<appian-link-field>` |
| `a!sideBySideLayout` / `a!sideBySideItem` | [side-by-side-layout](interface_components/side-by-side-layout/side-by-side-layout.js) | `AppianSideBySideLayout.createSideBySideLayout` | `<appian-side-by-side-layout>` + `<appian-side-by-side-item>` |
| `a!buttonArrayLayout` / `a!buttonWidget` | [button-array-layout](interface_components/button-array-layout/button-array-layout.js) | `AppianButtonArrayLayout.createButtonArrayLayout` / `createButtonWidget` | `<appian-button-array-layout>` + `<appian-button-widget (clicked)>` |
| `a!tagField` / `a!tagItem` | [tag-field](interface_components/tag-field/tag-field.js) | `AppianTagField.createTagField` | `<appian-tag-field>` |
| `a!stampField` | [stamp-field](interface_components/stamp-field/stamp-field.js) | `AppianStampField.createStampField` | `<appian-stamp-field>` |
| `a!recordActionField` / `a!recordActionItem` | [record-action-field](interface_components/record-action-field/record-action-field.js) | `AppianRecordActionField.createRecordActionField` | `<appian-record-action-field (action)>` |
| `a!billboardLayout` | [billboard-layout](interface_components/billboard-layout/billboard-layout.js) | `AppianBillboardLayout.createBillboardLayout` | `<appian-billboard-layout>` |
| `a!imageField` | [image-field](interface_components/image-field/image-field.js) | `AppianImageField.createImageField` | `<appian-image-field>` |

[interface_components/shared/](interface_components/shared/appian-links.js) holds the link model (`AppianLinks`), the field label/help/instructions/errors chrome (`AppianShared`, `appian-shared.css`) and their Angular versions. Card, grid, link, tag, stamp, button array and record action components depend on it; it depends on the icons component. [layouts.html](layouts.html) and [layouts-showcase.js](layouts-showcase.js) are the catalog; [tests/layouts.spec.cjs](tests/layouts.spec.cjs) has the browser tests.

```js
const adapters = { linkResolver: link => `/records/${link.recordType}/${link.identifier}`, navigate: (href, newTab) => router(href, newTab) };
const grid = AppianGridField.createGridField({
  label: 'Activities', data: rows, pageSize: 5, selectable: true, initialSorts: [{ field: 'due', ascending: true }],
  columns: [{ label: 'Subject', sortField: 'subject', value: row => ({ type: 'recordLink', label: row.subject, recordType: 'Lead', identifier: row.id }) },
            { label: 'Score', sortField: 'score', align: 'END', value: row => row.score ?? '' }],
}, adapters);
const card = AppianCardLayout.createCardLayout({ shape: 'SEMI_ROUNDED', contents: grid.element }, adapters);
host.append(card.element);   // every factory returns { element, properties, update(patch) }
```

```html
<appian-header-content-layout backgroundColor="#FBFBFB">
  <appian-card-layout hclHeader [style]="'ACCENT'">…</appian-card-layout>
  <appian-columns-layout spacing="SPARSE" [stackWhen]="['TABLET_PORTRAIT', 'PHONE']">
    <appian-column-layout width="WIDE_PLUS">
      <appian-grid-field label="Activities" [data]="rows" [columns]="columns" (selectionChange)="selected.set($event)" />
    </appian-column-layout>
  </appian-columns-layout>
</appian-header-content-layout>
```

- Links are objects: `{ type: 'safeLink', uri, openLinkIn }`, `{ type: 'dynamicLink', value, label }`, or a resolved type (`recordLink`, `documentDownloadLink`, `userRecordLink`, `processTaskLink`, `startProcessLink`, `reportLink`, `newsEntryLink`, `authorizationLink`) with its SAIL parameters. Resolved links need a `linkResolver` adapter (Angular: `APPIAN_LINK_RESOLVER`) that returns the app URL. Only http(s), mailto, tel and relative URLs are accepted. Dynamic links dispatch a bubbling `appian:link` event (`{ type, value, label, originalEvent }`) or emit `(linkClick)` in Angular. A card `link` makes the whole card a link or button; card URL links call `navigate` (Angular: `APPIAN_NAVIGATOR`).
- Grid rows are identified by their 1-based index in `data` (`fv!identifier`). Sorting is client-side and stable, with empty values last in both directions. The grid dispatches `gf:sort`, `gf:page` (`{ pagingInfo }`) and `gf:select` (`{ selection }`); Angular uses `(pagingChange)`, `(selectionChange)` or the `pagingSaveInto` / `selectionSaveInto` callbacks. `showSearchBox` filters the loaded rows by cell text and emits `(search)`; `showRefreshButton` emits `(refresh)` (reload the data there); `pagingControls: 'ROW_COUNT'` shows `N items`. `searchPlaceholder` is library-only: Appian derives it from the record type name. `a!recordData`, export and user filters (the toolbar Filter button) are not supported: load data in a service and pass the array.
- Record actions are not executed: `(action)` emits `{ action, identifier }` and the page opens its own form. The item `label`, `icon` and `description` are library-only, because Appian reads them from the record type.
- Columns stack at Appian's page-width breakpoints: PHONE ≤480px, TABLET_PORTRAIT 481–768px, TABLET_LANDSCAPE 769–1024px, DESKTOP 1025–2048px, DESKTOP_WIDE ≥2049px. Convert `a!isPageWidth()` to a media-query signal.
- Dark card styles and header content backgrounds (CHARCOAL, NAVY, PLUM and dark hex colors) set `data-dark` and switch nested section layouts, rich text, link and field labels to light text.
- Unknown parameters, invalid keywords, colors, URLs and widths throw `TypeError`.
- In Angular, always bind the card style as `[style]="'ACCENT'"`. A plain `style="ACCENT"` attribute is treated as inline CSS and never reaches the input.

### Layout fidelity

Parameter names, keyword values and defaults follow the Appian 26.10 documentation. Margins and field chrome reuse the section layout and rich text values. Checked against a live render of AD_test_section_layout v8 (a header content layout with an `INFO`, `TALL`, `ROUNDED`, shadowed card with a `START` bar): the card background, border, radius, shadow, height, decorative bar, `LESS` padding, the header content paddings, the 6px gap kept for an empty `ABOVE` label and the zero bottom margin of the last field in a card, column or header content region all match within 1px. Not yet checked against a render: other card styles, shapes and heights, dark-scheme colors and the nested light-text overrides; grids, link fields and columns layouts (the test interface has none). Estimates: fixed column widths and the `1X`–`10X` relative widths; column spacing and divider color; header content widths; grid spacing, borders, alternate-row shade, selection checkbox and highlight colors, the paging footer (`1 – 5 of 7` and arrow buttons), the `N selected` text and the default required message; the gap between links in a link field. The AD_ITSupportAdminDashboard example was compared with the live page at 1280 and 1600px wide (December 2, 2026): column widths, card, tag, stamp, button and record action positions and sizes, the grid search box, the 34×34 refresh button, sort arrows and the `N items` footer match the live render. Estimates there: the search placeholder color and the input focus border color. A fixed header uses `position: sticky` inside its scrolling container. No Appian CSS, fonts or images are copied.

## Inputs

Each input component lives in `interface_components/inputs/<name>/` with `properties.js`, a CSS file, a vanilla renderer and an `angular/` binding with types and a Vitest spec:

| SAIL | Folder | Vanilla factory | Angular |
| --- | --- | --- | --- |
| `a!textField` | [text](interface_components/inputs/text/text.js) | `AppianTextField.createTextField` | `<appian-text-field (valueChange)>` |
| `a!dateField` | [date](interface_components/inputs/date/date.js) | `AppianDateField.createDateField` | `<appian-date-field (valueChange)>` |
| `a!dateTimeField` | [date-time](interface_components/inputs/date-time/date-time.js) | `AppianDateTimeField.createDateTimeField` | `<appian-date-time-field (valueChange)>` |
| `a!integerField` | [integer](interface_components/inputs/integer/integer.js) | `AppianIntegerField.createIntegerField` | `<appian-integer-field (valueChange)>` |
| `a!paragraphField` | [paragraph](interface_components/inputs/paragraph/paragraph.js) | `AppianParagraphField.createParagraphField` | `<appian-paragraph-field (valueChange)>` |
| `a!dropdownField` | [dropdown](interface_components/inputs/dropdown/dropdown.js) | `AppianDropdownField.createDropdownField` | `<appian-dropdown-field (valueChange)>` |

All three depend on `interface_components/shared/`. Load `shared/appian-links.js`, `shared/appian-shared.js` and the component's `properties.js` before the renderer script.

```html
<appian-text-field label="First name" placeholder="Enter name" [value]="firstName()" (valueChange)="firstName.set($event)" />
<appian-date-field label="Start date" [value]="startDate()" (valueChange)="startDate.set($event)" />
<appian-integer-field label="Score" [value]="score()" (valueChange)="score.set($event)" />
```

- `saveInto` is not supported — handle the `(valueChange)` output (Angular) or the native `input` event (vanilla JS).
- `a!textField` adds `masked` (password-style masking), `characterLimit` (sets `maxLength`) and `align`.
- `a!dateField` `value` is an ISO 8601 date string (`YYYY-MM-DD`) or `null`; `(valueChange)` emits the same type.
- `a!integerField` `value` is a whole number or `null`; non-integers throw `TypeError`. `(valueChange)` emits `number | null`.
- `validations` accepts a `string | string[]` and renders error messages beneath the field with `role="alert"`.
- `readOnly`, `disabled`, `required`, `placeholder`, `helpTooltip`, `instructions`, `accessibilityText`, `showWhen` and margin inputs behave the same across all three.
- CSS tokens: `--ti-*` (text), `--dt-*` (date), `--dtm-*` (datetime), `--ni-*` (integer) — override on the host element or an ancestor to theme.

## Provenance

- Parameter definitions/defaults: [Appian 26.10 Section Layout](https://docs.appian.com/suite/help/26.10/Section_Layout.html).
- Automatic heading mapping: [Appian accessible headers](https://docs.appian.com/suite/help/26.10/sail/ux-accessibility.html#use-accessible-headers).
- Design guidance: [Appian section layout guidance](https://docs.appian.com/suite/help/26.10/sail/ux-section-layout.html).
- Icon keys and `a!richTextIcon` parameters: [Appian 26.10 icons](https://docs.appian.com/suite/help/26.10/Appian_Icons.html).
- Rich text parameters: [Appian 26.10 Rich Text](https://docs.appian.com/suite/help/26.10/Rich_Text_Component.html).
- Font Awesome Free retains upstream licenses in the installed package (icons CC BY 4.0, fonts SIL OFL 1.1, code MIT).
- Open Sans comes from `@fontsource/open-sans` (SIL OFL 1.1).
- Style calibration: Appian 26.9 Sites stylesheet and renders of AD_test_section_layout on de.appian.community (v7 on December 1, 2026; v8 on December 2, 2026). Only numeric values were taken; no Appian CSS, fonts or images are copied.