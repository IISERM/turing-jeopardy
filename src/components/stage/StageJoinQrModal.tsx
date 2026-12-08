import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Wifi } from 'lucide-react';
import { generateQrMatrix } from '../../utils/qrCode';
import { TactilePillButton } from '../ui/TactilePillButton';

interface StageJoinQrModalProps {
  joinUrl: string | null;
  connectedCount: number;
}

const QUIET_ZONE = 4;

export const StageJoinQrModal: React.FC<StageJoinQrModalProps> = ({
  joinUrl,
  connectedCount,
}) => {
  const qrSvg = useMemo(() => {
    if (!joinUrl) return null;
    try {
      const matrix = generateQrMatrix(joinUrl);
      const size = matrix.length;
      const viewBoxSize = size + QUIET_ZONE * 2;
      const paths: string[] = [];

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (matrix[r][c]) {
            paths.push(`M${c + QUIET_ZONE},${r + QUIET_ZONE}h1v1h-1z`);
          }
        }
      }

      return { viewBoxSize, pathData: paths.join('') };
    } catch {
      return null;
    }
  }, [joinUrl]);

  return (
    <AnimatePresence>
      {joinUrl && (
        <motion.div
          key="stage-join-qr-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-8 select-none"
          style={{
            background: 'rgba(5, 5, 10, 0.86)',
            backdropFilter: 'blur(8px)',
            fontFamily: 'var(--font-display)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="w-full max-w-xl rounded-2xl p-8 md:p-10 flex flex-col items-center text-center gap-6"
            style={{
              background: 'var(--color-cat-header)',
              border: '2px solid var(--color-cat-border)',
              borderBottom: '6px solid var(--color-cat-border)',
            }}
          >
            {/* Headline */}
            <div className="space-y-1.5">
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-wider text-white">
                Scan to Join
              </h2>
              <p className="text-sm md:text-base font-medium text-white/75">
                Connect to the local Wi-Fi network and scan with your phone camera
              </p>
            </div>

            {/* Crisp white QR code container */}
            {qrSvg && (
              <div
                className="p-4 rounded-xl bg-white"
                style={{ border: '2px solid var(--color-cat-border)' }}
              >
                <svg
                  viewBox={`0 0 ${qrSvg.viewBoxSize} ${qrSvg.viewBoxSize}`}
                  className="w-60 h-60 md:w-72 md:h-72 block"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={`QR code for ${joinUrl}`}
                >
                  <rect width={qrSvg.viewBoxSize} height={qrSvg.viewBoxSize} fill="#FFFFFF" />
                  <path d={qrSvg.pathData} fill="var(--color-studio-black)" />
                </svg>
              </div>
            )}

            {/* Join URL & Live Connected Teams */}
            <div className="w-full flex flex-col items-center gap-4">
              <div
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg max-w-full"
                style={{
                  background: 'var(--color-tile-answered)',
                  border: '1px solid var(--color-cat-border)',
                }}
              >
                <Wifi className="w-4 h-4 shrink-0" style={{ color: 'var(--color-tile-border)' }} />
                <span className="text-lg md:text-2xl font-extrabold tracking-wide text-white truncate">
                  {joinUrl}
                </span>
              </div>

              <TactilePillButton interactive={false} aria-live="polite">
                <Users className="w-4 h-4 shrink-0" />
                <span>
                  {connectedCount} {connectedCount === 1 ? 'Team' : 'Teams'} Connected
                </span>
              </TactilePillButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
