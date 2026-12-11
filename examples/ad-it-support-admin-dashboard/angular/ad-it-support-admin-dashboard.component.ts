import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, output, signal } from '@angular/core';
import { APPIAN_LINK_RESOLVER, type AppianLinkClick, type AppianResolvedLink } from '../../../interface_components/shared/angular/appian-links';
import { AppianButtonArrayLayoutComponent, AppianButtonWidgetComponent } from '../../../interface_components/button-array-layout/angular/button-array-layout.component';
import { AppianCardLayoutComponent } from '../../../interface_components/card-layout/angular/card-layout.component';
import { AppianColumnLayoutComponent, AppianColumnsLayoutComponent } from '../../../interface_components/columns-layout/angular/columns-layout.component';
import { AppianGridFieldComponent } from '../../../interface_components/grid-field/angular/grid-field.component';
import type { GridColumn } from '../../../interface_components/grid-field/angular/grid-field.types';
import { AppianHeaderContentLayoutComponent } from '../../../interface_components/header-content-layout/angular/header-content-layout.component';
import { AppianRecordActionFieldComponent } from '../../../interface_components/record-action-field/angular/record-action-field.component';
import type { RecordActionEvent, RecordActionItem } from '../../../interface_components/record-action-field/angular/record-action-field.types';
import { AppianRichTextDisplayFieldComponent } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.component';
import { richTextIcon, richTextItem, type RichTextValue } from '../../../interface_components/rich-text-display-field/angular/rich-text-display-field.types';
import { AppianSectionLayoutComponent } from '../../../interface_components/section-layout/angular/section-layout.component';
import { AppianSideBySideItemComponent, AppianSideBySideLayoutComponent } from '../../../interface_components/side-by-side-layout/angular/side-by-side-layout.component';
import { AppianStampFieldComponent } from '../../../interface_components/stamp-field/angular/stamp-field.component';
import { AppianTagFieldComponent } from '../../../interface_components/tag-field/angular/tag-field.component';
import type { TagItem } from '../../../interface_components/tag-field/angular/tag-field.types';

export interface AdAlert { userFullName: string; label: string; message: string; timestamp: string }
export interface AdTask { assignedDate: string; assignees: string; label: string }
export interface AdRequest { requestId: number; employee: string | null; requestType: string; priority: string; status: string }

const ALERTS: readonly AdAlert[] = [
  { userFullName: 'IT Support', label: 'High Priority Request', message: 'Urgent hardware request requires immediate attention', timestamp: '10/01/2026 01:19:11 PM EST' },
  { userFullName: 'System', label: 'Inventory Alert', message: 'MacBook Pro inventory is running low', timestamp: '10/06/2026 06:58:05 PM EST' },
];
const TASKS: readonly AdTask[] = [
  { assignedDate: '09/30/2026 10:40:06 PM EST', assignees: 'IT Support Team', label: 'Process laptop request for John Smith' },
  { assignedDate: '09/29/2026 11:33:09 AM EST', assignees: 'Admin Team', label: 'Update catalog availability status' },
];
// Mock AD Request records (the live employee usernames were empty).
const REQUESTS: readonly AdRequest[] = [
  { requestId: 1, employee: null, requestType: 'Software Installation', priority: 'Critical', status: 'Submitted' },
  { requestId: 2, employee: null, requestType: 'Incident Report', priority: 'Medium', status: 'Submitted' },
  { requestId: 3, employee: null, requestType: 'Incident Report', priority: 'Critical', status: 'Resolved' },
  { requestId: 4, employee: null, requestType: 'Service Request', priority: 'High', status: 'Cancelled' },
  { requestId: 5, employee: null, requestType: 'Hardware Request', priority: 'Low', status: 'Resolved' },
];
const LINKS = [
  { icon: 'phone', label: 'Vendor Contacts' },
  { icon: 'file-text', label: 'Procurement Guidelines' },
  { icon: 'clipboard', label: 'Inventory Management' },
];
// a!isPageWidth({"TABLET_LANDSCAPE", "DESKTOP_NARROW"}) -> 769–1280px (library breakpoints).
const NARROW_QUERY = '(min-width: 769px) and (max-width: 1280px)';

/**
 * Angular conversion of the Appian interface AD_ITSupportAdminDashboard
 * (019af7a5-5b49-4002-b06c-2d475df7aff8, version 2) and its card rules AD_CMPT_LandingPageAlertCard /
 * AD_CMPT_LandingPageTaskCard, built only from the Style library. Same interface as
 * ../ad-it-support-admin-dashboard.js; record data and the record action are mocked.
 */
