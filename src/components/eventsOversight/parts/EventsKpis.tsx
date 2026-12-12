'use client';

import { CalendarClock, CalendarDays, FilePenLine, Globe } from 'lucide-react';
import { KpiCard } from '../eventsShared';
import { formatShortDate, type EventCounts } from '../eventsHelpers';

// Four colored cards, the same cards as the dashboard (the numbers count up when the page opens).
export default function EventsKpis({ counts }: { counts: EventCounts }) {
  const share = counts.total > 0 ? Math.round((counts.published / counts.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard index={0} label="Total Events" caption="Across your organization" icon={CalendarDays} value={counts.total} />
      <KpiCard index={1} label="Published" caption={`${share}% of all events`} icon={Globe} value={counts.published} />
      <KpiCard index={2} label="Drafts" caption="Not published yet" icon={FilePenLine} value={counts.drafts} />
      <KpiCard
        index={3}
        label="Upcoming"
        caption={counts.nextEvent ? `Next on ${formatShortDate(counts.nextEvent.startDateTime)}` : 'No upcoming published event'}
        icon={CalendarClock}
        value={counts.upcoming}
      />
    </div>
  );
}
