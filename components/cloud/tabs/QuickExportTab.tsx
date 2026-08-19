'use client';

import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { CloudExportState } from '@/hooks/useCloudExport';
import { EXPORT_FORMATS } from '@/lib/cloudExport/exporters';
import { SERVICE_META } from '@/lib/cloudExport/simulatedServices';
import { CloudIcon, DownloadIcon, LoaderIcon, MailIcon } from '../../Icons';

interface TabProps {
  cloud: CloudExportState;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const PREVIEW_ROW_LIMIT = 6;

export default function QuickExportTab({ cloud, onNotify }: TabProps) {
  const [filename, setFilename] = useState('expense-export');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [emailAddress, setEmailAddress] = useState(cloud.connections.email.accountLabel);

  useEffect(() => {
    if (cloud.connections.email.connected && !emailAddress) {
      setEmailAddress(cloud.connections.email.accountLabel);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloud.connections.email.connected, cloud.connections.email.accountLabel]);

  const { connections } = cloud;
  const connectedServices = useMemo(
    () => (Object.keys(connections) as (keyof typeof connections)[])
      .filter((service) => service !== 'email' && connections[service].connected),
    [connections]
  );

  const visibleRows = cloud.report.rows.slice(0, PREVIEW_ROW_LIMIT);
  const remaining = cloud.report.rows.length - visibleRows.length;

  const handleDownload = async () => {
    setValidationError(null);
    const result = await cloud.runExport('download', filename);
    if (result.ok) onNotify(`Downloaded ${filename}.${cloud.format}`);
    else {
      setValidationError(result.error ?? 'Export failed.');
      onNotify(result.error ?? 'Export failed.', 'error');
    }
  };

  const handleSendTo = async (service: 'googleSheets' | 'dropbox' | 'onedrive') => {
    setValidationError(null);
    const result = await cloud.runExport(service, filename);
    if (result.ok) onNotify(`Sent to ${SERVICE_META[service].name}`);
    else {
      setValidationError(result.error ?? 'Export failed.');
      onNotify(result.error ?? 'Export failed.', 'error');
    }
  };

  const handleSendEmail = async () => {
    setValidationError(null);
    const result = await cloud.sendEmail(emailAddress, filename);
    if (result.ok) onNotify(`Emailed to ${emailAddress}`);
    else {
      setValidationError(result.error ?? 'Email failed.');
      onNotify(result.error ?? 'Email failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">Template</h3>
        <div className="grid grid-cols-2 gap-2">
          {cloud.templates.map((tpl) => {
            const isActive = tpl.id === cloud.templateId;
            return (
              <button
                key={tpl.id}
                onClick={() => cloud.setTemplateId(tpl.id)}
                className={cn(
                  'rounded-xl border p-3 text-left transition-colors',
                  isActive
                    ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                )}
              >
                <p className={cn('text-sm font-semibold', isActive ? 'text-brand-700' : 'text-slate-800')}>
                  {tpl.name}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-slate-500">{tpl.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">Format</h3>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          {EXPORT_FORMATS.map((f) => (
            <button
              key={f.value}
              onClick={() => cloud.setFormat(f.value)}
              className={cn(
                'rounded-md px-4 py-1.5 text-sm font-medium transition-colors',
                cloud.format === f.value ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <label htmlFor="quick-export-filename" className="mb-1 block text-sm font-medium text-slate-700">
          Filename
        </label>
        <div className="flex items-center rounded-lg border border-slate-300 bg-white shadow-sm focus-within:ring-2 focus-within:ring-brand-500/40">
          <input
            id="quick-export-filename"
            type="text"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            className="min-w-0 flex-1 rounded-l-lg px-3 py-1.5 text-sm text-slate-700 focus:outline-none"
          />
          <span className="whitespace-nowrap rounded-r-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-400">
            .{cloud.format}
          </span>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
          <div>
            <p className="text-sm font-semibold text-slate-800">{cloud.report.title}</p>
            <p className="text-xs text-slate-500">{cloud.report.subtitle}</p>
          </div>
        </div>
        {cloud.report.rows.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-slate-400">No data available for this template yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {cloud.report.columns.map((col) => (
                    <th key={col} className="whitespace-nowrap px-3 py-2 font-medium">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j} className="whitespace-nowrap px-3 py-2 text-slate-600">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {remaining > 0 && (
              <div className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-center text-xs text-slate-500">
                + {remaining} more row{remaining === 1 ? '' : 's'}
              </div>
            )}
          </div>
        )}
      </section>

      {validationError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {validationError}
        </p>
      )}

      <section className="flex flex-wrap items-center gap-2">
        <button
          onClick={handleDownload}
          disabled={cloud.isExporting}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {cloud.deliveringTo === 'download' ? (
            <LoaderIcon className="h-4 w-4 animate-spin" />
          ) : (
            <DownloadIcon className="h-4 w-4" />
          )}
          Download
        </button>

        {connectedServices.map((service) => (
          <button
            key={service}
            onClick={() => handleSendTo(service as 'googleSheets' | 'dropbox' | 'onedrive')}
            disabled={cloud.isExporting}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cloud.deliveringTo === service ? (
              <LoaderIcon className="h-4 w-4 animate-spin" />
            ) : (
              <CloudIcon className="h-4 w-4" />
            )}
            Send to {SERVICE_META[service].name}
          </button>
        ))}

        {connectedServices.length === 0 && (
          <button
            onClick={() => cloud.setActiveTab('connections')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            <MailIcon className="h-3.5 w-3.5" />
            Connect a service to send exports directly
          </button>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
          <MailIcon className="h-4 w-4 text-slate-400" />
          Email this report
        </p>
        <div className="flex items-center gap-2">
          <input
            type="email"
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            placeholder="you@example.com"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
          />
          <button
            onClick={handleSendEmail}
            disabled={cloud.isExporting}
            className="inline-flex flex-shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cloud.deliveringTo === 'email' ? (
              <LoaderIcon className="h-4 w-4 animate-spin" />
            ) : (
              <MailIcon className="h-4 w-4" />
            )}
            Send
          </button>
        </div>
      </section>
    </div>
  );
}
