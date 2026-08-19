import { CloudService } from './simulatedServices';
import { ExportFormat } from './exporters';
import { TemplateId } from './templates';

export interface ServiceConnection {
  connected: boolean;
  accountLabel: string;
  connectedAt: string | null;
  lastSyncedAt: string | null;
}

export type ConnectionMap = Record<CloudService, ServiceConnection>;

export type ExportDestination = 'download' | CloudService;

export interface ExportHistoryEntry {
  id: string;
  timestamp: string;
  templateId: TemplateId;
  templateName: string;
  format: ExportFormat;
  destination: ExportDestination;
  filename: string;
  recordCount: number;
  status: 'success' | 'failed';
}

export interface ScheduleConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  templateId: TemplateId;
  format: ExportFormat;
  destination: ExportDestination;
  createdAt: string;
  lastRunAt: string | null;
}

export const DEFAULT_CONNECTIONS: ConnectionMap = {
  googleSheets: { connected: false, accountLabel: '', connectedAt: null, lastSyncedAt: null },
  dropbox: { connected: false, accountLabel: '', connectedAt: null, lastSyncedAt: null },
  onedrive: { connected: false, accountLabel: '', connectedAt: null, lastSyncedAt: null },
  email: { connected: false, accountLabel: '', connectedAt: null, lastSyncedAt: null },
};

export const DEFAULT_SCHEDULE: ScheduleConfig = {
  enabled: false,
  frequency: 'weekly',
  templateId: 'monthlySummary',
  format: 'pdf',
  destination: 'download',
  createdAt: '',
  lastRunAt: null,
};
