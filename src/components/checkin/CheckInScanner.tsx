'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import Link from 'next/link';
import {
    AlertTriangle,
    Camera,
    CameraOff,
    Keyboard,
    Loader2,
    MapPin,
    Plus,
    ScanLine,
    XCircle,
} from 'lucide-react';
import { eventService, ScanTicketError } from '@/api/eventService';
import { usePublishedEventsSync } from '@/hooks/usePublishedEventsSync';
import { analyticsService } from '@/api/analyticsService';
import { getOrgId } from '@/utils/token';
import { EventResponse } from '@/types/event.types';
import { EventAnalytics } from '@/types/analytics.types';
import { StatusMessage } from '@/components/ecommerce/dashboardShared';
import CheckInHero from './CheckInHero';
import CheckInProgress from './CheckInProgress';
import CheckInSkeleton from './CheckInSkeleton';
import RecentScans from './RecentScans';
import ScanBeam from './ScanBeam';
import ScanResultCard from './ScanResultCard';
import type { HistoryItem, LocationStatus, ScanResult } from './checkinTypes';

interface Coords {
    latitude: number;
    longitude: number;
}

const SAME_CODE_COOLDOWN_MS = 5000; // ignore the same QR code again for 5 seconds
const DECODE_INTERVAL_MS = 120; // ~8 decode attempts per second is enough and saves battery

