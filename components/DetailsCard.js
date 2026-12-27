'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { X, FileText } from 'lucide-react';

export default function DetailsCard({
  isOpen,
  onClose,
  title,
  subtitle,
  reportHref,
  reportLabel = 'View Full Report',
  wide = false,
  children,
}) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl border border-white/15 bg-gce-dark p-6 text-white shadow-2xl transition-all ${
          wide ? 'max-w-2xl' : 'max-w-lg'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-blue-200">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4">{children}</div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
          >
            Close
          </button>

          {reportHref && (
            <Link
              href={reportHref}
              className="flex items-center gap-2 rounded-lg bg-gce px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              <FileText size={16} />
              {reportLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
