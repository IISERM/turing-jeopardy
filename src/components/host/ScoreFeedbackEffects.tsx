import React, { useEffect } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useSpring,
  useTransform,
} from 'framer-motion';

export function useScorePulseControls(
  activeDelta: number | null,
  feedbackKey: number
) {
  const controls = useAnimationControls();

  useEffect(() => {
    if (feedbackKey === 0 || activeDelta === null) return;
    controls.start(
      activeDelta > 0
        ? { y: [0, -3, 0], transition: { duration: 0.28, ease: 'easeOut' } }
        : { x: [0, -4, 4, -2, 2, 0], transition: { duration: 0.32, ease: 'easeInOut' } }
    );
  }, [feedbackKey, activeDelta, controls]);

  return controls;
}

interface ScoreFlashOverlayProps {
  isFlashing: boolean;
  isPositive: boolean;
  feedbackKey: number;
  borderRadius?: string;
}

/** Brief emerald/rose card border & gradient flash when points change. */
export const ScoreFlashOverlay: React.FC<ScoreFlashOverlayProps> = ({
  isFlashing,
  isPositive,
  feedbackKey,
  borderRadius = 'var(--radius-card-inner)',
}) => (
  <AnimatePresence>
    {isFlashing && (
      <motion.div
        key={feedbackKey}
        className="absolute inset-0 pointer-events-none z-10"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0.45 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{
          borderRadius,
          background: isPositive
            ? 'radial-gradient(circle at 80% 35%, rgba(16,185,129,0.28), rgba(16,185,129,0.06) 72%)'
            : 'radial-gradient(circle at 20% 35%, rgba(244,63,94,0.28), rgba(244,63,94,0.06) 72%)',
          boxShadow: isPositive
            ? 'inset 0 0 0 2px rgba(16,185,129,0.9)'
            : 'inset 0 0 0 2px rgba(244,63,94,0.9)',
        }}
      />
    )}
  </AnimatePresence>
);

interface ScoreDeltaPillProps {
  delta: number | null;
  feedbackKey: number;
  size?: 'sm' | 'md';
}

/** Spring-animated `+100` / `−100` delta badge shown next to the updated score. */
export const ScoreDeltaPill: React.FC<ScoreDeltaPillProps> = ({
  delta,
  feedbackKey,
  size = 'md',
}) => {
  const isPositive = (delta ?? 0) > 0;
  const sizeClass =
    size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5';

  return (
    <AnimatePresence mode="popLayout">
      {delta !== null && delta !== 0 && (
        <motion.span
          key={feedbackKey}
          initial={{ opacity: 0, scale: 0.6, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: -6 }}
          transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          className={`shrink-0 rounded-full font-black tabular-nums leading-none border ${sizeClass} ${
            isPositive
              ? 'bg-emerald-500/25 text-emerald-300 border-emerald-400/50'
              : 'bg-rose-500/25 text-rose-300 border-rose-400/50'
          }`}
        >
          {isPositive
            ? `+${delta.toLocaleString()}`
            : `−${Math.abs(delta).toLocaleString()}`}
        </motion.span>
      )}
    </AnimatePresence>
  );
};

interface AnimatedHostScoreProps {
  value: number;
  isFlashing: boolean;
  activeDelta: number | null;
  feedbackKey: number;
  className?: string;
  style?: React.CSSProperties;
  defaultColor?: string;
  suffix?: string;
}

/** Rolls score smoothly and pops briefly whenever a new delta arrives. */
export const AnimatedHostScore: React.FC<AnimatedHostScoreProps> = ({
  value,
  isFlashing,
  activeDelta,
  feedbackKey,
  className = '',
  style,
  defaultColor = '#F1F5F9',
  suffix = '',
}) => {
  const spring = useSpring(value, { stiffness: 260, damping: 26, mass: 0.5 });
  const display = useTransform(spring, (v) => `${Math.round(v).toLocaleString()}${suffix}`);
  const popControls = useAnimationControls();

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    if (feedbackKey === 0) return;
    popControls.start({
      scale: [1, 1.16, 1],
      transition: { duration: 0.32, ease: 'easeOut' },
    });
  }, [feedbackKey, popControls]);

  const color =
    isFlashing && activeDelta
      ? activeDelta > 0
        ? '#34D399'
        : '#FB7185'
      : value < 0
        ? 'var(--color-deduct)'
        : defaultColor;

  return (
    <motion.span
      animate={popControls}
      className={`inline-block tabular-nums transition-colors duration-200 ${className}`}
      style={{ ...style, color }}
    >
      {display}
    </motion.span>
  );
};
