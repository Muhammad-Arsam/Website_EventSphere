import type { LucideIcon } from 'lucide-react';

// One line on a member card: a small green icon bubble and a text
export default function InfoRow({ icon: Icon, text, title }: { icon: LucideIcon; text: string; title?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
        <Icon className="h-4 w-4" />
      </span>
      <span className="truncate" title={title ?? text}>{text}</span>
    </div>
  );
}
