'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { eventService } from '@/api/eventService';
import { usePublishedEventsSync } from '@/hooks/usePublishedEventsSync';
import { emailService } from '@/api/emailService';
import { EventResponse } from '@/types/event.types';
import { BroadcastRecord } from '@/types/email.types';
import Alert from '@/components/ui/alert/Alert';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';
import EmailHero from './EmailHero';
import EmailSkeleton from './EmailSkeleton';
import ComposePanel, { type EmailType } from './ComposePanel';
import BroadcastHistory from './BroadcastHistory';

const errorText = (err: unknown, fallback: string) => (err instanceof Error && err.message ? err.message : fallback);

export default function EmailBroadcast() {
    const [events, setEvents] = useState<EventResponse[]>([]);
    const [selectedEventId, setSelectedEventId] = useState<string>('');
    const [isEventsLoading, setIsEventsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isFetchingBroadcasts, setIsFetchingBroadcasts] = useState(false);
    const [broadcasts, setBroadcasts] = useState<BroadcastRecord[]>([]);

    // Alert state
    const [alert, setAlert] = useState<{
        variant: 'success' | 'error' | 'warning' | 'info';
        title: string;
        message: string;
    } | null>(null);
    const [alertKey, setAlertKey] = useState(0); // force remount

    const showAlert = (
        variant: 'success' | 'error' | 'warning' | 'info',
        title: string,
        message: string
    ) => {
        setAlert({ variant, title, message });
        setAlertKey(prev => prev + 1);
    };

    // Email form states
    const [emailType, setEmailType] = useState<EmailType>('broadcast');
    const [subject, setSubject] = useState('');
    const [messageBody, setMessageBody] = useState('');
    const [customEmails, setCustomEmails] = useState<string[]>([]);
    const [customEmailInput, setCustomEmailInput] = useState('');

    // Fetch events (only published)
    useEffect(() => {
        const orgId = localStorage.getItem('orgId');
        if (!orgId) {
            showAlert('error', 'Organization Error', 'Organization not found. Please log in again.');
            setIsEventsLoading(false);
            return;
        }

        const fetchEvents = async () => {
            try {
                setIsEventsLoading(true);
                const data = await eventService.getOrgEvents(orgId);
                const published = data.filter(e => e.status === 'PUBLISHED');
                setEvents(published);
                if (published.length > 0) {
                    setSelectedEventId(published[0].id);
                }
            } catch (err) {
                showAlert('error', 'Loading Failed', errorText(err, 'Failed to load events.'));
            } finally {
                setIsEventsLoading(false);
            }
        };
        fetchEvents();
    }, []);

    // The assistant (or something else) changed data: refresh the event list quietly
    usePublishedEventsSync({ setEvents, setSelectedEventId });

    // Only the newest history request may change the screen
    const historyRequestId = useRef(0);

    // Load the announcement history of the selected event
    const loadBroadcasts = useCallback(async (clearFirst: boolean) => {
        if (!selectedEventId) return;
        const id = ++historyRequestId.current;
        if (clearFirst) setBroadcasts([]);
        try {
            setIsFetchingBroadcasts(true);
            const data = await emailService.getAllBroadcasts(selectedEventId);
            if (id !== historyRequestId.current) return;
            setBroadcasts(data);
        } catch (err) {
            if (id !== historyRequestId.current) return;
            console.error(err);
            setBroadcasts([]);
        } finally {
            if (id === historyRequestId.current) setIsFetchingBroadcasts(false);
        }
    }, [selectedEventId]);

    // Fetch broadcast history when event changes
    useEffect(() => {
        loadBroadcasts(true);
        return () => {
            historyRequestId.current += 1; // ignore a response that arrives after the page was closed
        };
    }, [loadBroadcasts]);

    const handleAddCustomEmail = () => {
        if (customEmailInput.trim() && !customEmails.includes(customEmailInput.trim())) {
            setCustomEmails([...customEmails, customEmailInput.trim()]);
            setCustomEmailInput('');
        }
    };

    const handleRemoveCustomEmail = (email: string) => {
        setCustomEmails(customEmails.filter(e => e !== email));
    };

    const handleSendEmail = async () => {
        if (!selectedEventId) return;
        if (!subject.trim() || !messageBody.trim()) {
            showAlert('error', 'Missing Fields', 'Subject and message body are required.');
            return;
        }
        if (emailType === 'custom' && customEmails.length === 0) {
            showAlert('error', 'No Recipients', 'At least one recipient email is required for custom email.');
            return;
        }

        setIsSending(true);

        try {
            if (emailType === 'broadcast') {
                await emailService.sendBroadcastEmail(selectedEventId, {
                    subject,
                    messageBody,
                });
                showAlert('success', 'Broadcast Sent', 'Broadcast email sent to all attendees!');
            } else {
                await emailService.sendCustomEmail(selectedEventId, {
                    email: customEmails,
                    subject,
                    messageBody,
                });
                showAlert('success', 'Email Sent', 'Custom email sent successfully!');
            }
            // Clear form after successful send
            setSubject('');
            setMessageBody('');
            setCustomEmails([]);
            // Refresh broadcast list
            const updated = await emailService.getAllBroadcasts(selectedEventId);
            setBroadcasts(updated);
        } catch (err) {
            showAlert('error', 'Send Failed', errorText(err, 'Failed to send email.'));
        } finally {
            setIsSending(false);
        }
    };

    const selectedEvent = events.find(e => e.id === selectedEventId);

    if (isEventsLoading) return <EmailSkeleton />;

    if (events.length === 0) {
        return (
            <>
                {alert && (
                    <div className="fixed top-6 right-6 z-99999 w-full max-w-sm drop-shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
                        <Alert key={alertKey} variant={alert.variant} title={alert.title} message={alert.message} />
                    </div>
                )}
                <StatusMessage
                    variant="empty"
                    title="No Published Events"
                    text="Publish an event to enable email broadcasts."
                >
                    <Link
                        href="/events"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                        <Plus className="h-4 w-4" /> Go to Events
                    </Link>
                </StatusMessage>
            </>
        );
    }

    return (
        <div className="space-y-6 pb-20">
            {/* Toast Alerts */}
            {alert && (
                <div className="fixed top-6 right-6 z-99999 w-full max-w-sm drop-shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
                    <Alert
                        key={alertKey}
                        variant={alert.variant}
                        title={alert.title}
                        message={alert.message}
                    />
                </div>
            )}

            <EmailHero
                events={events}
                selectedEvent={selectedEvent}
                selectedEventId={selectedEventId}
                onSelect={setSelectedEventId}
                loading={isFetchingBroadcasts}
                onReload={() => loadBroadcasts(false)}
            />

            <ComposePanel
                eventTitle={selectedEvent?.title ?? 'this event'}
                emailType={emailType}
                onEmailType={setEmailType}
                subject={subject}
                onSubject={setSubject}
                messageBody={messageBody}
                onMessageBody={setMessageBody}
                customEmails={customEmails}
                customEmailInput={customEmailInput}
                onCustomEmailInput={setCustomEmailInput}
                onAddEmail={handleAddCustomEmail}
                onRemoveEmail={handleRemoveCustomEmail}
                isSending={isSending}
                onSend={handleSendEmail}
            />

            {/* key = start again from the first 10 whenever another event is picked */}
            <BroadcastHistory key={selectedEventId} broadcasts={broadcasts} loading={isFetchingBroadcasts} />
        </div>
    );
}
