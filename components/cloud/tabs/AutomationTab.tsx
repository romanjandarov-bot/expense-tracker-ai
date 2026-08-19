'use client';

import { CloudExportState } from '@/hooks/useCloudExport';
import { EXPORT_FORMATS } from '@/lib/cloudExport/exporters';
import { SERVICE_META } from '@/lib/cloudExport/simulatedServices';
import { ExportDestination, ScheduleConfig } from '@/lib/cloudExport/types';
import { ClockIcon, ZapIcon } from '../../Icons';
import { cn } from '@/lib/utils';

interface TabProps {
  cloud: CloudExportState;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const FREQUENCIES: { value: ScheduleConfig['frequency']; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

function destinationLabel(destination: ExportDestination): string {
  return destination === 'download' ? 'Local download' : SERVICE_META[destination].name;
}

function formatDateTime(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function AutomationTab({ cloud, onNotify }: TabProps) {
  const availableDestinations: ExportDestination[] = [
    'download',
    ...(Object.keys(cloud.connections) as (keyof typeof cloud.connections)[]).filter(
      (service) => cloud.connections[service].connected
    ),
  ];

  const scheduleDestination = availableDestinations.includes(cloud.schedule.destination)
    ? cloud.schedule.destination
    : 'download';

  const handleToggle = (enabled: boolean) => {
    cloud.toggleSchedule(enabled);
    onNotify(enabled ? 'Automatic backups enabled' : 'Automatic backups disabled');
  };

  return (
    <div className="space-y-6">
      <section className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <ZapIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-800">Automatic backups</p>
            <p className="text-xs text-slate-500">
              Runs your chosen export on a schedule, hands-free. A production version of this would run server-side.
            </p>
          </div>
        </div>
        <button
          role="switch"
          aria-checked={cloud.schedule.enabled}
          onClick={() => handleToggle(!cloud.schedule.enabled)}
          className={cn(
            'relative h-6 w-11 flex-shrink-0 rounded-full transition-colors',
            cloud.schedule.enabled ? 'bg-brand-600' : 'bg-slate-200'
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
              cloud.schedule.enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
            )}
          />
        </button>
      </section>

      {cloud.schedule.enabled && (
        <>
          <section className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Frequency</label>
              <select
                value={cloud.schedule.frequency}
                onChange={(e) => cloud.updateSchedule({ frequency: e.target.value as ScheduleConfig['frequency'] })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              >
                {FREQUENCIES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Format</label>
              <select
                value={cloud.schedule.format}
                onChange={(e) => cloud.updateSchedule({ format: e.target.value as ScheduleConfig['format'] })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              >
                {EXPORT_FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Template</label>
              <select
                value={cloud.schedule.templateId}
                onChange={(e) => cloud.updateSchedule({ templateId: e.target.value as ScheduleConfig['templateId'] })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              >
                {cloud.templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Destination</label>
              <select
                value={scheduleDestination}
                onChange={(e) => cloud.updateSchedule({ destination: e.target.value as ExportDestination })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              >
                {availableDestinations.map((dest) => (
                  <option key={dest} value={dest}>
                    {destinationLabel(dest)}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section className="rounded-xl border border-brand-100 bg-brand-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-brand-700">
              <ClockIcon className="h-4 w-4" />
              Next backup
            </div>
            <p className="mt-1 text-sm text-slate-700">
              {cloud.nextScheduledRun ? formatDateTime(cloud.nextScheduledRun) : 'Not scheduled'} ·{' '}
              {FREQUENCIES.find((f) => f.value === cloud.schedule.frequency)?.label} ·{' '}
              {cloud.templates.find((t) => t.id === cloud.schedule.templateId)?.name} ({cloud.schedule.format.toUpperCase()})
              {' → '}
              {destinationLabel(scheduleDestination)}
            </p>
          </section>
        </>
      )}
    </div>
  );
}
