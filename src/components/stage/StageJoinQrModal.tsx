import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Users, Wifi } from 'lucide-react';
import { generateQrMatrix } from '../../utils/qrCode';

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
            backdropFilter: 'blur(10px)',
            fontFamily: 'var(--font-display)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="w-full max-w-xl rounded-2xl p-8 md:p-10 flex flex-col items-center text-center gap-6"
            style={{
              background: 'linear-gradient(160deg, #3D001D 0%, #14050D 65%, #260013 100%)',
              border: '2px solid var(--color-tile-border)',
              boxShadow: '0 0 60px rgba(174, 0, 82, 0.45), 0 24px 64px rgba(0, 0, 0, 0.75)',
            }}
          >
            {/* Top broadcast pill */}
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full"
              style={{
                background: 'var(--turing-hotpink-soft)',
                border: '1px solid var(--turing-hotpink-border)',
              }}
            >
              <QrCode className="w-4 h-4" style={{ color: '#FF5CA8' }} />
              <span className="text-xs font-black uppercase tracking-widest text-[#FF5CA8]">
                Player Buzzer Join
              </span>
            </div>

            {/* Headline */}
            <div className="space-y-1.5">
              <h2
                className="text-3xl md:text-4xl font-black uppercase tracking-wider text-white"
                style={{ filter: 'drop-shadow(0 3px 0 rgba(0,0,0,0.8))' }}
              >
                Scan to Join
              </h2>
              <p className="text-sm md:text-base font-medium text-white/70">
                Connect to the local Wi-Fi network and scan with your phone camera
              </p>
            </div>

            {/* Crisp white QR code container */}
            {qrSvg && (
              <div
                className="p-4 rounded-xl bg-white"
                style={{
                  border: '3px solid rgba(255, 255, 255, 0.92)',
                  boxShadow: '0 12px 36px rgba(0, 0, 0, 0.55)',
                }}
              >
                <svg
                  viewBox={`0 0 ${qrSvg.viewBoxSize} ${qrSvg.viewBoxSize}`}
                  className="w-60 h-60 md:w-72 md:h-72 block"
                  shapeRendering="crispEdges"
                  role="img"
                  aria-label={`QR code for ${joinUrl}`}
                >
                  <rect width={qrSvg.viewBoxSize} height={qrSvg.viewBoxSize} fill="#FFFFFF" />
                  <path d={qrSvg.pathData} fill="#05050A" />
                </svg>
              </div>
            )}

            {/* Join URL & Live Connected Teams */}
            <div className="w-full flex flex-col items-center gap-3">
              <div
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg max-w-full"
                style={{
                  background: 'rgba(5, 5, 10, 0.72)',
                  border: '1px solid var(--color-cat-border)',
                }}
              >
                <Wifi className="w-4 h-4 shrink-0" style={{ color: '#FF5CA8' }} />
                <span className="text-lg md:text-2xl font-extrabold tracking-wide text-white truncate">
                  {joinUrl}
                </span>
              </div>

              <div
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
                style={{
                  background: 'rgba(16, 185, 129, 0.14)',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  color: 'var(--color-award)',
                }}
              >
                <Users className="w-3.5 h-3.5" />
                {connectedCount} {connectedCount === 1 ? 'Team' : 'Teams'} Connected
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
