import {
  ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal,
} from '@angular/core';
import {
  APPIAN_LINK_RESOLVER, type AppianResolvedLink,
} from '../../../interface_components/shared/angular/appian-links';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import {
  AppianColumnLayoutComponent, AppianColumnsLayoutComponent,
} from '../../../interface_components/columns-layout/angular/columns-layout.component';
import { AppianGridFieldComponent } from '../../../interface_components/grid-field/angular/grid-field.component';
import type { GridColumn } from '../../../interface_components/grid-field/angular/grid-field.types';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import {
  richTextIcon, richTextItem, type RichTextValue,
} from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';
import { AppianSectionLayoutComponent } from '../../../interface_components/section-layout/angular/section-layout.component';
import {
  AppianSideBySideItemComponent, AppianSideBySideLayoutComponent,
} from '../../../interface_components/side-by-side-layout/angular/side-by-side-layout.component';
import { AppianStampFieldComponent } from '../../../interface_components/stamp-field/angular/stamp-field.component';
import { AppianTagFieldComponent } from '../../../interface_components/tag-field/angular/tag-field.component';
import type { TagItem } from '../../../interface_components/tag-field/angular/tag-field.types';
import { AppianBillboardLayoutComponent } from '../../../interface_components/billboard-layout/angular/billboard-layout.component';
import { AppianImageFieldComponent } from '../../../interface_components/image-field/angular/image-field.component';
import type { ImageFieldWebImage } from '../../../interface_components/image-field/angular/image-field.types';
import {
  CsaCmptLandingPageAlertCardComponent, type CsaAlert,
} from '../../csa-cmpt-landing-page-alert-card/angular/csa-cmpt-landing-page-alert-card.component';
import { EscCsaAllRecordsPageComponent } from '../../esc-csa-all-records-page/angular/esc-csa-all-records-page.component';
import {
  CsaCmptLandingPageTaskCardComponent, type CsaTask,
} from '../../csa-cmpt-landing-page-task-card/angular/csa-cmpt-landing-page-task-card.component';

// ── Data interfaces ──────────────────────────────────────────────────────────

// CsaAlert and CsaTask are defined in their respective interface rules; re-export for consumers.
export type { CsaAlert };
export type { CsaTask };
export interface CsaLink  { icon: string; stampColor: string; label: string; subtitle: string }
export interface CsaKpi   { icon: string; label: string; value: string; color: string }
/** Mocked CSA Lead record (live data: recordType!{1475abc4-...}CSA Lead). */
export interface CsaLead  { leadId: string; firstName: string; company: string; status: string; score: number }

// ── Static mock data ─────────────────────────────────────────────────────────

const ALERTS: readonly CsaAlert[] = [
  { userFullName: 'John Doe',     label: 'New Lead Assignment', message: 'You have been assigned a new lead from Tech Solutions Inc.',  timestamp: '09/27/2026 01:32:10 AM EST' },
  { userFullName: 'Jane Smith',   label: 'Follow-up Required',  message: 'Lead ABC Corp requires immediate follow-up',                   timestamp: '09/16/2026 09:06:55 PM EST' },
  { userFullName: 'Amanda Brown', label: 'New Lead Assignment', message: 'You have been assigned a new lead from Tech Solutions Inc.',  timestamp: '09/29/2026 01:32:10 AM EST' },
  { userFullName: 'Adam Solomon', label: 'Follow-up Required',  message: 'Lead MM Corp requires immediate follow-up',                    timestamp: '10/15/2026 09:06:55 PM EST' },
];

