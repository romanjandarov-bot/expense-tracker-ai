'use client';

import { useState } from 'react';
import { CloudExportState } from '@/hooks/useCloudExport';
import { generateQrCodeDataUrl } from '@/lib/cloudExport/shareLink';
import { formatShortDate } from '@/lib/cloudExport/format';
import { ClockIcon, CopyIcon, LoaderIcon, QrCodeIcon, ShareIcon, TrashIcon } from '../../Icons';

interface TabProps {
  cloud: CloudExportState;
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

export default function ShareTab({ cloud, onNotify }: TabProps) {
  const [qrByLinkId, setQrByLinkId] = useState<Record<string, string>>({});
  const [generatingQrFor, setGeneratingQrFor] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleGenerate = async () => {
    setIsCreating(true);
    try {
      const link = cloud.generateShareLink();
      setGeneratingQrFor(link.id);
      const dataUrl = await generateQrCodeDataUrl(link.url);
      setQrByLinkId((prev) => ({ ...prev, [link.id]: dataUrl }));
      onNotify('Share link created');
    } finally {
      setIsCreating(false);
      setGeneratingQrFor(null);
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onNotify('Link copied to clipboard');
    } catch {
      onNotify('Could not copy link', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-5 text-center">
        <ShareIcon className="mx-auto mb-2 h-6 w-6 text-brand-500" />
        <p className="text-sm font-medium text-slate-800">Share &ldquo;{cloud.report.title}&rdquo;</p>
        <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
          Generate a view-only link and QR code for the report currently selected in Quick Export.
        </p>
        <button
          onClick={handleGenerate}
          disabled={isCreating}
          className="mx-auto mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isCreating ? <LoaderIcon className="h-4 w-4 animate-spin" /> : <ShareIcon className="h-4 w-4" />}
          Generate share link
        </button>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-medium text-slate-700">
          Active links {cloud.shareLinks.length > 0 && `(${cloud.shareLinks.length})`}
        </h3>
        {cloud.shareLinks.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-400">
            No share links yet.
          </p>
        ) : (
          <div className="space-y-3">
            {cloud.shareLinks.map((link) => (
              <div key={link.id} className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50">
                  {qrByLinkId[link.id] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={qrByLinkId[link.id]} alt="QR code" className="h-14 w-14" />
                  ) : generatingQrFor === link.id ? (
                    <LoaderIcon className="h-5 w-5 animate-spin text-slate-400" />
                  ) : (
                    <QrCodeIcon className="h-6 w-6 text-slate-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">{link.templateName}</p>
                  <button
                    onClick={() => handleCopy(link.url)}
                    className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-xs text-brand-600 hover:text-brand-700"
                    title="Copy link"
                  >
                    <CopyIcon className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{link.url}</span>
                  </button>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                    <ClockIcon className="h-3 w-3" />
                    Created {formatShortDate(link.createdAt)} · Expires {formatShortDate(link.expiresAt)} · {link.views} views
                  </p>
                </div>

                <button
                  onClick={() => cloud.revokeShareLink(link.id)}
                  aria-label="Revoke link"
                  className="flex-shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
