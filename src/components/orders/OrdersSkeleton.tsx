// Loading placeholders for the Orders page (soft blocks, same style as the other pages).
const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';

// KPI cards + table card (used while the orders of one event load)
export function OrdersBodySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading orders">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className={`${BLOCK} h-[140px]`} />)}
      </div>
      <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-white/3">
        <div className="space-y-3 border-b border-gray-100 p-5 dark:border-gray-800">
          <div className="h-6 w-40 animate-pulse rounded-lg bg-gray-200/80 dark:bg-white/10" />
          <div className="h-11 animate-pulse rounded-2xl bg-gray-100 dark:bg-white/5" />
        </div>
        <div className="space-y-4 p-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-gray-200/80 dark:bg-white/10" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded-lg bg-gray-200/80 dark:bg-white/10" />
                <div className="h-3 w-1/2 animate-pulse rounded-lg bg-gray-100 dark:bg-white/5" />
              </div>
              <div className="hidden h-6 w-20 animate-pulse rounded-full bg-gray-200/80 sm:block dark:bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Whole page (hero + body)
export default function OrdersSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 pb-20 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading orders page">
      <div className={`${BLOCK} h-[190px]`} />
      <OrdersBodySkeleton />
    </div>
  );
}