const TASKS: readonly CsaTask[] = [
  { assignedDate: '09/26/2026 03:37:37 AM EST', assignees: 'John Doe',       label: 'Follow up with Tech Solutions Inc.'            },
  { assignedDate: '10/01/2026 08:51:42 PM EST', assignees: 'Jane Smith',     label: 'Send proposal to Global Innovations'            },
  { assignedDate: '10/05/2026 10:15:00 AM EST', assignees: 'Michael Brown',  label: 'Schedule discovery call with Apex Corp'         },
  { assignedDate: '10/10/2026 01:20:30 PM EST', assignees: 'Emily Davis',    label: 'Review contract terms for Vertex LLC'           },
  { assignedDate: '10/14/2026 04:45:10 PM EST', assignees: 'John Doe',       label: 'Prepare demo presentation for Nexus Systems'    },
  { assignedDate: '10/18/2026 09:10:55 AM EST', assignees: 'Jane Smith',     label: 'Send pricing options to Quantum Industries'     },
  { assignedDate: '10/22/2026 11:30:00 AM EST', assignees: 'Michael Brown',  label: 'Finalize onboarding steps for Pinnacle Group'   },
];

const LINKS: readonly CsaLink[] = [
  { icon: 'BOOK',        stampColor: '#1F6F8B', label: 'Sales Playbook',    subtitle: 'Talk tracks & discovery tips'    },
  { icon: 'FILE-PDF-O',  stampColor: '#C45C26', label: 'Pricing Guide',     subtitle: 'Packages & discount bands'       },
  { icon: 'LINE-CHART',  stampColor: '#2A3445', label: 'Pipeline Report',   subtitle: 'Weekly conversion view'          },
  { icon: 'USERS',       stampColor: '#3D5A5B', label: 'Team Directory',    subtitle: 'Owners & specialists'            },
];

// Mock CSA Lead records (live: a!recordData on recordType!{1475abc4-6bec-4d8f-bdb5-d4ef7edee90f}CSA Lead).
const LEADS: readonly CsaLead[] = [
  { leadId: 'CSA-001', firstName: 'James',    company: 'Tech Solutions Inc.',  status: 'New',        score: 85 },
  { leadId: 'CSA-002', firstName: 'Maria',    company: 'Global Innovations',   status: 'Contacted',  score: 72 },
  { leadId: 'CSA-003', firstName: 'Robert',   company: 'Apex Corp',            status: 'Qualified',  score: 91 },
  { leadId: 'CSA-004', firstName: 'Susan',    company: 'Vertex LLC',           status: 'Proposal',   score: 68 },
  { leadId: 'CSA-005', firstName: 'Daniel',   company: 'Nexus Systems',        status: 'New',        score: 55 },
  { leadId: 'CSA-006', firstName: 'Angela',   company: 'Quantum Industries',   status: 'Contacted',  score: 79 },
  { leadId: 'CSA-007', firstName: 'Kevin',    company: 'Pinnacle Group',       status: 'Closed Won', score: 95 },
];

// KPI base data (Alerts and My Tasks counts derive from arrays above).
const KPI_BASE: readonly CsaKpi[] = [
  { icon: 'USER-PLUS',       label: 'Open Leads', value: '15',                        color: '#1F6F8B' },
  { icon: 'BRIEFCASE',       label: 'Prospects',  value: '15',                        color: '#2A3445' },
  { icon: 'BELL',            label: 'Alerts',     value: String(ALERTS.length),       color: '#C45C26' },
  { icon: 'CHECK-SQUARE-O',  label: 'My Tasks',   value: String(TASKS.length),        color: '#3D5A5B' },
];

// a!isPageWidth({"TABLET_LANDSCAPE", "DESKTOP_NARROW"}) → 769–1280 px (see manifest breakpoints).
const NARROW_QUERY = '(min-width: 769px) and (max-width: 1280px)';

// ── Derived display data ─────────────────────────────────────────────────────

interface KpiCard extends CsaKpi { richValue: RichTextValue }
interface LinkCard  extends CsaLink  { richValue: RichTextValue }

function makeKpiCards(kpis: readonly CsaKpi[]): readonly KpiCard[] {
  return kpis.map((kpi) => ({
    ...kpi,
    richValue: [
      richTextItem({ text: kpi.value, size: 'MEDIUM_PLUS', style: 'STRONG', color: 'STANDARD' }),
      '\n',
      richTextItem({ text: kpi.label + '   ' }),
    ] as RichTextValue,
  }));
}

