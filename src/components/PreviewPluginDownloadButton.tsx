import React, { useState, useMemo } from 'react';
import { Download, Check, Loader2, X, ExternalLink } from 'lucide-react';

const PLUGIN_VERSION = '9.9.46';
const ZIP_URL = '/ador-tutorial-portal.zip';
const ZIP_FILENAME = 'ador-tutorial-portal.zip';

function isPreviewOrDevHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = (window.location.hostname || '').toLowerCase();
  return (
    host.includes('.run.app') ||
    host === 'localhost' ||
    host === '127.0.0.1'
  );
}

/**
 * Preview-only floating one-click downloader for public/ador-tutorial-portal.zip.
 * Uses same-origin fetch() -> Blob so downloads succeed inside the authenticated
 * preview iframe without triggering cross-origin 302/403 navigation errors.
 * Hidden automatically on live WordPress production domains (adortutorial.com).
 */
export const PreviewPluginDownloadButton: React.FC = () => {
  const show = useMemo(() => isPreviewOrDevHost(), []);
  const [dismissed, setDismissed] = useState(false);
  const [status, setStatus] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [detail, setDetail] = useState<string>('');

  if (!show || dismissed) return null;

  const handleDownload = async () => {
    if (status === 'downloading') return;
    setStatus('downloading');
    setDetail('');
    try {
      const res = await fetch(`${ZIP_URL}?v=${encodeURIComponent(PLUGIN_VERSION)}&_t=${Date.now()}`, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        throw new Error('Auth redirect or HTML returned instead of ZIP');
      }
      const blob = await res.blob();
      if (!blob || blob.size < 10000) {
        throw new Error(`Unexpected file size (${blob ? blob.size : 0} bytes)`);
      }
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = ZIP_FILENAME;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      setStatus('done');
      setDetail(`${(blob.size / (1024 * 1024)).toFixed(2)} MB`);
      setTimeout(() => {
        setStatus('idle');
        setDetail('');
      }, 6000);
    } catch (err: any) {
      setStatus('error');
      setDetail(err?.message || 'Download failed');
    }
  };

  return (
    <div
      data-preview-plugin-downloader="true"
      className="fixed bottom-4 right-4 z-[9998] flex items-center gap-1.5 rounded-2xl bg-[#004AAD] text-white border-2 border-white shadow-2xl p-1.5 max-w-[calc(100vw-2rem)]"
    >
      <button
        type="button"
        onClick={handleDownload}
        disabled={status === 'downloading'}
        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white text-[#004AAD] hover:bg-white/90 text-xs font-black transition-colors cursor-pointer disabled:opacity-75 whitespace-nowrap"
      >
        {status === 'downloading' ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0 text-[#004AAD]" />
        ) : status === 'done' ? (
          <Check className="w-4 h-4 shrink-0 text-[#004AAD]" />
        ) : (
          <Download className="w-4 h-4 shrink-0 text-[#004AAD]" />
        )}
        <span>
          {status === 'downloading'
            ? 'Preparing ZIP...'
            : status === 'done'
            ? `Saved (${detail})`
            : status === 'error'
            ? 'Retry ZIP'
            : `Download Plugin v${PLUGIN_VERSION}`}
        </span>
      </button>

      <a
        href="/download.html"
        target="_blank"
        rel="noopener noreferrer"
        title="Open download page"
        aria-label="Open download page"
        className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0"
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </a>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        title="Hide download button"
        aria-label="Hide download button"
        className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {status === 'error' && detail && (
        <span className="sr-only" role="alert">
          {detail}
        </span>
      )}
    </div>
  );
};
