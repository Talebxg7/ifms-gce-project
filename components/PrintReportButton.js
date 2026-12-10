'use client';

import { Printer } from 'lucide-react';

export default function PrintReportButton({ label = 'Export PDF' }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="print:hidden flex items-center gap-2 rounded-lg bg-gce px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
    >
      <Printer size={16} />
      {label}
    </button>
  );
}