function makeLinkCards(links: readonly CsaLink[]): readonly LinkCard[] {
  return links.map((link) => ({
    ...link,
    richValue: [
      richTextItem({ text: link.label,    style: 'STRONG', size: 'MEDIUM' }),
      '\n',
      richTextItem({ text: link.subtitle, color: 'SECONDARY', size: 'SMALL' }),
    ] as RichTextValue,
  }));
}

/**
 * Angular conversion of the Appian SAIL interface (CSA Sales Pipeline Dashboard).
 *
 * Library components used: appian-billboard-layout, appian-image-field, appian-columns-layout,
 * appian-column-layout, appian-section-layout, appian-side-by-side-layout, appian-side-by-side-item,
 * appian-card-layout, appian-rich-text-display-field, appian-stamp-field, appian-tag-field,
 * appian-grid-field.
 *
 * Note: a!barOverlay(style:"DARK") has no separate library component; the dark bar is provided
 * by a .csa-bar-overlay wrapper div projected into appian-billboard-layout's ng-content.
 *
 * Intentionally disabled (commented out in source SAIL):
 *   - rule!CSA_CMPT_LandingPageTaskCard (task cards body)
 *   - rule!ESC_CSAAllRecordsPage (All CSA Records card body)
 *
 * Record data (a!gridField data) is mocked; live queries need a backend REST endpoint.
 */
