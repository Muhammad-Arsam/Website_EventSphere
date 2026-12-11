'use client';

import { Dispatch, SetStateAction } from 'react';

import { eventService } from '@/api/eventService';
import { EventResponse } from '@/types/event.types';
import { useOnDataChanged } from '@/utils/dataSync';
import { getOrgId } from '@/utils/token';

interface UsePublishedEventsSyncOptions {
  setEvents: Dispatch<SetStateAction<EventResponse[]>>;
  setSelectedEventId: Dispatch<SetStateAction<string>>;
  sort?: (events: EventResponse[]) => EventResponse[]; // same sorting the page uses when it first loads
}

// For pages that show an event picker (dashboard, forecast, check-in, tickets, orders, email):
// when something changed, load the published events again, quietly. The selected event stays selected,
// unless it is no longer in the list (then the first event is selected).
export function usePublishedEventsSync({ setEvents, setSelectedEventId, sort }: UsePublishedEventsSyncOptions): void {
  useOnDataChanged(async () => {
    const orgId = getOrgId();
    if (!orgId) return;
    try {
      const all = await eventService.getOrgEvents(orgId);
      const published = all.filter((e) => e.status === 'PUBLISHED');
      const ordered = sort ? sort(published) : published;
      setEvents(ordered);
      setSelectedEventId((current) => (ordered.some((e) => e.id === current) ? current : (ordered[0]?.id ?? '')));
    } catch {
      // keep the list that is already shown
    }
  });
}
