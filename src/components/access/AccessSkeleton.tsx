// Placeholder shown while the dashboard checks who the user is (a very short moment).
// Same soft green blocks as the other page skeletons.

const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';

export default function AccessSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-52 animate-pulse rounded-3xl bg-brand-900/70" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className={`${BLOCK} h-[132px]`} />)}
      </div>
    </div>
  );
}
