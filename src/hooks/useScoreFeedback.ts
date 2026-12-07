import { useEffect, useRef, useState } from 'react';

const FLASH_DURATION_MS = 850;
const DELTA_DURATION_MS = 2200;

export interface ScoreFeedback {
  /** Briefly true right after points are added or deducted (for flash/pulse). */
  isFlashing: boolean;
  /** Signed non-zero delta currently being displayed, or null when expired. */
  activeDelta: number | null;
  /** Increments on every new point event to re-trigger animations on rapid clicks. */
  feedbackKey: number;
}

/**
 * Tracks fresh score-change events from `team.lastDelta` / `team.lastDeltaTimestamp`
 * and automatically expires both the flash and floating delta badge.
 */
export function useScoreFeedback(
  lastDelta?: number,
  lastDeltaTimestamp?: number
): ScoreFeedback {
  const [isFlashing, setIsFlashing] = useState(false);
  const [activeDelta, setActiveDelta] = useState<number | null>(null);
  const [feedbackKey, setFeedbackKey] = useState(0);
  const lastSeenTsRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!lastDelta || !lastDeltaTimestamp) {
      lastSeenTsRef.current = undefined;
      setIsFlashing(false);
      setActiveDelta(null);
      return;
    }

    if (lastSeenTsRef.current === lastDeltaTimestamp) return;

    const elapsed = Date.now() - lastDeltaTimestamp;
    lastSeenTsRef.current = lastDeltaTimestamp;
    if (elapsed >= DELTA_DURATION_MS) return;

    setActiveDelta(lastDelta);
    setFeedbackKey((k) => k + 1);

    const remainingFlash = Math.max(0, FLASH_DURATION_MS - elapsed);
    const remainingDelta = Math.max(0, DELTA_DURATION_MS - elapsed);

    setIsFlashing(remainingFlash > 0);

    const flashTimer =
      remainingFlash > 0
        ? window.setTimeout(() => setIsFlashing(false), remainingFlash)
        : undefined;
    const deltaTimer = window.setTimeout(() => setActiveDelta(null), remainingDelta);

    return () => {
      if (flashTimer !== undefined) window.clearTimeout(flashTimer);
      window.clearTimeout(deltaTimer);
    };
  }, [lastDelta, lastDeltaTimestamp]);

  return { isFlashing, activeDelta, feedbackKey };
}
