import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { APPIAN_LINK_RESOLVER, type AppianLinkClick, type AppianResolvedLink } from '../../../interface_components/shared/angular/appian-links';
import { AppianGridFieldComponent } from '../../../interface_components/grid-field/angular/grid-field.component';
import type { GridColumn } from '../../../interface_components/grid-field/angular/grid-field.types';

// ── Data shapes ──────────────────────────────────────────────────────────────

export interface NzcEmployee {
  /** Matches NZC Employee.fields.guid used in the assignedTech filter. */
  guid: string;
  fullName: string;
}

/** Flat row shape (denormalised from the record-type relationship graph for client-side sorting). */
export interface NzcServiceRequest {
  id: number;
  title: string;
  createdOn: string;
  updatedOn: string | null;
  isComplete: boolean;
  daysSinceUpdate: number;
  /** Username stored in NZC Service Request.fields.assignedTech; null = unassigned. */
  assignedTech: string | null;
  installationId: string;
  // nzcRequestType relationship
  requestTypeIcon: string;
  requestTypeLabel: string;
  // nzcRequestStatus relationship
  statusIcon: string;
  statusColor: string;
  statusLabel: string;
  // deep customer relationship chain
  customerName: string | null;
  // nzcEquipment relationship
  equipmentModel: string | null;
  equipmentType: string | null;
  // nzcEquipmentInstallation relationship
  installationDate: string | null;
  // nzcTechnician relationship
  technicianId: number | null;
  technicianName: string | null;
}

// ── Constants (mocked) ───────────────────────────────────────────────────────

/**
 * cons!NZC_ORIGINAL_SERVICE_REQUEST_MAXIMUM_ID: requests at or below this ID are
 * pre-loaded test data whose "Assign Tech" action is intentionally locked.
 */
const NZC_ORIGINAL_REQUEST_MAX_ID = 3;

// ── Mock records ─────────────────────────────────────────────────────────────

const REQUESTS: readonly NzcServiceRequest[] = [
  {
    id: 1,
    title: 'Replace HVAC filter unit',
    createdOn: '09/15/2026',
    updatedOn: '10/01/2026',
    isComplete: true,
    daysSinceUpdate: 0,
    assignedTech: 'sarah.chen',
    installationId: 'INST-001',
    requestTypeIcon: 'wrench',
    requestTypeLabel: 'Maintenance',
    statusIcon: 'check-circle',
    statusColor: '#117c00',
    statusLabel: 'Resolved',
    customerName: 'Green Tower Corp',
    equipmentModel: 'Carrier 50XC',
    equipmentType: 'HVAC',
    installationDate: '03/15/2023',
    technicianId: 1,
    technicianName: 'Sarah Chen',
  },
  {
    id: 2,
    title: 'Boiler pressure drop diagnostic',
    createdOn: '09/22/2026',
    updatedOn: null,
    isComplete: false,
    daysSinceUpdate: 2,
    assignedTech: 'mike.torres',
    installationId: 'INST-002',
    requestTypeIcon: 'fire',
    requestTypeLabel: 'Repair',
    statusIcon: 'clock-o',
    statusColor: '#d97706',
    statusLabel: 'In Progress',
    customerName: 'Harbor View Hotel',
    equipmentModel: 'Viessmann Vitodens 200-W',
    equipmentType: 'Boiler',
    installationDate: '11/30/2021',
    technicianId: 2,
    technicianName: 'Mike Torres',
  },
  {
    id: 3,
    title: 'Solar panel inverter fault',
    createdOn: '10/02/2026',
    updatedOn: null,
    isComplete: false,
    daysSinceUpdate: 7,
    assignedTech: null,
    installationId: 'INST-003',
    requestTypeIcon: 'bolt',
    requestTypeLabel: 'Fault',
    statusIcon: 'exclamation-circle',
    statusColor: '#ae2e24',
    statusLabel: 'Submitted',
    customerName: 'Riverside Retail Centre',
    equipmentModel: 'SolarEdge SE5000H',
    equipmentType: 'Solar',
    installationDate: '06/01/2024',
    technicianId: null,
    technicianName: null,
  },
  {
    id: 4,
    title: 'Heat pump annual service',
    createdOn: '10/04/2026',
    updatedOn: null,
    isComplete: false,
    daysSinceUpdate: 0,
    assignedTech: 'sarah.chen',
    installationId: 'INST-004',
    requestTypeIcon: 'wrench',
    requestTypeLabel: 'Maintenance',
    statusIcon: 'clock-o',
    statusColor: '#d97706',
    statusLabel: 'In Progress',
    customerName: 'Peak Business Park',
    equipmentModel: 'Daikin Altherma 3H HT',
    equipmentType: 'Heat Pump',
    installationDate: '08/22/2022',
    technicianId: 1,
    technicianName: 'Sarah Chen',
  },
  {
    id: 5,
    title: 'Chiller compressor failure',
    createdOn: '10/05/2026',
    updatedOn: null,
    isComplete: false,
    daysSinceUpdate: 1,
    assignedTech: null,
    installationId: 'INST-005',
    requestTypeIcon: 'exclamation-triangle',
    requestTypeLabel: 'Emergency',
    statusIcon: 'exclamation-circle',
    statusColor: '#ae2e24',
    statusLabel: 'Submitted',
    customerName: 'City Centre Mall',
    equipmentModel: 'Trane CGAF 200',
    equipmentType: 'Chiller',
    installationDate: '02/14/2020',
    technicianId: null,
    technicianName: null,
  },
  {
    id: 6,
    title: 'Cooling tower cleaning & inspection',
    createdOn: '09/28/2026',
    updatedOn: '10/06/2026',
    isComplete: true,
    daysSinceUpdate: 4,
    assignedTech: 'mike.torres',
    installationId: 'INST-006',
    requestTypeIcon: 'search',
    requestTypeLabel: 'Inspection',
    statusIcon: 'check-circle',
    statusColor: '#117c00',
    statusLabel: 'Resolved',
    customerName: 'Waterfront Offices',
    equipmentModel: 'Evapco ATC-E 150',
    equipmentType: 'Cooling Tower',
    installationDate: '05/10/2019',
    technicianId: 2,
    technicianName: 'Mike Torres',
  },
];

