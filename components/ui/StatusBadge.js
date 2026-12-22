const STATUS_STYLES = {
  moving: 'bg-green-500/20 text-green-300',
  idle: 'bg-yellow-500/20 text-yellow-300',
  alert: 'bg-red-500/20 text-red-300',
  pending: 'bg-yellow-500 text-black',
  approved: 'bg-green-600 text-white',
  in_progress: 'bg-purple-600 text-white',
  rejected: 'bg-red-600 text-white',
  completed: 'bg-blue-600 text-white',
};

export default function StatusBadge({ status, size = 'sm' }) {
  if (!status) {
    return null;
  }

  const sizeClass =
    size === 'md'
      ? 'rounded px-2 py-1 text-sm'
      : 'rounded-full px-2.5 py-0.5 text-xs font-semibold';

  const colorClass = STATUS_STYLES[status] || 'bg-white/10 text-blue-200';

  return (
    <span className={`inline-block capitalize ${sizeClass} ${colorClass}`}>
      {status.replace('_', ' ')}
    </span>
  );
}
