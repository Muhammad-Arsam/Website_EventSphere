// Shared types of the Check-In page.
import type { ScanTicketResponse } from '@/types/event.types';

export type LocationStatus = 'idle' | 'waiting' | 'ready' | 'denied' | 'unavailable' | 'unsupported';

export type ScanResult =
  | { kind: 'success'; data: ScanTicketResponse }
  | { kind: 'error'; message: string; status?: number };

export interface HistoryItem {
  id: number;
  time: string;
  label: string;
  ok: boolean;
}
