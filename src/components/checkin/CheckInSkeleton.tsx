// Loading placeholder for the Check-In page (soft blocks, same style as the other pages).
const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';

export default function CheckInSkeleton() {
  return (
    <div className="space-y-6 pb-20" aria-busy="true" aria-label="Loading check-in page">
      <div className={`${BLOCK} h-[190px]`} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className={`${BLOCK} aspect-square sm:aspect-video lg:aspect-square`} />
          <div className={`${BLOCK} h-32`} />
        </div>
        <div className="space-y-6">
          <div className={`${BLOCK} h-[220px]`} />
          <div className={`${BLOCK} h-24`} />
          <div className={`${BLOCK} h-56`} />
        </div>
      </div>
    </div>
  );
}
