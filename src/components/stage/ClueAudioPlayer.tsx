import React, { useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

interface ClueAudioPlayerProps {
  src: string;
}

/**
 * Renders clue-specific audio on Stage synced to the global master volume and mute state.
 */
export const ClueAudioPlayer: React.FC<ClueAudioPlayerProps> = ({ src }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const masterVolume = useGameStore((s) => s.masterVolume);
  const isMuted = useGameStore((s) => s.isMuted);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const effective = isMuted || masterVolume <= 0.01 ? 0 : Math.max(0, Math.min(1, masterVolume));
    el.volume = effective;
    el.muted = effective === 0;
  }, [masterVolume, isMuted]);

  return (
    <div
      className="flex items-center gap-3 px-6 py-3 rounded-full"
      style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)' }}
    >
      <Volume2 className="w-6 h-6 animate-pulse" style={{ color: '#FFFFFF' }} />
      <audio ref={audioRef} controls autoPlay src={src} className="h-10" />
    </div>
  );
};
