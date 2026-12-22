import Link from 'next/link';

export default function DashboardCard({
  title,
  badge,
  viewAllHref,
  isEmpty,
  emptyMessage,
  children,
}) {
  return (
    <section className="rounded-xl border border-white/10 bg-white/10 p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          {title}
          {badge !== undefined && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs">
              {badge}
            </span>
          )}
        </h2>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-xs text-purple-300 underline hover:text-white"
          >
            View all
          </Link>
        )}
      </div>

      <div className="mt-4 divide-y divide-white/10">
        {isEmpty ? (
          <p className="py-4 text-sm text-blue-200">{emptyMessage}</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