export default function CheckInScanner() {
    // ---------- events ----------
    const [events, setEvents] = useState<EventResponse[]>([]);
    const [selectedEventId, setSelectedEventId] = useState('');
    const [isEventsLoading, setIsEventsLoading] = useState(true);
    const [eventsError, setEventsError] = useState<string | null>(null);

    // ---------- scanner / camera ----------
    const [isScanning, setIsScanning] = useState(false);
    const [isStarting, setIsStarting] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);

    // ---------- location ----------
    const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
    const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null);

    // ---------- scan result ----------
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<ScanResult | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [stats, setStats] = useState<EventAnalytics | null>(null);
    const [manualCode, setManualCode] = useState('');
    const [isRefreshingStats, setIsRefreshingStats] = useState(false);

    // ---------- refs (values needed inside the camera loop without re-creating it) ----------
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const rafRef = useRef<number | null>(null);
    const watchIdRef = useRef<number | null>(null);
    const positionRef = useRef<Coords | null>(null);
    const processingRef = useRef(false); // true while a request is running
    const holdRef = useRef(false); // true while a result card is on screen
    const lastCodeRef = useRef('');
    const lastCodeAtRef = useRef(0);
    const lastDecodeAtRef = useRef(0);
    const historyIdRef = useRef(0);
    const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const selectedEventIdRef = useRef('');
    const submitRef = useRef<(code: string) => void>(() => { });

    const selectedEvent = events.find((e) => e.id === selectedEventId);

    useEffect(() => {
        selectedEventIdRef.current = selectedEventId;
    }, [selectedEventId]);

    // ---------------------------------------------------------------------------
    // Load the organizer's published events (same approach as the Tickets page)
    // ---------------------------------------------------------------------------
    useEffect(() => {
        const orgId = getOrgId();
        if (!orgId) {
            setEventsError('Organization not found. Please log in again.');
            setIsEventsLoading(false);
            return;
        }

        const fetchEvents = async () => {
            try {
                setIsEventsLoading(true);
                const data = await eventService.getOrgEvents(orgId);
                const published = data.filter((e) => e.status === 'PUBLISHED');
                setEvents(published);
                if (published.length > 0) setSelectedEventId(published[0].id);
            } catch (err) {
                setEventsError(err instanceof Error ? err.message : 'Failed to load events.');
            } finally {
                setIsEventsLoading(false);
            }
        };

        fetchEvents();
    }, []);

    // The assistant (or something else) changed data: refresh the event list quietly
    usePublishedEventsSync({ setEvents, setSelectedEventId });

    // ---------------------------------------------------------------------------
    // Check-in counters
    // ---------------------------------------------------------------------------
    const refreshStats = useCallback(async (eventId: string) => {
        try {
            const data = await analyticsService.getEventAnalytics(eventId);
            // ignore the answer if the organizer already switched to another event
            if (eventId === selectedEventIdRef.current) setStats(data);
        } catch {
            // counters are optional; never block scanning because of them
        }
    }, []);

    useEffect(() => {
        setStats(null);
        if (selectedEventId) refreshStats(selectedEventId);
    }, [selectedEventId, refreshStats]);

    // ---------------------------------------------------------------------------
    // Location (the scan endpoint expects the scanner's latitude / longitude)
    // ---------------------------------------------------------------------------
    const startLocationWatch = useCallback(() => {
        if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
            setLocationStatus('unsupported');
            return;
        }
        if (watchIdRef.current !== null) return;

        setLocationStatus('waiting');
        watchIdRef.current = navigator.geolocation.watchPosition(
            (pos) => {
                positionRef.current = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
                setLocationAccuracy(Math.round(pos.coords.accuracy));
                setLocationStatus('ready');
            },
            (err) => {
                // keep using the last good position if we already have one
                if (positionRef.current) return;
                setLocationStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
            },
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 }
        );
    }, []);

    const stopLocationWatch = useCallback(() => {
        if (watchIdRef.current !== null && typeof navigator !== 'undefined') {
            navigator.geolocation.clearWatch(watchIdRef.current);
        }
        watchIdRef.current = null;
    }, []);

    // One-time position request, used when the organizer types a code manually
    const getPositionOnce = useCallback((): Promise<Coords | null> => {
        return new Promise((resolve) => {
            if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
                setLocationStatus('unsupported');
                resolve(null);
                return;
            }
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
                    positionRef.current = coords;
                    setLocationAccuracy(Math.round(pos.coords.accuracy));
                    setLocationStatus('ready');
                    resolve(coords);
                },
                (err) => {
                    setLocationStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
                    resolve(null);
                },
                { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
            );
        });
    }, []);

    // ---------------------------------------------------------------------------
    // Sending the scan to the backend
    // ---------------------------------------------------------------------------
    const clearResult = useCallback(() => {
        if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
        holdRef.current = false;
        setResult(null);
    }, []);

    const addHistory = useCallback((label: string, ok: boolean) => {
        historyIdRef.current += 1;
        const item: HistoryItem = {
            id: historyIdRef.current,
            time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }),
            label,
            ok,
        };
        setHistory((prev) => [item, ...prev].slice(0, 10));
    }, []);

    const submitCode = useCallback(
        async (rawCode: string) => {
            const code = rawCode.trim();
            const eventId = selectedEventIdRef.current;
            if (!code || !eventId || processingRef.current) return;

            // Same QR code seen again within a few seconds -> ignore (camera sees it many times)
            const now = Date.now();
            if (code === lastCodeRef.current && now - lastCodeAtRef.current < SAME_CODE_COOLDOWN_MS) return;
            lastCodeRef.current = code;
            lastCodeAtRef.current = now;

            processingRef.current = true;
            holdRef.current = true;
            setIsProcessing(true);
            setResult(null);
            if (clearTimerRef.current) clearTimeout(clearTimerRef.current);

            try {
                // Use the live position if we have one, otherwise try once.
                const coords = positionRef.current ?? (await getPositionOnce());

                // The backend needs the scanner's latitude and longitude (it crashes without them),
                // so do not send the request until we have a location.
                if (!coords) {
                    const message =
                        'Location is required to check in attendees. Allow location access for this site in your browser, then scan again.';
                    setResult({ kind: 'error', message });
                    addHistory(message, false);
                    lastCodeRef.current = ''; // allow the same QR code to be retried right away
                    return;
                }

                const data = await eventService.scanTicket(eventId, {
                    qrCodeHash: code,
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                });

                setResult({ kind: 'success', data });
                addHistory(`${data.assignedName} (${data.tierName})`, true);
                if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(80);
                refreshStats(eventId);
            } catch (err) {
                const message = err instanceof Error ? err.message : 'Check-in failed.';
                const status = err instanceof ScanTicketError ? err.status : undefined;
                setResult({ kind: 'error', message, status });
                addHistory(message, false);
                if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate([100, 60, 100]);
                // errors stay on screen until the organizer taps "Scan next"
            } finally {
                processingRef.current = false;
                setIsProcessing(false);
            }
        },
        [addHistory, getPositionOnce, refreshStats]
    );

    // keep the latest submit function available to the camera loop
    useEffect(() => {
        submitRef.current = submitCode;
    }, [submitCode]);

    // ---------------------------------------------------------------------------
    // Camera loop
    // ---------------------------------------------------------------------------
    const tick = useCallback(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const now = performance.now();

        if (
            video &&
            canvas &&
            video.readyState === video.HAVE_ENOUGH_DATA &&
            !holdRef.current &&
            !processingRef.current &&
            now - lastDecodeAtRef.current >= DECODE_INTERVAL_MS
        ) {
            lastDecodeAtRef.current = now;

            // Scale the frame down: jsQR is much faster on ~640px images
            const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
            const width = Math.max(1, Math.floor(video.videoWidth * scale));
            const height = Math.max(1, Math.floor(video.videoHeight * scale));
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
                ctx.drawImage(video, 0, 0, width, height);
                const image = ctx.getImageData(0, 0, width, height);
                const found = jsQR(image.data, width, height, { inversionAttempts: 'dontInvert' });
                if (found && found.data) submitRef.current(found.data);
            }
        }

        rafRef.current = requestAnimationFrame(tick);
    }, []);

    const stopScanner = useCallback(() => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        stopLocationWatch();
        setIsScanning(false);
    }, [stopLocationWatch]);

    const startScanner = async () => {
        setCameraError(null);

        if (!selectedEventId) return;
        if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
            setCameraError(
                'The camera is not available in this browser or this page is not secure. Open the site over HTTPS (or localhost) in a modern browser.'
            );
            return;
        }

        try {
            setIsStarting(true);
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' } }, // back camera on phones
                audio: false,
            });
            streamRef.current = stream;

            const video = videoRef.current;
            if (!video) {
                stream.getTracks().forEach((t) => t.stop());
                return;
            }
            video.srcObject = stream;
            await video.play();

            startLocationWatch();
            setIsScanning(true);
            rafRef.current = requestAnimationFrame(tick);
        } catch (err) {
            const name = err instanceof DOMException ? err.name : '';
            if (name === 'NotAllowedError' || name === 'SecurityError') {
                setCameraError('Camera permission was denied. Allow camera access in your browser settings and try again.');
            } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
                setCameraError('No camera was found on this device.');
            } else if (name === 'NotReadableError') {
                setCameraError('The camera is being used by another app. Close it and try again.');
            } else {
                setCameraError('Could not start the camera.');
            }
        } finally {
            setIsStarting(false);
        }
    };

    // Always release the camera, GPS and timers when leaving the page
    useEffect(() => {
        return () => {
            if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
            streamRef.current?.getTracks().forEach((track) => track.stop());
            if (watchIdRef.current !== null && typeof navigator !== 'undefined') {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
            if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
        };
    }, []);

    const handleEventChange = (id: string) => {
        stopScanner();
        clearResult();
        setHistory([]);
        lastCodeRef.current = '';
        setSelectedEventId(id);
    };

    // Refresh button in the hero: loads the check-in counters again
    const handleRefresh = async () => {
        if (!selectedEventId) return;
        setIsRefreshingStats(true);
        await refreshStats(selectedEventId);
        setIsRefreshingStats(false);
    };

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!manualCode.trim()) return;
        submitCode(manualCode);
        setManualCode('');
    };

    // ---------------------------------------------------------------------------
    // UI helpers
    // ---------------------------------------------------------------------------
    const errorHint = (status?: number): string | null => {
        if (status === 401) return 'Your session has expired. Please sign in again.';
        if (status === 403) return 'You do not have permission to check in attendees for this event.';
        return null;
    };

    const locationLabel: Record<LocationStatus, string> = {
        idle: 'Location is requested when you start scanning.',
        waiting: 'Getting your location...',
        ready: `Location ready${locationAccuracy !== null ? ` (accuracy about ${locationAccuracy} m)` : ''}.`,
        denied: 'Location permission denied. Allow location for this site to check attendees in.',
        unavailable: 'Could not get your location. Check that location is turned on for your device.',
        unsupported: 'This browser does not support location.',
    };

    // ---------------------------------------------------------------------------
    // Render
    // ---------------------------------------------------------------------------
    if (isEventsLoading) return <CheckInSkeleton />;

    if (eventsError) {
        return <StatusMessage variant="error" title="Could not load events" text={eventsError} />;
    }

    if (events.length === 0) {
        return (
            <StatusMessage
                variant="empty"
                title="No Published Events"
                text="Publish an event to start checking attendees in."
            >
                <Link
                    href="/events"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                    <Plus className="h-4 w-4" /> Go to Events
                </Link>
            </StatusMessage>
        );
    }

    const eventHasNoCoordinates =
        selectedEvent && (selectedEvent.lat === undefined || selectedEvent.lat === null || selectedEvent.lon === undefined || selectedEvent.lon === null);

    // Color of the location chip on the camera card
    const locationTone: Record<LocationStatus, string> = {
        idle: 'bg-gray-100 text-gray-600 ring-gray-200 dark:bg-white/5 dark:text-gray-300 dark:ring-white/10',
        waiting: 'bg-amber-50 text-amber-700 ring-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20',
        ready: 'bg-brand-50 text-brand-700 ring-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:ring-brand-500/30',
        denied: 'bg-red-50 text-red-600 ring-red-100 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20',
        unavailable: 'bg-red-50 text-red-600 ring-red-100 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20',
        unsupported: 'bg-red-50 text-red-600 ring-red-100 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20',
    };

    return (
        <div className="space-y-6">
            <CheckInHero
                events={events}
                selectedEvent={selectedEvent}
                selectedEventId={selectedEventId}
                onSelect={handleEventChange}
                isScanning={isScanning}
                loading={isRefreshingStats}
                onReload={handleRefresh}
            />

            {eventHasNoCoordinates && (
                <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                        This event has no venue coordinates saved. If the server compares your location with the venue, check-ins may
                        be rejected. Add the venue location in the event details first.
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* LEFT: camera + manual entry */}
                <div className="space-y-6">
                    <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-white/3">
                        {/* The video and canvas stay in the page all the time (the camera loop needs them) */}
                        <div className="relative aspect-square w-full overflow-hidden bg-brand-950 sm:aspect-video lg:aspect-square">
                            <video ref={videoRef} muted playsInline className={`h-full w-full object-cover ${isScanning ? '' : 'hidden'}`} />
                            <canvas ref={canvasRef} className="hidden" />

                            {/* Status chip on the camera */}
                            <div className="absolute left-3 top-3 z-10">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-md">
                                    <span className={`h-1.5 w-1.5 rounded-full ${isScanning ? 'animate-pulse bg-brand-300' : 'bg-gray-400'}`} />
                                    {isScanning ? 'Scanning' : 'Camera off'}
                                </span>
                            </div>

                            {isScanning && (
                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                    <div className="relative h-3/5 w-3/5 rounded-3xl shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]">
                                        {/* Four corners */}
                                        <span className="absolute -left-0.5 -top-0.5 h-8 w-8 rounded-tl-2xl border-l-4 border-t-4 border-brand-300" />
                                        <span className="absolute -right-0.5 -top-0.5 h-8 w-8 rounded-tr-2xl border-r-4 border-t-4 border-brand-300" />
                                        <span className="absolute -bottom-0.5 -left-0.5 h-8 w-8 rounded-bl-2xl border-b-4 border-l-4 border-brand-300" />
                                        <span className="absolute -bottom-0.5 -right-0.5 h-8 w-8 rounded-br-2xl border-b-4 border-r-4 border-brand-300" />
                                        {/* Moving scan line: only moves while the camera is ready for the next ticket */}
                                        <ScanBeam active={!isProcessing && !result} />
                                    </div>
                                </div>
                            )}

                            {isScanning && isProcessing && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/55 backdrop-blur-[2px]">
                                    <Loader2 className="h-10 w-10 animate-spin text-white" />
                                </div>
                            )}

                            {!isScanning && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-linear-to-br from-brand-950 via-brand-900 to-brand-800 p-6 text-center text-white/85">
                                    <div
                                        className="pointer-events-none absolute inset-0 opacity-60"
                                        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
                                        aria-hidden="true"
                                    />
                                    <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 ring-1 ring-white/20 backdrop-blur-md">
                                        <ScanLine className="h-10 w-10 text-brand-200" />
                                    </span>
                                    <p className="relative max-w-xs text-sm">The camera is off. Start scanning to check attendees in.</p>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 p-5">
                            {cameraError && (
                                <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-100 bg-red-50 p-3 text-sm text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
                                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{cameraError}</span>
                                </div>
                            )}

                            {isScanning ? (
                                <button
                                    onClick={stopScanner}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white px-5 py-3.5 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-[0.98] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-red-500/10"
                                >
                                    <CameraOff className="h-4 w-4" />
                                    Stop scanning
                                </button>
                            ) : (
                                <button
                                    onClick={startScanner}
                                    disabled={isStarting}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-br from-brand-600 to-brand-500 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-brand-950/15 transition-all hover:from-brand-700 hover:to-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isStarting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                                    {isStarting ? 'Starting camera...' : 'Start scanning'}
                                </button>
                            )}

                            <div className={`flex items-start gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium ring-1 ${locationTone[locationStatus]}`}>
                                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                                <span>{locationLabel[locationStatus]}</span>
                            </div>
                        </div>
                    </div>

                    {/* Manual entry fallback */}
                    <form
                        onSubmit={handleManualSubmit}
                        className="rounded-3xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-white/3"
                    >
                        <div className="mb-3 flex items-center gap-2.5 text-sm font-bold text-gray-900 dark:text-white">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                                <Keyboard className="h-4 w-4" />
                            </span>
                            Enter code manually
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <input
                                type="text"
                                value={manualCode}
                                onChange={(e) => setManualCode(e.target.value)}
                                placeholder="Paste the ticket QR code value"
                                autoComplete="off"
                                aria-label="Ticket QR code value"
                                className="h-12 w-full rounded-2xl border border-gray-200 bg-white px-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-400 focus:outline-hidden focus:ring-4 focus:ring-brand-500/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            />
                            <button
                                type="submit"
                                disabled={!manualCode.trim() || isProcessing}
                                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-linear-to-br from-brand-600 to-brand-500 px-6 text-sm font-semibold text-white shadow-md shadow-brand-950/15 transition-all hover:from-brand-700 hover:to-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                Check in
                            </button>
                        </div>
                    </form>
                </div>

                {/* RIGHT: result, progress, history */}
                <div className="space-y-6">
                    <ScanResultCard
                        result={result}
                        isProcessing={isProcessing}
                        hint={result?.kind === 'error' ? errorHint(result.status) : null}
                        onNext={clearResult}
                    />

                    {stats && <CheckInProgress stats={stats} />}

                    <RecentScans history={history} />
                </div>
            </div>
        </div>
    );
}
