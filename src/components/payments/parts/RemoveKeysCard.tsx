import { Trash2 } from 'lucide-react';

// The "danger" card: the only place where the keys can be removed.
export default function RemoveKeysCard({ disabled, onRemove }: { disabled: boolean; onRemove: () => void }) {
  return (
    <section className="rounded-3xl border border-rose-200 bg-rose-50/70 p-5 dark:border-rose-500/30 dark:bg-rose-500/10 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-rose-600 ring-1 ring-rose-100 dark:bg-white/10 dark:text-rose-300 dark:ring-white/10">
          <Trash2 className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 dark:text-white">Remove Safepay keys</h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Buyers will not be able to pay for paid events until you add keys again. Keys cannot be removed while a
            paid event is published.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-60 dark:border-rose-500/30 dark:bg-transparent dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
      >
        <Trash2 className="h-4 w-4" /> Remove keys
      </button>
    </section>
  );
}
