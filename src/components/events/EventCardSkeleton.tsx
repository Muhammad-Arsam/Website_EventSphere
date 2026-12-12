// Loading placeholder with the same shape as EventCard (same sizes, so the page does not jump when data arrives).

const BLOCK = 'animate-pulse rounded-xl bg-gray-200/80 dark:bg-white/10';

export default function EventCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white/80 shadow-sm dark:border-gray-800 dark:bg-white/3"
      aria-hidden="true"
    >
      <div className="h-44 animate-pulse bg-gray-200/80 dark:bg-white/10" />
      <div className="flex grow flex-col px-5 pb-5 pt-9">
        <div className={`${BLOCK} mb-3 h-3 w-20`} />
        <div className={`${BLOCK} mb-2 h-5 w-4/5`} />
        <div className={`${BLOCK} mb-5 h-5 w-3/5`} />
        <div className={`${BLOCK} mb-2.5 h-4 w-2/3`} />
        <div className={`${BLOCK} h-4 w-1/2`} />
        <div className={`${BLOCK} mt-6 h-11 w-full rounded-2xl`} />
      </div>
    </div>
  );
}
