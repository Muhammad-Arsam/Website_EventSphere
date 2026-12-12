// Loading placeholders for the Tickets page (soft blocks, same style as the other pages).
const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';

function TicketCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white/80 p-5 shadow-sm dark:border-gray-800 dark:bg-white/3" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-gray-200/80 dark:bg-white/10" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 animate-pulse rounded-lg bg-gray-200/80 dark:bg-white/10" />
          <div className="h-3 w-1/3 animate-pulse rounded-lg bg-gray-100 dark:bg-white/5" />
        </div>
      </div>
      <div className="mt-5 space-y-3">
        {[1, 2, 3].map((i) => <div key={i} className="h-4 w-full animate-pulse rounded-lg bg-gray-100 dark:bg-white/5" />)}
      </div>
      <div className="mt-5 h-8 animate-pulse rounded-xl bg-gray-100 dark:bg-white/5" />
    </div>
  );
}

// KPI cards + toolbar + ticket cards (used while the tickets of one event load)
export function TicketsBodySkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading tickets">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className={`${BLOCK} h-[140px]`} />)}
      </div>
      <div className={`${BLOCK} h-[68px]`} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => <TicketCardSkeleton key={i} />)}
      </div>
    </div>
  );
}

// Whole page (hero + body)
export default function TicketsSkeleton() {
  return (
    <div className="space-y-6 pb-20" aria-busy="true" aria-label="Loading tickets page">
      <div className={`${BLOCK} h-[190px]`} />
      <TicketsBodySkeleton />
    </div>
  );
}
