import { useEffect, useRef } from 'react';

// Tells the open pages that data was changed by something other than the page itself
// (for example the AI assistant created a draft event or a ticket tier), so they can reload it
// quietly, without the user pressing refresh.
//
//   notifyDataChanged(...)   -> called after a change was applied (see useOrganizerAssistant)
//   useOnDataChanged(fn)     -> used by a page / component that shows data: fn reloads it

export const DATA_CHANGED_EVENT = 'eventsphere:data-changed';

export interface DataChange {
  tool: string; // for example "prepare_create_draft_event"
  method: string;
  path: string; // for example /api/event/add-ticket-tier/{eventId}
}

export const notifyDataChanged = (change: DataChange): void => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<DataChange>(DATA_CHANGED_EVENT, { detail: change }));
};

// Runs `handler` every time data was changed. The handler can be async. It should reload quietly
// (no loading spinner) and must catch its own errors, so the screen simply keeps the old data if it fails.
export function useOnDataChanged(handler: (change: DataChange) => void | Promise<void>): void {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler; // always call the newest version (it sees the current tab, event id...)
  });

  useEffect(() => {
    const listener = (event: Event) => {
      void handlerRef.current((event as CustomEvent<DataChange>).detail);
    };
    window.addEventListener(DATA_CHANGED_EVENT, listener);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, listener);
  }, []);
}
