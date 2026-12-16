// Loading placeholders for the Announcement page (soft blocks, same style as the other pages).
const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';
const LINE = 'animate-pulse rounded-lg bg-gray-200/80 dark:bg-white/10';

// Rows of the history list (used while the history of one event loads)
export function HistorySkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading announcement history">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3 rounded-2xl border border-gray-100 p-4 dark:border-gray-800">
          <div className={`${LINE} h-10 w-10 shrink-0 rounded-xl`} />
          <div className="flex-1 space-y-2.5">
            <div className={`${LINE} h-4 w-2/3`} />
            <div className={`${LINE} h-3 w-full`} />
            <div className={`${LINE} h-3 w-1/3`} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Whole page (hero + compose card + history card)
export default function EmailSkeleton() {
  return (
    <div className="space-y-6 pb-20" aria-busy="true" aria-label="Loading announcements page">
      <div className={`${BLOCK} h-[190px]`} />
      <div className={`${BLOCK} h-[560px]`} />
      <div className="rounded-3xl border border-gray-200/80 bg-white/70 p-5 dark:border-gray-800 dark:bg-white/3">
        <div className={`${LINE} mb-5 h-6 w-48`} />
        <HistorySkeleton />
      </div>
    </div>
  );
}
