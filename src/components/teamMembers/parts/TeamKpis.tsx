import { CalendarPlus, UserRoundPlus, UsersRound } from 'lucide-react';
import type { TeamCounts } from '../teamHelpers';
import { KpiCard } from '../teamShared';

// Three summary cards (the same KPI card used by every other page)
export default function TeamKpis({ counts }: { counts: TeamCounts }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
      <KpiCard index={0} label="Team Members" caption="In your organization" icon={UsersRound} value={counts.total} />
      <KpiCard index={1} label="Joined This Month" caption={counts.monthLabel} icon={UserRoundPlus} value={counts.thisMonth} />
      <KpiCard
        index={2}
        label="Last 7 Days"
        caption={counts.latest ? `Latest: ${counts.latest.name}` : 'No members yet'}
        icon={CalendarPlus}
        value={counts.lastSevenDays}
      />
    </div>
  );
}
