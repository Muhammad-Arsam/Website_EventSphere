'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { eventService } from '@/api/eventService';
import { organizationService } from '@/api/organizationService';
import type { EventResponse } from '@/types/event.types';
import { useOnDataChanged } from '@/utils/dataSync';
import { getOrgId, setOrgId } from '@/utils/token';

const NO_ORGANIZATION =
  "We couldn't find an organization linked to your account. Please create one first.";

// All the loading logic of the Events Oversight page (it is the same logic the page had before):
//   1) use the organization id saved in the browser, 2) if it is missing, ask the API and save it,
//   3) load the events of that organization.
//
// loading    = first load (the page shows a skeleton)
// refreshing = reload after the first load (the old events stay on screen, only the refresh icon spins)
export function useEventsOversight() {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noOrganization, setNoOrganization] = useState(false);
  const [loadedAt, setLoadedAt] = useState(0); // time of the last successful load (used for "In 3 days")

  // Only the newest request may change the screen
  const requestId = useRef(0);
  const hasData = useRef(false);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    const isFirst = !hasData.current;

    if (isFirst) setLoading(true);
    else setRefreshing(true);
    setError(null);
    setNoOrganization(false);

    try {
      let currentOrgId = getOrgId();

      if (!currentOrgId) {
        const org = await organizationService.getMyOrganization();
        if (id !== requestId.current) return;
        if (!org) {
          setNoOrganization(true);
          setError(NO_ORGANIZATION);
          return;
        }
        currentOrgId = org.id;
        setOrgId(org.id);
      }

      const data = await eventService.getOrgEvents(currentOrgId);
      if (id !== requestId.current) return;

      setOrganizationId(currentOrgId);
      setEvents(data);
      setLoadedAt(Date.now());
      hasData.current = true;
    } catch (err) {
      if (id !== requestId.current) return;
      console.error('Failed to fetch events:', err);
      setError(err instanceof Error && err.message ? err.message : 'Failed to load events. Please try again.');
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1; // ignore a response that arrives after the page was closed
    };
  }, [load]);

  // The assistant (or something else) changed data: load the events again, quietly (no spinner)
  useOnDataChanged(async () => {
    const orgId = getOrgId();
    if (!orgId) return;
    try {
      const data = await eventService.getOrgEvents(orgId);
      setEvents(data);
      setLoadedAt(Date.now());
    } catch {
      // keep the list that is already shown
    }
  });

  return { events, organizationId, loading, refreshing, error, noOrganization, loadedAt, reload: load };
}
