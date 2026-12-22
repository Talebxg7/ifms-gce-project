const VARIANTS = {
  approve:
    'border-green-500/60 bg-green-600/20 text-green-300 hover:bg-green-600 hover:text-white',
  reject:
    'border-red-500/60 bg-red-600/20 text-red-300 hover:bg-red-600 hover:text-white',
  neutral: 'border-white/20 bg-white/10 text-white hover:bg-gce',
};

export default function SmallButton({ variant = 'neutral', children }) {
  return (
    <button
      className={`shrink-0 rounded-md border px-2.5 py-1 text-xs font-semibold ${VARIANTS[variant]}`}
    >
      {children}
    </button>
  );
}
