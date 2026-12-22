// Loading placeholder with the same layout as the page (soft blocks, same style as the other page skeletons).
const BLOCK = 'animate-pulse rounded-3xl bg-white/50 dark:bg-white/5';

export default function PaymentSkeleton() {
  return (
    <div className="space-y-6 pb-20" aria-busy="true" aria-label="Loading payment settings">
      <div className={`${BLOCK} h-[190px]`} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[1, 2, 3].map((i) => <div key={i} className={`${BLOCK} h-[140px]`} />)}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className={`${BLOCK} h-[420px] xl:col-span-3`} />
        <div className="space-y-6 xl:col-span-2">
          <div className={`${BLOCK} h-[260px]`} />
          <div className={`${BLOCK} h-[150px]`} />
        </div>
      </div>
    </div>
  );
}
