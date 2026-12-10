import { AssistantAction } from '@/types/assistant.types';

// The backend proposes a change as { method, path, body }. The website runs it only after the organizer
// presses Confirm, and only if it passes these checks (so a wrong or tampered proposal can never call
// another website or an unexpected kind of request).

const ALLOWED_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

// Returns the reason why this action must not be run, or null when it is fine.
export const getActionBlockReason = (action: AssistantAction): string | null => {
  const method = (action.method || '').toUpperCase();
  if (!ALLOWED_METHODS.includes(method)) return 'This type of change is not supported yet.';

  const path = action.path || '';
  const looksUnsafe =
    !path.startsWith('/api/') || // only the EventSphere API
    path.startsWith('//') || // no other host
    path.includes('..') ||
    path.includes('\\') ||
    /\s/.test(path) ||
    /^[a-z][a-z0-9+.-]*:/i.test(path); // no "https:" or similar
  if (looksUnsafe) return 'This change points to an address that is not allowed.';

  const bodyType = (action.bodyType || 'json').toLowerCase();
  if (action.body != null && bodyType !== 'json') return 'This change needs a data format the website cannot send yet.';

  return null;
};

// "normal" is the everyday level. Any other value is treated as a higher risk (extra confirmation step).
export const isElevatedDanger = (danger?: string): boolean => !!danger && danger.trim().toLowerCase() !== 'normal';

// After a change succeeded: where can the organizer look at the result?
export const getActionResultLink = (action: AssistantAction, result: unknown): string | undefined => {
  if (action.tool === 'prepare_create_draft_event' && result && typeof result === 'object') {
    const id = (result as { id?: unknown }).id;
    if (typeof id === 'string' && /^[0-9a-f-]{8,}$/i.test(id)) return `/events/${id}`;
  }
  return undefined;
};

// Short text about an action, added to the chat history that is sent to the AI, so it knows what happened
// to its earlier proposals (for example that the organizer confirmed it).
export const describeActionForHistory = (title: string, status: string, errorMessage?: string): string => {
  switch (status) {
    case 'done':
      return `[Change "${title}": the organizer confirmed it and it was applied successfully.]`;
    case 'failed':
      return `[Change "${title}": the organizer confirmed it but it failed${errorMessage ? ` (${errorMessage})` : ''}.]`;
    case 'dismissed':
      return `[Change "${title}": the organizer cancelled it.]`;
    case 'superseded':
      return `[Change "${title}": not applied, it was replaced by a newer request.]`;
    case 'running':
      return `[Change "${title}": the organizer confirmed it and it is being applied.]`;
    default:
      return `[Change "${title}": waiting for the organizer to confirm.]`;
  }
};
