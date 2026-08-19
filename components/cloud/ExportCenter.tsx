'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { CloudExportState } from '@/hooks/useCloudExport';
import { ClockIcon, CloudIcon, ShareIcon, SlidersIcon, XIcon, ZapIcon } from '../Icons';
import QuickExportTab from './tabs/QuickExportTab';
import ConnectionsTab from './tabs/ConnectionsTab';
import ShareTab from './tabs/ShareTab';
import AutomationTab from './tabs/AutomationTab';
import HistoryTab from './tabs/HistoryTab';

interface ExportCenterProps {
  cloud: CloudExportState;
  totalExpenseCount: number;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const NAV_ITEMS: { id: CloudExportState['activeTab']; label: string; icon: typeof SlidersIcon }[] = [
  { id: 'quickExport', label: 'Quick Export', icon: SlidersIcon },
  { id: 'connections', label: 'Connections', icon: CloudIcon },
  { id: 'share', label: 'Share', icon: ShareIcon },
  { id: 'automation', label: 'Automation', icon: ZapIcon },
  { id: 'history', label: 'History', icon: ClockIcon },
];

export default function ExportCenter({ cloud, totalExpenseCount, onNotify }: ExportCenterProps) {
  useEffect(() => {
    if (!cloud.isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cloud.close();
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [cloud, cloud.isOpen]);

  if (!cloud.isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Export & Share">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm animate-fadeIn" onClick={cloud.close} />
      <div className="relative flex h-[85vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5 animate-scaleIn">
        <aside className="flex w-56 flex-shrink-0 flex-col justify-between border-r border-slate-200 bg-slate-50/70 p-4">
          <div>
            <div className="mb-5 flex items-center gap-2 px-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-sm">
                <CloudIcon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">Export &amp; Share</p>
                <p className="text-[11px] text-slate-500">Cloud Export Center</p>
              </div>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = cloud.activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => cloud.setActiveTab(item.id)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200'
                        : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'h-2 w-2 rounded-full',
                  cloud.connectedCount > 0 ? 'bg-emerald-500 animate-pulseDot' : 'bg-slate-300'
                )}
              />
              <p className="text-xs font-medium text-slate-700">
                {cloud.connectedCount > 0
                  ? `${cloud.connectedCount} service${cloud.connectedCount === 1 ? '' : 's'} connected`
                  : 'No services connected'}
              </p>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">{totalExpenseCount} transactions available</p>
          </div>
        </aside>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              {NAV_ITEMS.find((n) => n.id === cloud.activeTab)?.label}
            </h2>
            <button
              onClick={cloud.close}
              aria-label="Close panel"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {cloud.activeTab === 'quickExport' && <QuickExportTab cloud={cloud} onNotify={onNotify} />}
            {cloud.activeTab === 'connections' && <ConnectionsTab cloud={cloud} onNotify={onNotify} />}
            {cloud.activeTab === 'share' && <ShareTab cloud={cloud} onNotify={onNotify} />}
            {cloud.activeTab === 'automation' && <AutomationTab cloud={cloud} onNotify={onNotify} />}
            {cloud.activeTab === 'history' && <HistoryTab cloud={cloud} />}
          </div>
        </div>
      </div>
    </div>
  );
}
