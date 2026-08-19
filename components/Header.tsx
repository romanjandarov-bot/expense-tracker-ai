'use client';

import { CloudIcon, PlusIcon, WalletIcon } from './Icons';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onAdd: () => void;
  onOpenExport: () => void;
  connectedServiceCount: number;
}

export default function Header({ onAdd, onOpenExport, connectedServiceCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <WalletIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight text-slate-900">Expense Tracker</h1>
            <p className="hidden text-xs text-slate-500 sm:block">Manage your spending with confidence</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenExport}
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 active:bg-slate-100"
          >
            <CloudIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Export &amp; Share</span>
            <span className="sm:hidden">Export</span>
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                connectedServiceCount > 0 ? 'bg-emerald-500' : 'bg-slate-300'
              )}
              aria-hidden="true"
            />
          </button>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 active:bg-brand-800"
          >
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Add Expense</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </header>
  );
}
