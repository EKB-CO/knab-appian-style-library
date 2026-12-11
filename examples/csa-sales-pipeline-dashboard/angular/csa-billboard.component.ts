/* custom: library component pending — component-creator blocked because:
   the component-creator agent (component-creator.md) was not found in .claude/agents/.
   Approximation: a full-width div with a CSS background-image and a dark semi-transparent
   bar overlay. Missing: animated transitions, a!columnOverlay / a!fullOverlay variants,
   full decorative overlayStyle palette beyond DARK, SAIL accessibility props. */

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Minimal stand-in for a!billboardLayout + a!barOverlay(style:"DARK").
 * Pass the background image URL as `backgroundImageUrl` and project the overlay
 * contents via <ng-content>.
 */
@Component({
  selector: 'csa-billboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="csa-billboard"
      [style.background-color]="backgroundColor()"
      [style.background-image]="backgroundImageUrl() ? 'url(' + backgroundImageUrl() + ')' : ''"
      [attr.data-height]="height()"
    >
      <div class="csa-bar-overlay">
        <ng-content />
      </div>
    </div>
  `,
  styles: [`
    .csa-billboard {
      position: relative;
      width: 100%;
      background-size: cover;
      background-position: center center;
      margin-bottom: 0;
    }
    .csa-billboard[data-height="SHORT"]      { min-height: 148px; }
    .csa-billboard[data-height="MEDIUM"]     { min-height: 240px; }
    .csa-billboard[data-height="TALL"]       { min-height: 400px; }
    .csa-bar-overlay {
      background: rgba(0, 0, 0, 0.60);
      padding: 16px 24px;
      /* Override rich-text color tokens so "STANDARD" text is legible on the dark overlay.
         CSS custom properties cascade through Angular's emulated encapsulation. */
      --rt-color-standard:  #ffffff;
      --rt-color-secondary: rgba(255, 255, 255, 0.72);
    }
  `],
})
export class CsaBillboardComponent {
  /** URL of the background image (a!webImage source). */
  readonly backgroundImageUrl = input<string>('');
  /** CSS fallback color when the image is unavailable. */
  readonly backgroundColor = input<string>('#2A3445');
  /** SHORT | MEDIUM | TALL */
  readonly height = input<string>('SHORT');
}
