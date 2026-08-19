'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { CloudExportState } from '@/hooks/useCloudExport';
import { CLOUD_SERVICES, CloudService, SERVICE_META } from '@/lib/cloudExport/simulatedServices';
import { relativeTime } from '@/lib/cloudExport/format';
import { BoxIcon, CloudIcon, GridIcon, LoaderIcon, MailIcon } from '../../Icons';

interface TabProps {
  cloud: CloudExportState;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const SERVICE_ICON: Record<CloudService, typeof GridIcon> = {
  googleSheets: GridIcon,
  dropbox: BoxIcon,
  onedrive: CloudIcon,
  email: MailIcon,
};

const SERVICE_ACCENT: Record<CloudService, string> = {
  googleSheets: 'bg-emerald-50 text-emerald-600',
  dropbox: 'bg-blue-50 text-blue-600',
  onedrive: 'bg-sky-50 text-sky-600',
  email: 'bg-amber-50 text-amber-600',
};

export default function ConnectionsTab({ cloud, onNotify }: TabProps) {
  const [emailDraft, setEmailDraft] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);

  const handleConnect = async (service: CloudService) => {
    if (service === 'email' && !cloud.connections.email.connected) {
      setShowEmailInput(true);
      return;
    }
    const result = await cloud.connectService(service);
    if (result.ok) onNotify(`Connected to ${SERVICE_META[service].name}`);
  };

  const confirmEmailConnect = async () => {
    if (!emailDraft.trim() || !emailDraft.includes('@')) {
      onNotify('Enter a valid email address.', 'error');
      return;
    }
    const result = await cloud.connectService('email', emailDraft);
    if (result.ok) {
      onNotify(`Connected ${emailDraft}`);
      setShowEmailInput(false);
      setEmailDraft('');
    }
  };

  const handleDisconnect = async (service: CloudService) => {
    await cloud.disconnectService(service);
    onNotify(`Disconnected ${SERVICE_META[service].name}`);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        Connect a service to send exports directly from Quick Export. This is a demo — connecting doesn&apos;t call any
        real service.
      </p>

      {CLOUD_SERVICES.map((service) => {
        const Icon = SERVICE_ICON[service];
        const connection = cloud.connections[service];
        const isBusy = cloud.connectingService === service;

        return (
          <div key={service} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className={cn('flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg', SERVICE_ACCENT[service])}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{SERVICE_META[service].name}</p>
                  <p className="text-xs text-slate-500">{SERVICE_META[service].description}</p>
                  {connection.connected && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Connected as {connection.accountLabel} · synced {relativeTime(connection.lastSyncedAt)}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => (connection.connected ? handleDisconnect(service) : handleConnect(service))}
                disabled={isBusy}
                className={cn(
                  'inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                  connection.connected
                    ? 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                    : 'bg-brand-600 text-white hover:bg-brand-700'
                )}
              >
                {isBusy && <LoaderIcon className="h-3.5 w-3.5 animate-spin" />}
                {isBusy ? 'Working...' : connection.connected ? 'Disconnect' : 'Connect'}
              </button>
            </div>

            {service === 'email' && showEmailInput && !connection.connected && (
              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                <input
                  type="email"
                  autoFocus
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                />
                <button
                  onClick={confirmEmailConnect}
                  disabled={isBusy}
                  className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  Confirm
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
