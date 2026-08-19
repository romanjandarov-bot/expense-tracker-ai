'use client';

import { CloudExportState } from '@/hooks/useCloudExport';
import { SERVICE_META } from '@/lib/cloudExport/simulatedServices';
import { ExportDestination } from '@/lib/cloudExport/types';
import { relativeTime } from '@/lib/cloudExport/format';
import { cn } from '@/lib/utils';
import { AlertCircleIcon, BoxIcon, CheckCircleIcon, CloudIcon, DownloadIcon, GridIcon, MailIcon } from '../../Icons';

interface TabProps {
  cloud: CloudExportState;
}

const DESTINATION_ICON: Record<ExportDestination, typeof DownloadIcon> = {
  download: DownloadIcon,
  googleSheets: GridIcon,
  dropbox: BoxIcon,
  onedrive: CloudIcon,
  email: MailIcon,
};

function destinationLabel(destination: ExportDestination): string {
  return destination === 'download' ? 'Downloaded' : `Sent to ${SERVICE_META[destination].name}`;
}

export default function HistoryTab({ cloud }: TabProps) {
  if (cloud.history.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-10 text-center">
        <p className="text-sm text-slate-400">No exports yet. Anything you export or share will show up here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{cloud.history.length} export{cloud.history.length === 1 ? '' : 's'} recorded</p>
        <button onClick={cloud.clearHistory} className="text-xs font-medium text-slate-500 hover:text-red-500">
          Clear history
        </button>
      </div>

      <ul className="space-y-2">
        {cloud.history.map((entry) => {
          const Icon = DESTINATION_ICON[entry.destination];
          const isFailed = entry.status === 'failed';
          return (
            <li
              key={entry.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <span
                className={cn(
                  'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg',
                  isFailed ? 'bg-red-50 text-red-500' : 'bg-slate-100 text-slate-500'
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">{entry.filename}</p>
                <p className="text-xs text-slate-500">
                  {entry.templateName} · {entry.format.toUpperCase()} · {entry.recordCount} row
                  {entry.recordCount === 1 ? '' : 's'} · {destinationLabel(entry.destination)}
                </p>
              </div>
              <div className="flex flex-shrink-0 items-center gap-2 text-xs text-slate-400">
                {isFailed ? (
                  <AlertCircleIcon className="h-4 w-4 text-red-400" />
                ) : (
                  <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
                )}
                {relativeTime(entry.timestamp)}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
