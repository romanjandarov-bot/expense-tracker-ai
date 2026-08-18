'use client';

import { ToastState } from '@/lib/types';
import { CheckCircleIcon, AlertCircleIcon, XIcon } from './Icons';
import { cn } from '@/lib/utils';

interface ToastProps {
  toast: ToastState;
  onClose: () => void;
}

export default function Toast({ toast, onClose }: ToastProps) {
  const isSuccess = toast.type === 'success';
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex justify-end sm:bottom-6 sm:right-6">
      <div
        role="status"
        className={cn(
          'flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg ring-1 ring-black/5 animate-slideUp',
          isSuccess ? 'border-emerald-200' : 'border-red-200'
        )}
      >
        {isSuccess ? (
          <CheckCircleIcon className="h-5 w-5 flex-shrink-0 text-emerald-500" />
        ) : (
          <AlertCircleIcon className="h-5 w-5 flex-shrink-0 text-red-500" />
        )}
        <p className="text-sm font-medium text-slate-700">{toast.message}</p>
        <button
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
