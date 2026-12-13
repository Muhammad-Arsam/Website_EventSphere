'use client';

import { useEffect, useRef } from 'react';
import { animate, useReducedMotion, type AnimationPlaybackControls } from 'framer-motion';

// The moving scan line inside the scan frame.
//
// Why it is smooth: the line moves with a CSS transform (translateY), not with "top".
// A transform never makes the browser re-calculate the page layout, and the browser can run it on the
// graphics card, so it stays smooth even while the camera and the QR decoder are busy.
//
// active = true  -> the camera is ready for the next ticket, the line moves up and down.
// active = false -> a ticket was just scanned (or is being checked): the line freezes where it is
//                   and continues from the same spot after "Scan next" is pressed.
export default function ScanBeam({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  const layerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
    if (active) controlsRef.current?.play();
    else controlsRef.current?.pause();
  }, [active]);

  useEffect(() => {
    const layer = layerRef.current;
    if (reduceMotion || !layer) return;

    // The layer is as tall as the scan frame, so a percentage here means "percent of the frame height".
    const controls = animate(
      layer,
      { transform: ['translateY(3%)', 'translateY(97%)'] },
      { duration: 2.6, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
    );
    if (!activeRef.current) controls.pause();
    controlsRef.current = controls;

    return () => {
      controls.stop();
      controlsRef.current = null;
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <div className="pointer-events-none absolute inset-x-2 inset-y-0 overflow-visible" aria-hidden="true">
      {/* This layer is the one that moves. Its first child (the line) sits at its top edge. */}
      <div ref={layerRef} className="absolute inset-0 will-change-transform" style={{ transform: 'translateY(3%)' }}>
        <div className="absolute inset-x-0 top-0 h-14 -translate-y-1/2">
          {/* Soft glow above and below the line */}
          <div className="absolute inset-0 bg-linear-to-b from-transparent via-brand-300/25 to-transparent" />
          {/* The line itself: bright in the middle, fading at both ends */}
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-linear-to-r from-transparent via-brand-200 to-transparent shadow-[0_0_16px_4px_rgba(111,207,151,0.55)]" />
        </div>
      </div>
    </div>
  );
}
