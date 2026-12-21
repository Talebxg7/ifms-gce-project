'use client';

import { AlertCircle } from 'lucide-react';

export default function FormError({ message }) {
  if (!message) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-500/15 px-3 py-2 text-sm text-red-200">
      <AlertCircle size={16} className="shrink-0 text-red-400" />
      <span>{message}</span>
    </div>
  );
}