// ── Component ────────────────────────────────────────────────────────────────

/**
 * Angular conversion of the Appian SAIL interface NZC Service Request grid
 * (a!gridField_24r3 with a!recordData source), built only from the Style library.
 * Same interface as ../nzc-service-request-grid.js; record data is mocked.
 *
 * Notes on the SAIL features that cannot be represented in the library grid:
 * - a!tagField in the UPDATED cell → plain recency text ("Today", "Yesterday", "X days ago")
 * - a!imageField (equipment type image) in the unnamed cell → equipment type text
 * - rule!NZC_UiComponent_UserPhoto in the TECHNICIAN cell → technician name text
 * - a!recordActionField in the TECHNICIAN cell → dynamicLink emitted via (linkClick)
 * - userFilters (server-side record-type filters) → not supported by the client-side grid
 * - refreshAfter: "RECORD_ACTION" → call refresh() externally after a record action
 */
@Component({
  selector: 'app-nzc-service-request-grid',
  standalone: true,
  imports: [AppianGridFieldComponent],
  providers: [
    {
      provide: APPIAN_LINK_RESOLVER,
      useValue: (link: AppianResolvedLink) =>
        `#nzc-service-request/${encodeURIComponent(String(link['identifier']))}`,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <appian-grid-field
      [data]="filteredData()"
      [columns]="gridColumns()"
      [pageSize]="pageSize()"
      [initialSorts]="[{ field: 'createdOn', ascending: false }]"
      borderStyle="LIGHT"
      [showSearchBox]="showSearchBox()"
      [showRefreshButton]="true"
      (linkClick)="linkClick.emit($event)"
      (search)="search.emit($event)"
      (refresh)="refresh.emit()"
    />
  `,
})
export class NzcServiceRequestGridComponent {
  /**
   * When set, the grid filters to this technician's requests (mirrors ri!technician) and hides
   * the INSTALLATION, TECHNICIAN and equipment-image columns.
   */
  readonly technician = input<NzcEmployee | null>(null);

  /**
   * Fires for all dynamic link activations. The Assign Tech action fires with
   * value: { action: 'assignTech', identifier: <row identifier> }.
   */
  readonly linkClick = output<AppianLinkClick>();
  readonly search = output<string>();
  readonly refresh = output<void>();

  // a!recordData filter: assignedTech = ri!technician.guid (when technician is set)
  protected readonly filteredData = computed(() => {
    const tech = this.technician();
    if (!tech) return REQUESTS;
    return REQUESTS.filter((r) => r.assignedTech === tech.guid);
  });

  // pageSize: 20 without technician, 5 with technician
  protected readonly pageSize = computed(() => (this.technician() == null ? 20 : 5));
  // showSearchBox: only when no technician filter
  protected readonly showSearchBox = computed(() => this.technician() == null);

  protected readonly gridColumns = computed<GridColumn<NzcServiceRequest>[]>(() => {
    const hasTech = this.technician() != null;
    return [
      {
        // REQUEST: type label + title (record link) + customer name + created date
        // SAIL: a!richTextDisplayField with icon, title link, users icon, customer, calendar icon, date
        label: 'REQUEST',
        sortField: 'createdOn',
        width: 'MEDIUM_PLUS',
        value: (row, identifier) => [
          {
            type: 'recordLink' as const,
            label: `${row.requestTypeLabel}  ${row.title}`,
            recordType: 'NZC Service Request',
            identifier,
          },
          `  —  ${row.customerName ?? ''}  ·  ${row.createdOn}`,
        ],
      },
      {
        // Equipment type column (SAIL: a!imageField with document image from NZC_MatchEquipmentTypeToImage)
        // Library grid cannot render document images in cells; showing equipment type text instead.
        label: '',
        showWhen: !hasTech,
        width: 'NARROW',
        value: (row) => row.equipmentType ?? '',
      },
      {
        // INSTALLATION: equipment model + installation date
        label: 'INSTALLATION',
        sortField: 'installationId',
        showWhen: !hasTech,
        width: 'MEDIUM',
        value: (row) =>
          `${row.equipmentModel ?? ''}  ·  In service since ${row.installationDate ?? ''}`,
      },
      {
        // TECHNICIAN: name if assigned; dynamicLink "Assign Tech" if unassigned and not locked;
        // plain text "(locked)" if pre-loaded test data (id ≤ NZC_ORIGINAL_REQUEST_MAX_ID)
        // SAIL: rule!NZC_UiComponent_UserPhoto or a!recordActionField(assignTech) or disabled button
        label: 'TECHNICIAN',
        showWhen: !hasTech,
        width: 'NARROW_PLUS',
        align: 'CENTER',
        value: (row, identifier) => {
          if (row.assignedTech) return row.technicianName ?? row.assignedTech;
          if (row.id <= NZC_ORIGINAL_REQUEST_MAX_ID) return 'Assign Tech (locked)';
          return {
            type: 'dynamicLink' as const,
            label: 'Assign Tech',
            value: { action: 'assignTech', identifier },
          };
        },
      },
      {
        // STATUS: status label text
        // SAIL: a!richTextItem with icon (statusIcon) + color (statusColor) + label
        // Icon colour from the status record cannot be applied to library grid cell text.
        label: 'STATUS',
        sortField: 'statusLabel',
        width: hasTech ? 'NARROW' : 'NARROW_PLUS',
        value: (row) => row.statusLabel,
      },
      {
        // UPDATED: formatted date for completed requests; recency text for open requests
        // SAIL: a!richTextDisplayField (complete) or a!tagField with NZC_SERVICE_REQUEST_COLORS (open)
        // Colour-coded tags cannot be embedded in library grid cells; recency is shown as plain text.
        label: 'UPDATED',
        sortField: 'updatedOn',
        width: 'NARROW_PLUS',
        align: 'CENTER',
        value: (row) => {
          if (row.isComplete) return row.updatedOn ?? row.createdOn;
          const d = row.daysSinceUpdate;
          if (d < 1) return 'Today';
          if (d === 1) return 'Yesterday';
          return `${d} days ago`;
        },
      },
    ];
  });
}
