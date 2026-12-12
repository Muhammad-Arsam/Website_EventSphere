import type { Metadata } from 'next';
import EventsOversightDashboard from '@/components/eventsOversight/EventsOversightDashboard';

export const metadata: Metadata = {
  title: 'Eventsphere Events Oversight',
  description: 'Manage your events, drafts, and ticketing',
};

export default function EventsOversightPage() {
  return <EventsOversightDashboard />;
}
