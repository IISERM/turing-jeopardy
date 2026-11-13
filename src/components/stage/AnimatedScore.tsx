import React, { useEffect, useRef } from 'react';
import {
  useSpring,
  useTransform,
  motion,
  MotionValue,
} from 'framer-motion';

/** Formats a MotionValue<number> into a locale string for display. */
function useFormattedValue(mv: MotionValue<number>): MotionValue<string> {
  return useTransform(mv, (v) => Math.round(v).toLocaleString());
}

interface AnimatedScoreProps {
  value: number;
  isNegative: boolean;
}

/**
 * Smoothly rolls score up/down over ~400ms using Framer Motion spring.
 * Uses tabular-nums so digits never jitter horizontally.
 */
export const AnimatedScore: React.FC<AnimatedScoreProps> = ({ value, isNegative }) => {
  const spring = useSpring(value, { stiffness: 180, damping: 22, mass: 0.6 });
  const display = useFormattedValue(spring);

  // Update spring target whenever value changes
  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return (
    <motion.span
      className="font-black tabular-nums leading-none"
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
        color: isNegative ? '#FB7185' : '#FFFFFF',
      }}
    >
      {display}
    </motion.span>
  );
};
