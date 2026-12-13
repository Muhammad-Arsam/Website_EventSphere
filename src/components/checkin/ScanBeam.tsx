'use client';

import { useEffect } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';

// The moving green line inside the scan frame.
// active = true  -> the camera is ready for the next ticket, the line moves.
// active = false -> a ticket was just scanned (or is being checked), the line freezes
//                   where it is until the person presses "Scan next".
export default function ScanBeam({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  const controls = useAnimationControls();

  useEffect(() => {
    if (reduceMotion) return;
    if (active) {
      controls.start({
        top: ['6%', '94%'],
        transition: { duration: 2.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
      });
    } else {
      controls.stop();
    }
  }, [active, controls, reduceMotion]);

  if (reduceMotion) return null;

  return (
    <motion.span
      className="absolute inset-x-3 h-0.5 rounded-full bg-brand-300 shadow-[0_0_14px_3px_rgba(111,207,151,0.75)]"
      initial={{ top: '6%' }}
      animate={controls}
    />
  );
}
