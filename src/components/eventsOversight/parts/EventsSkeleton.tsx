import EventCardSkeleton from '@/components/events/EventCardSkeleton';

// Loading placeholder for the whole page (soft blocks, same style as the dashboard skeletons).
const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';

export default function EventsSkeleton() {
  return (
    <div className="space-y-6 pb-20" aria-busy="true" aria-label="Loading events">
      <div className={`${BLOCK} h-[190px]`} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className={`${BLOCK} h-[140px]`} />)}
      </div>
      <div className={`${BLOCK} h-[68px]`} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <EventCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