@Component({
  selector: 'app-csa-sales-pipeline-dashboard',
  standalone: true,
  imports: [
    AppianBillboardLayoutComponent,
    AppianImageFieldComponent,
    CsaCmptLandingPageAlertCardComponent,
    CsaCmptLandingPageTaskCardComponent,
    EscCsaAllRecordsPageComponent,
    AppianCardLayoutComponent,
    AppianColumnsLayoutComponent, AppianColumnLayoutComponent,
    AppianSectionLayoutComponent,
    AppianSideBySideLayoutComponent, AppianSideBySideItemComponent,
    AppianRichTextDisplayFieldComponent,
    AppianStampFieldComponent,
    AppianTagFieldComponent,
    AppianGridFieldComponent,
  ],
  providers: [
    // APPIAN_LINK_RESOLVER: maps recordLink identifiers to in-app routes for the grid.
    {
      provide: APPIAN_LINK_RESOLVER,
      useValue: (link: AppianResolvedLink) =>
        `#csa-lead/${encodeURIComponent(String(link['identifier']))}`,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    /* a!barOverlay(style:"DARK") approximation: dark semi-transparent bar over the billboard. */
    .csa-bar-overlay {
      background: rgba(0, 0, 0, 0.60);
      padding: 16px 24px;
      --rt-color-standard:  #ffffff;
      --rt-color-secondary: rgba(255, 255, 255, 0.72);
    }
  `],
  template: `
    <!-- ── Billboard (appian-billboard-layout) ── -->
    <appian-billboard-layout
      [backgroundMedia]="'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=80'"
      backgroundColor="#2A3445"
      height="SHORT"
      marginBelow="NONE"
    >
      <!-- a!barOverlay(style:"DARK") — no library component; dark bar via wrapper div -->
      <div class="csa-bar-overlay">
      <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="NONE">
        <!-- App title + subtitle -->
        <appian-side-by-side-item>
          <appian-rich-text-display-field labelPosition="COLLAPSED" marginBelow="NONE" [value]="billboardTitle" />
        </appian-side-by-side-item>

        <!-- KPI pairs: stamp + count/label (a!forEach inlined with @for) -->
        @for (kpi of kpiCards; track kpi.label) {
          <appian-side-by-side-item width="MINIMIZE">
            <appian-stamp-field
              [icon]="kpi.icon"
              [backgroundColor]="kpi.color"
              size="MEDIUM"
            />
          </appian-side-by-side-item>
          <appian-side-by-side-item width="MINIMIZE">
            <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="kpi.richValue" />
          </appian-side-by-side-item>
        }
      </appian-side-by-side-layout>
      </div>
    </appian-billboard-layout>

    <!-- ── Three-column layout ── -->
    <appian-columns-layout marginAbove="STANDARD" [stackWhen]="['TABLET_PORTRAIT', 'PHONE']">

      <!-- ── Left column: Alerts + Tasks ── -->
      <appian-column-layout [width]="sideWidth()">

        <!-- Alerts section -->
        <appian-section-layout marginAbove="NONE" marginBelow="STANDARD">
          <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="STANDARD">
            <appian-side-by-side-item width="MINIMIZE">
              <appian-stamp-field icon="BELL" backgroundColor="#C45C26" size="EXTRA_TINY" />
            </appian-side-by-side-item>
            <appian-side-by-side-item width="MINIMIZE">
              <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="alertsHeading" />
            </appian-side-by-side-item>
            <appian-side-by-side-item width="MINIMIZE">
              <appian-tag-field labelPosition="COLLAPSED" [tags]="alertTags" size="SMALL" />
            </appian-side-by-side-item>
          </appian-side-by-side-layout>

          <!-- rule!CSA_CMPT_LandingPageAlertCard → CsaAlertCardComponent -->
          @for (alert of alerts; track alert.label) {
            <csa-cmpt-landing-page-alert-card [alert]="alert" />
          }
        </appian-section-layout>

        <!-- Tasks section — task cards disabled (rule!CSA_CMPT_LandingPageTaskCard commented out in source) -->
        <appian-section-layout marginBelow="STANDARD">
          <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="STANDARD">
            <appian-side-by-side-item width="MINIMIZE">
              <appian-stamp-field icon="CHECK-SQUARE-O" backgroundColor="#2A3445" size="TINY" />
            </appian-side-by-side-item>
            <appian-side-by-side-item width="MINIMIZE">
              <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="tasksHeading" />
            </appian-side-by-side-item>
            <appian-side-by-side-item width="MINIMIZE">
              <appian-tag-field labelPosition="COLLAPSED" [tags]="taskTags" size="SMALL" />
            </appian-side-by-side-item>
          </appian-side-by-side-layout>
          <!-- rule!CSA_CMPT_LandingPageTaskCard → CsaCmptLandingPageTaskCardComponent -->
          @for (task of tasks; track task.label) {
            <csa-cmpt-landing-page-task-card [task]="task" />
          }
        </appian-section-layout>

      </appian-column-layout>

      <!-- ── Centre column: Recent Leads + All CSA Records ── -->
      <appian-column-layout width="AUTO">

        <!-- Recent Leads section -->
        <appian-section-layout marginBelow="STANDARD">
          <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="STANDARD">
            <appian-side-by-side-item width="MINIMIZE">
              <appian-stamp-field icon="USERS" backgroundColor="#1F6F8B" size="EXTRA_TINY" />
            </appian-side-by-side-item>
            <appian-side-by-side-item>
              <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="recentLeadsHeading" />
            </appian-side-by-side-item>
          </appian-side-by-side-layout>

          <appian-card-layout
            shape="SEMI_ROUNDED"
            padding="LESS"
            marginBelow="STANDARD"
            [showBorder]="true"
            [style]="'#FFFFFF'"
            decorativeBarPosition="START"
            decorativeBarColor="#1F6F8B"
          >
            <appian-image-field
              labelPosition="COLLAPSED"
              [images]="leadsImage"
              size="LARGE"
              [isThumbnail]="false"
            />

            <!-- a!gridField — record data mocked; live queries need a backend -->
            <appian-grid-field
              labelPosition="COLLAPSED"
              [data]="leads"
              [columns]="gridColumns"
              [pageSize]="5"
              [rowHeader]="1"
              [showSearchBox]="true"
              [showRefreshButton]="true"
              borderStyle="LIGHT"
              [shadeAlternateRows]="true"
              pagingControls="ROW_COUNT"
              searchPlaceholder="Search CSA Leads"
              (search)="search.emit($event)"
              (refresh)="refresh.emit()"
            />
          </appian-card-layout>
        </appian-section-layout>

        <!-- All CSA Records section — card body disabled (rule!ESC_CSAAllRecordsPage commented out in source) -->
        <appian-section-layout marginBelow="STANDARD">
          <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="STANDARD">
            <appian-side-by-side-item width="MINIMIZE">
              <appian-stamp-field icon="DATABASE" backgroundColor="#3D5A5B" size="TINY" />
            </appian-side-by-side-item>
            <appian-side-by-side-item>
              <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="allRecordsHeading" />
            </appian-side-by-side-item>
          </appian-side-by-side-layout>
          <!-- rule!ESC_CSAAllRecordsPage() -->
          <appian-card-layout
            shape="SEMI_ROUNDED"
            padding="STANDARD"
            [showBorder]="true"
            [style]="'#FFFFFF'"
            decorativeBarPosition="START"
            decorativeBarColor="#3D5A5B"
          >
            <esc-csa-all-records-page />
          </appian-card-layout>
        </appian-section-layout>

      </appian-column-layout>

      <!-- ── Right column: Quick Links + team focus card ── -->
      <appian-column-layout [width]="sideWidth()">

        <!-- Quick Links section -->
        <appian-section-layout marginBelow="STANDARD">
          <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD" marginBelow="STANDARD">
            <appian-side-by-side-item width="MINIMIZE">
              <appian-stamp-field icon="BOLT" backgroundColor="#F4A261" size="EXTRA_TINY" />
            </appian-side-by-side-item>
            <appian-side-by-side-item>
              <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="quickLinksHeading" />
            </appian-side-by-side-item>
          </appian-side-by-side-layout>

          <!-- a!forEach(items: local!links, ...) inlined with @for -->
          @for (link of quickLinkCards; track link.label) {
            <appian-card-layout
              shape="SEMI_ROUNDED"
              padding="STANDARD"
              marginBelow="LESS"
              [showBorder]="true"
              [style]="'#FFFFFF'"
            >
              <appian-side-by-side-layout alignVertical="MIDDLE" spacing="STANDARD">
                <appian-side-by-side-item width="MINIMIZE">
                  <appian-stamp-field [icon]="link.icon" [backgroundColor]="link.stampColor" size="SMALL" />
                </appian-side-by-side-item>
                <appian-side-by-side-item>
                  <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="link.richValue" />
                </appian-side-by-side-item>
              </appian-side-by-side-layout>
            </appian-card-layout>
          }
        </appian-section-layout>

        <!-- Team focus card -->
        <appian-card-layout
          shape="SEMI_ROUNDED"
          padding="STANDARD"
          [showBorder]="true"
          [style]="'#F7F5F2'"
          decorativeBarPosition="TOP"
          decorativeBarColor="#1F6F8B"
        >
          <appian-image-field
            labelPosition="COLLAPSED"
            [images]="focusImage"
            size="LARGE"
            [isThumbnail]="false"
          />
          <appian-rich-text-display-field labelPosition="COLLAPSED" marginAbove="STANDARD" [value]="teamFocusValue" />
        </appian-card-layout>

      </appian-column-layout>

    </appian-columns-layout>
  `,
})
export class CsaSalesPipelineDashboardComponent {
  /** Fires with the search string when the grid search runs. */
  readonly search  = output<string>();
  /** Fires when the grid refresh button is clicked. */
  readonly refresh = output<void>();

  // ── Static data exposed to template ────────────────────────────────────────

  protected readonly leads = LEADS;

  // a!webImage objects for the two a!imageField instances.
  protected readonly leadsImage: ImageFieldWebImage = {
    type: 'webImage',
    source: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&q=80',
    altText: 'Sales team collaborating',
  };
  protected readonly focusImage: ImageFieldWebImage = {
    type: 'webImage',
    source: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80',
    altText: 'Team planning session',
  };

  protected readonly kpiCards       = makeKpiCards(KPI_BASE);
  protected readonly alerts         = ALERTS;
  protected readonly tasks          = TASKS;
  protected readonly quickLinkCards = makeLinkCards(LINKS);

  protected readonly alertTags: TagItem[] = [{ text: ALERTS.length, backgroundColor: '#C45C26' }];
  protected readonly taskTags:  TagItem[] = [{ text: TASKS.length,  backgroundColor: '#2A3445' }];

  // ── Rich text values ────────────────────────────────────────────────────────

  protected readonly billboardTitle: RichTextValue = [
    richTextItem({
      text: [richTextIcon({ icon: 'line-chart', color: '#F4A261', size: 'MEDIUM_PLUS' }), '  Customer Service Auto'],
      color: '#F4A261',
      size: 'MEDIUM',
      style: 'STRONG',
    }),
    '\n',
    richTextItem({ text: 'Sales Pipeline',  color: '#FFFFFF', size: 'LARGE',  style: 'STRONG' }),
    '\n',
    richTextItem({ text: 'Track leads, prospects, and follow-ups in one place.', color: '#E8EEF2', size: 'MEDIUM' }),
  ];

  protected readonly alertsHeading: RichTextValue    = [richTextItem({ text: 'Alerts',           style: 'STRONG', size: 'MEDIUM_PLUS' })];
  protected readonly tasksHeading:  RichTextValue    = [richTextItem({ text: 'Tasks',            style: 'STRONG', size: 'MEDIUM_PLUS' })];
  protected readonly quickLinksHeading: RichTextValue = [richTextItem({ text: 'Quick Links',      style: 'STRONG', size: 'MEDIUM_PLUS' })];

  protected readonly recentLeadsHeading: RichTextValue = [
    richTextItem({ text: 'Recent Leads', style: 'STRONG', size: 'MEDIUM_PLUS' }),
    '\n',
    richTextItem({ text: 'Newest opportunities across your pipeline', color: 'SECONDARY', size: 'SMALL' }),
  ];

  protected readonly allRecordsHeading: RichTextValue = [
    richTextItem({ text: 'All CSA Records', style: 'STRONG', size: 'MEDIUM_PLUS' }),
    '\n',
    richTextItem({ text: 'Browse every record type from one place', color: 'SECONDARY', size: 'SMALL' }),
  ];

  protected readonly teamFocusValue: RichTextValue = [
    richTextItem({ text: "This week's focus", style: 'STRONG', size: 'MEDIUM' }),
    '\n',
    richTextItem({
      text: 'Prioritize follow-ups on high-score leads and move qualified prospects toward proposal.',
      color: 'SECONDARY',
      size: 'SMALL',
    }),
  ];

  // ── Grid columns (record fields resolved from UUID paths in source SAIL) ───

  protected readonly gridColumns: GridColumn<CsaLead>[] = [
    {
      label: 'Lead ID',
      sortField: 'leadId',
      // a!recordLink: resolved to #csa-lead/{identifier} via APPIAN_LINK_RESOLVER
      value: (row, identifier) => ({ type: 'recordLink', label: row.leadId, recordType: 'CSA Lead', identifier }),
    },
    { label: 'Name',    sortField: 'firstName', value: (row) => row.firstName },
    { label: 'Company', sortField: 'company',   value: (row) => row.company   },
    { label: 'Status',  sortField: 'status',    value: (row) => row.status    },
    { label: 'Score',   sortField: 'score',     value: (row) => String(row.score) },
  ];

  // ── Responsive column width ─────────────────────────────────────────────────
  // a!isPageWidth({"TABLET_LANDSCAPE", "DESKTOP_NARROW"}) → narrow side columns at 769–1280 px.

  private readonly narrow = signal(false);
  protected readonly sideWidth = computed(() => (this.narrow() ? 'NARROW' : 'NARROW_PLUS'));

  constructor() {
    if (typeof matchMedia === 'function') {
      const mql = matchMedia(NARROW_QUERY);
      this.narrow.set(mql.matches);
      const onChange = (e: MediaQueryListEvent) => this.narrow.set(e.matches);
      mql.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => mql.removeEventListener('change', onChange));
    }
  }
}
