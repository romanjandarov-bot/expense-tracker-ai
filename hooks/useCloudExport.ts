'use client';

import { useCallback, useMemo, useState } from 'react';
import { Expense } from '@/lib/types';
import { useLocalStorage } from './useLocalStorage';
import { EXPORT_TEMPLATES, TemplateId, getTemplate } from '@/lib/cloudExport/templates';
import { ExportFormat, buildExportBlob, downloadBlob } from '@/lib/cloudExport/exporters';
import {
  CloudService,
  SERVICE_META,
  simulateConnect,
  simulateDeliver,
  simulateDisconnect,
  simulateEmailSend,
} from '@/lib/cloudExport/simulatedServices';
import { ShareLink, createShareLink } from '@/lib/cloudExport/shareLink';
import {
  ConnectionMap,
  DEFAULT_CONNECTIONS,
  DEFAULT_SCHEDULE,
  ExportDestination,
  ExportHistoryEntry,
  ScheduleConfig,
} from '@/lib/cloudExport/types';

const STORAGE_PREFIX = 'expense-tracker:cloud';

function sanitizeFilename(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9-_ ]/g, '').replace(/\s+/g, '-');
  return cleaned || 'export';
}

function scheduleIntervalDays(frequency: ScheduleConfig['frequency']): number {
  if (frequency === 'daily') return 1;
  if (frequency === 'weekly') return 7;
  return 30;
}