@Component({
  selector: 'app-ad-it-support-admin-dashboard',
  standalone: true,
  imports: [
    AppianHeaderContentLayoutComponent, AppianCardLayoutComponent, AppianColumnsLayoutComponent, AppianColumnLayoutComponent,
    AppianSectionLayoutComponent, AppianSideBySideLayoutComponent, AppianSideBySideItemComponent,
    AppianButtonArrayLayoutComponent, AppianButtonWidgetComponent, AppianRichTextDisplayFieldComponent,
    AppianStampFieldComponent, AppianTagFieldComponent, AppianRecordActionFieldComponent, AppianGridFieldComponent,
  ],
  providers: [
    { provide: APPIAN_LINK_RESOLVER, useValue: (link: AppianResolvedLink) => `#ad-request/${encodeURIComponent(String(link['identifier']))}` },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-header-content-layout backgroundColor="#fbfbfb">
      <appian-card-layout hclHeader padding="STANDARD" marginBelow="NONE" [showBorder]="false" [style]="'#2A3445'">
        <appian-side-by-side-layout alignVertical="TOP">
          <appian-side-by-side-item width="MINIMIZE">
            <appian-rich-text-display-field labelPosition="COLLAPSED" marginBelow="NONE" align="LEFT" [value]="title" />
          </appian-side-by-side-item>
        </appian-side-by-side-layout>
        <appian-button-array-layout>
          <appian-button-widget label="Start" value="startProcess" (clicked)="start.emit()" />
        </appian-button-array-layout>
      </appian-card-layout>

      <appian-columns-layout marginAbove="STANDARD" [stackWhen]="['TABLET_PORTRAIT', 'PHONE']">
        <appian-column-layout [width]="sideWidth()">
          <appian-section-layout labelSize="MEDIUM" labelColor="STANDARD" labelHeadingTag="H2" marginBelow="STANDARD">
            <appian-side-by-side-layout alignVertical="MIDDLE">
              <appian-side-by-side-item width="MINIMIZE">
                <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="alertsHeading" />
              </appian-side-by-side-item>
              <appian-side-by-side-item width="MINIMIZE">
                <appian-tag-field labelPosition="COLLAPSED" size="SMALL" [tags]="alertTags" />
              </appian-side-by-side-item>
            </appian-side-by-side-layout>
            @for (card of alertCards; track card.link.label) {
              <!-- rule!AD_CMPT_LandingPageAlertCard -->
              <appian-card-layout shape="SEMI_ROUNDED" marginBelow="STANDARD" [link]="card.link" (linkClick)="cardLink.emit($event)">
                <appian-side-by-side-layout alignVertical="TOP">
                  <appian-side-by-side-item width="MINIMIZE">
                    <appian-stamp-field icon="BELL" backgroundColor="ACCENT" size="TINY" />
                  </appian-side-by-side-item>
                  <appian-side-by-side-item>
                    <appian-rich-text-display-field [value]="card.text" />
                  </appian-side-by-side-item>
                </appian-side-by-side-layout>
              </appian-card-layout>
            }
          </appian-section-layout>
          <appian-section-layout labelSize="MEDIUM" labelColor="STANDARD" labelHeadingTag="H2" marginBelow="STANDARD">
            <appian-side-by-side-layout alignVertical="MIDDLE">
              <appian-side-by-side-item width="MINIMIZE">
                <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="tasksHeading" />
              </appian-side-by-side-item>
              <appian-side-by-side-item width="MINIMIZE">
                <appian-tag-field labelPosition="COLLAPSED" size="SMALL" [tags]="taskTags" />
              </appian-side-by-side-item>
            </appian-side-by-side-layout>
            @for (card of taskCards; track card.link.label) {
              <!-- rule!AD_CMPT_LandingPageTaskCard -->
              <appian-card-layout shape="SEMI_ROUNDED" marginBelow="STANDARD" [link]="card.link" (linkClick)="cardLink.emit($event)">
                <appian-rich-text-display-field labelPosition="COLLAPSED" marginBelow="NONE" [preventWrapping]="true" [value]="card.title" />
                <appian-side-by-side-layout alignVertical="MIDDLE">
                  <appian-side-by-side-item>
                    <appian-rich-text-display-field labelPosition="COLLAPSED" [preventWrapping]="true" [value]="card.assignees" />
                  </appian-side-by-side-item>
                  <appian-side-by-side-item width="MINIMIZE">
                    <appian-rich-text-display-field labelPosition="COLLAPSED" [value]="card.date" />
                  </appian-side-by-side-item>
                </appian-side-by-side-layout>
              </appian-card-layout>
            }
          </appian-section-layout>
        </appian-column-layout>

        <appian-column-layout width="AUTO">
          <appian-section-layout label="Pending Requests" labelSize="MEDIUM" labelColor="STANDARD" labelHeadingTag="H2" marginBelow="STANDARD">
            <appian-card-layout shape="SEMI_ROUNDED" padding="LESS" marginBelow="STANDARD" [showBorder]="true" [style]="'NONE'">
              <appian-grid-field labelPosition="ABOVE" [data]="requests" [columns]="gridColumns"
                                 [initialSorts]="[{ field: 'requestId', ascending: true }]" [pageSize]="5" [rowHeader]="1"
                                 [showSearchBox]="true" [showRefreshButton]="true" searchPlaceholder="Search AD Requests"
                                 borderStyle="LIGHT" [shadeAlternateRows]="false" pagingControls="ROW_COUNT"
                                 (search)="search.emit($event)" (refresh)="refresh.emit()" />
            </appian-card-layout>
          </appian-section-layout>
        </appian-column-layout>

        <appian-column-layout [width]="sideWidth()">
          <appian-section-layout label="Quick Action" labelSize="MEDIUM" labelColor="STANDARD" labelHeadingTag="H2" marginBelow="STANDARD">
            <appian-record-action-field [actions]="recordActions" style="SIDEBAR" display="LABEL_AND_ICON" align="CENTER"
                                        (action)="recordAction.emit($event)" />
          </appian-section-layout>
          <appian-section-layout label="Quick Links" labelSize="MEDIUM" labelColor="STANDARD" labelHeadingTag="H2" marginBelow="STANDARD">
            @for (link of quickLinks; track $index) {
              <appian-rich-text-display-field labelPosition="COLLAPSED" marginBelow="NONE" align="LEFT" [value]="link" />
            }
          </appian-section-layout>
        </appian-column-layout>
      </appian-columns-layout>
    </appian-header-content-layout>
  `,
})
export class AdItSupportAdminDashboardComponent {
  /** Start button (the live button starts a process). */
  readonly start = output<void>();
  /** Alert or task card clicked (the live cards are dynamic links). */
  readonly cardLink = output<AppianLinkClick>();
  readonly recordAction = output<RecordActionEvent>();
  readonly search = output<string>();
  readonly refresh = output<void>();

  protected readonly requests = REQUESTS;
  protected readonly alertsHeading: RichTextValue = [richTextItem({ text: 'Alerts', style: 'STRONG', size: 'MEDIUM_PLUS' })];
  protected readonly tasksHeading: RichTextValue = [richTextItem({ text: 'Tasks', style: 'STRONG', size: 'MEDIUM_PLUS' })];
  protected readonly alertTags: TagItem[] = [{ text: ALERTS.length, backgroundColor: 'NEGATIVE' }];
  protected readonly taskTags: TagItem[] = [{ text: TASKS.length, backgroundColor: 'NEGATIVE' }];
  protected readonly alertCards = ALERTS.map((alert) => ({
    link: { type: 'dynamicLink' as const, label: alert.label, value: alert },
    text: [
      richTextItem({ text: alert.userFullName, style: 'STRONG' }),
      richTextItem({ text: ` ${alert.message}` }),
      '\n',
      richTextItem({ text: alert.timestamp, color: 'SECONDARY' }),
    ] as RichTextValue,
  }));
  protected readonly taskCards = TASKS.map((task) => ({
    link: { type: 'dynamicLink' as const, label: task.label, value: task },
    title: [richTextItem({ text: task.label, color: 'ACCENT', style: 'STRONG' })] as RichTextValue,
    assignees: [richTextIcon({ icon: 'hand-o-right', color: 'SECONDARY', size: 'SMALL' }), ' ', richTextItem({ text: task.assignees, size: 'SMALL' })] as RichTextValue,
    date: [richTextItem({ text: task.assignedDate, color: 'SECONDARY', size: 'SMALL' })] as RichTextValue,
  }));
  protected readonly title: RichTextValue = [richTextItem({ text: 'IT Support Admin Dashboard', size: 'MEDIUM_PLUS' })];
  protected readonly recordActions: RecordActionItem[] = [{ action: 'newCatalogItem', label: 'New Catalog Item', icon: 'plus' }];
  protected readonly quickLinks: RichTextValue[] = LINKS.map((link) => [
    richTextItem({ text: [richTextIcon({ icon: link.icon, color: 'ACCENT' }), ' ', link.label], color: 'ACCENT' }),
  ]);
  protected readonly gridColumns: GridColumn<AdRequest>[] = [
    { label: 'Request ID', sortField: 'requestId', value: (row, identifier) => ({ type: 'recordLink', label: String(row.requestId), recordType: 'AD Request', identifier }) },
    { label: 'Employee', sortField: 'employee', value: (row) => row.employee ?? '' },
    { label: 'Request Type', sortField: 'requestType', value: (row) => row.requestType },
    { label: 'Priority', sortField: 'priority', value: (row) => row.priority },
    { label: 'Status', sortField: 'status', value: (row) => row.status },
  ];

  private readonly narrow = signal(false);
  protected readonly sideWidth = computed(() => (this.narrow() ? 'NARROW' : 'NARROW_PLUS'));

  constructor() {
    if (typeof matchMedia === 'function') {
      const query = matchMedia(NARROW_QUERY);
      this.narrow.set(query.matches);
      const onChange = (event: MediaQueryListEvent) => this.narrow.set(event.matches);
      query.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
    }
  }
}
