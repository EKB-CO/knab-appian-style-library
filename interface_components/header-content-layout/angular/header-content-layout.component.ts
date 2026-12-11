import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { checkEnumValue as check, isAppianHex, isDarkHex } from '../../shared/angular/appian-shared.types';
import {
  HCL_BACKGROUNDS, HCL_CONTENTS_WIDTHS, HCL_DARK_BACKGROUNDS, HCL_PADDINGS, HEADER_CONTENT_LAYOUT_DEFAULTS as D,
  type HclBackground, type HclContentsWidth, type HclPadding,
} from './header-content-layout.types';

/**
 * Angular binding of the Style library `a!headerContentLayout` analog. Project the header with
 * an `hclHeader` attribute, the footer with `hclFooter`; everything else is `contents`.
 * Styles come from ../header-content-layout.css.
 */
@Component({
  selector: 'appian-header-content-layout',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: '../header-content-layout.css',
  host: {
    class: 'hcl-layout',
    '[attr.hidden]': 'showWhen() ? null : ""',
    '[attr.data-background]': 'view().background',
    '[attr.data-dark]': 'view().dark ? "" : null',
    '[attr.data-contents-width]': 'view().contentsWidth',
    '[attr.data-contents-padding]': 'view().contentsPadding',
    '[attr.data-header-fixed]': 'String(isHeaderFixed())',
    '[style.--hcl-bg]': 'view().bg',
  },
  template: `
    <div class="hcl-header"><ng-content select="[hclHeader]" /></div>
    <div class="hcl-contents"><div class="hcl-contents-inner"><ng-content /></div></div>
    <div class="hcl-footer"><ng-content select="[hclFooter]" /></div>
  `,
})
export class AppianHeaderContentLayoutComponent {
  readonly contentsWidth = input<HclContentsWidth>(D.contentsWidth);
  readonly showWhen = input(D.showWhen);
  readonly backgroundColor = input<HclBackground>(D.backgroundColor);
  readonly contentsPadding = input<HclPadding>(D.contentsPadding);
  readonly isHeaderFixed = input(D.isHeaderFixed);

  protected readonly String = String;

  protected readonly view = computed(() => {
    check('contentsWidth', this.contentsWidth(), HCL_CONTENTS_WIDTHS);
    check('backgroundColor', this.backgroundColor(), HCL_BACKGROUNDS, true);
    check('contentsPadding', this.contentsPadding(), HCL_PADDINGS);
    const background = this.backgroundColor();
    const hex = isAppianHex(background);
    return {
      background: hex ? 'custom' : background,
      dark: hex ? isDarkHex(background) : HCL_DARK_BACKGROUNDS.includes(background),
      bg: hex ? background : null,
      contentsWidth: this.contentsWidth(),
      contentsPadding: this.contentsPadding(),
    };
  });
}