export function useCloudExport(expenses: Expense[]) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'quickExport' | 'connections' | 'share' | 'automation' | 'history'
  >('quickExport');

  const [templateId, setTemplateId] = useState<TemplateId>('allExpenses');
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');

  const [connections, setConnections] = useLocalStorage<ConnectionMap>(
    `${STORAGE_PREFIX}:connections:v1`,
    DEFAULT_CONNECTIONS
  );
  const [history, setHistory] = useLocalStorage<ExportHistoryEntry[]>(`${STORAGE_PREFIX}:history:v1`, []);
  const [schedule, setSchedule] = useLocalStorage<ScheduleConfig>(`${STORAGE_PREFIX}:schedule:v1`, DEFAULT_SCHEDULE);
  const [shareLinks, setShareLinks] = useLocalStorage<ShareLink[]>(`${STORAGE_PREFIX}:shareLinks:v1`, []);

  const [connectingService, setConnectingService] = useState<CloudService | null>(null);
  const [deliveringTo, setDeliveringTo] = useState<ExportDestination | null>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const template = useMemo(() => getTemplate(templateId), [templateId]);
  const report = useMemo(() => template.build(expenses), [template, expenses]);

  const connectedCount = useMemo(
    () => Object.values(connections).filter((c) => c.connected).length,
    [connections]
  );

  const nextScheduledRun = useMemo(() => {
    if (!schedule.enabled) return null;
    const base = schedule.lastRunAt ? new Date(schedule.lastRunAt) : new Date(schedule.createdAt || Date.now());
    const next = new Date(base.getTime() + scheduleIntervalDays(schedule.frequency) * 24 * 60 * 60 * 1000);
    return next;
  }, [schedule]);

  const recordHistory = useCallback(
    (entry: Omit<ExportHistoryEntry, 'id' | 'timestamp'>) => {
      const record: ExportHistoryEntry = {
        ...entry,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => [record, ...prev].slice(0, 50));
    },
    [setHistory]
  );

  const connectService = useCallback(
    async (service: CloudService, accountLabelOverride?: string) => {
      setConnectingService(service);
      try {
        const { accountLabel } = await simulateConnect(
          accountLabelOverride?.trim() || SERVICE_META[service].defaultAccountLabel
        );
        setConnections((prev) => ({
          ...prev,
          [service]: {
            connected: true,
            accountLabel,
            connectedAt: new Date().toISOString(),
            lastSyncedAt: null,
          },
        }));
        return { ok: true as const };
      } finally {
        setConnectingService(null);
      }
    },
    [setConnections]
  );

  const disconnectService = useCallback(
    async (service: CloudService) => {
      setConnectingService(service);
      try {
        await simulateDisconnect();
        setConnections((prev) => ({ ...prev, [service]: DEFAULT_CONNECTIONS[service] }));
      } finally {
        setConnectingService(null);
      }
    },
    [setConnections]
  );

  const runExport = useCallback(
    async (destination: ExportDestination, filenameInput: string): Promise<{ ok: boolean; error?: string }> => {
      if (report.rows.length === 0) {
        return { ok: false, error: 'This template has no rows to export yet.' };
      }
      setIsExporting(true);
      setDeliveringTo(destination);
      try {
        const extension = format;
        const filename = `${sanitizeFilename(filenameInput)}.${extension}`;
        const blob = await buildExportBlob(report, format);

        if (destination === 'download') {
          downloadBlob(blob, filename);
        } else {
          await simulateDeliver(destination);
          setConnections((prev) => ({
            ...prev,
            [destination]: { ...prev[destination], lastSyncedAt: new Date().toISOString() },
          }));
        }

        recordHistory({
          templateId,
          templateName: template.name,
          format,
          destination,
          filename,
          recordCount: report.rows.length,
          status: 'success',
        });
        return { ok: true };
      } catch {
        recordHistory({
          templateId,
          templateName: template.name,
          format,
          destination,
          filename: `${sanitizeFilename(filenameInput)}.${format}`,
          recordCount: report.rows.length,
          status: 'failed',
        });
        return { ok: false, error: 'Export failed. Please try again.' };
      } finally {
        setIsExporting(false);
        setDeliveringTo(null);
      }
    },
    [report, format, templateId, template.name, recordHistory, setConnections]
  );

  const sendEmail = useCallback(
    async (address: string, filenameInput: string): Promise<{ ok: boolean; error?: string }> => {
      if (!address.trim() || !address.includes('@')) {
        return { ok: false, error: 'Enter a valid email address.' };
      }
      if (report.rows.length === 0) {
        return { ok: false, error: 'This template has no rows to export yet.' };
      }
      setIsExporting(true);
      setDeliveringTo('email');
      try {
        await simulateEmailSend(address);
        setConnections((prev) => ({
          ...prev,
          email: {
            connected: prev.email.connected,
            accountLabel: prev.email.connected ? prev.email.accountLabel : address,
            connectedAt: prev.email.connectedAt,
            lastSyncedAt: new Date().toISOString(),
          },
        }));
        recordHistory({
          templateId,
          templateName: template.name,
          format,
          destination: 'email',
          filename: `${sanitizeFilename(filenameInput)}.${format} → ${address}`,
          recordCount: report.rows.length,
          status: 'success',
        });
        return { ok: true };
      } finally {
        setIsExporting(false);
        setDeliveringTo(null);
      }
    },
    [report, format, templateId, template.name, recordHistory, setConnections]
  );

  const updateSchedule = useCallback(
    (patch: Partial<ScheduleConfig>) => {
      setSchedule((prev) => ({ ...prev, ...patch }));
    },
    [setSchedule]
  );

  const toggleSchedule = useCallback(
    (enabled: boolean) => {
      setSchedule((prev) => ({
        ...prev,
        enabled,
        createdAt: enabled && !prev.createdAt ? new Date().toISOString() : prev.createdAt,
      }));
    },
    [setSchedule]
  );

  const generateShareLink = useCallback(() => {
    const link = createShareLink(template.name);
    setShareLinks((prev) => [link, ...prev].slice(0, 20));
    return link;
  }, [template.name, setShareLinks]);

  const revokeShareLink = useCallback(
    (id: string) => {
      setShareLinks((prev) => prev.filter((l) => l.id !== id));
    },
    [setShareLinks]
  );

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  return {
    isOpen,
    open,
    close,
    activeTab,
    setActiveTab,

    templates: EXPORT_TEMPLATES,
    templateId,
    setTemplateId,
    template,
    report,
    format,
    setFormat,
    isExporting,
    deliveringTo,
    runExport,

    emailAddress,
    setEmailAddress,
    sendEmail,

    connections,
    connectedCount,
    connectingService,
    connectService,
    disconnectService,

    schedule,
    updateSchedule,
    toggleSchedule,
    nextScheduledRun,

    shareLinks,
    generateShareLink,
    revokeShareLink,

    history,
    clearHistory,
  };
}

export type CloudExportState = ReturnType<typeof useCloudExport>;
