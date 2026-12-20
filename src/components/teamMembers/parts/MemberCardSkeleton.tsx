// Loading placeholder with the same shape as MemberCard (the page does not jump when data arrives).

const BLOCK = 'animate-pulse rounded-xl bg-gray-200/80 dark:bg-white/10';

export default function MemberCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white/80 shadow-sm dark:border-gray-800 dark:bg-white/3"
      aria-hidden="true"
    >
      <div className="h-20 animate-pulse bg-gray-200/80 dark:bg-white/10" />
      <div className="flex grow flex-col px-5 pb-5">
        <div className="-mt-8 size-16 animate-pulse rounded-2xl bg-gray-300/80 ring-4 ring-white dark:bg-white/15 dark:ring-gray-900" />
        <div className={`${BLOCK} mt-3 h-5 w-3/5`} />
        <div className={`${BLOCK} mt-2 h-4 w-2/5`} />
        <div className={`${BLOCK} mt-5 h-4 w-4/5`} />
        <div className={`${BLOCK} mt-3 h-4 w-3/5`} />
        <div className={`${BLOCK} mt-3 h-4 w-2/3`} />
        <div className={`${BLOCK} mt-6 h-11 w-full rounded-2xl`} />
      </div>
    </div>
  );
}
