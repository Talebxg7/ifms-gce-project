'use client';

import { Trash2 } from 'lucide-react';

export default function DeleteButton({
  confirmMessage,
  onConfirm,
  title = 'Delete',
}) {
  async function handleClick() {
    const confirmed = window.confirm(confirmMessage);
    if (confirmed) {
      await onConfirm();
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded-lg border border-red-500/50 bg-red-600/20 p-1.5 text-red-300 hover:bg-red-600 hover:text-white"
      title={title}
    >
      <Trash2 size={15} />
    </button>
  );
}
