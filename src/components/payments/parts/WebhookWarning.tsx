import { TriangleAlert } from 'lucide-react';

// Stays on the page until the webhook secret is saved (a toast would disappear after 3 seconds).
export default function WebhookWarning() {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
    >
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <span className="font-semibold">Webhook not set.</span> Tickets can arrive late if the buyer closes the page.
        Add the shared secret in the Webhook form to finish the setup.
      </p>
    </div>
  );
}
