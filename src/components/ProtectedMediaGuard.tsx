import React from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { useScreenProtection } from '../services/screenProtection';

interface ProtectedMediaGuardProps {
  active: boolean;
  /** Render diagonal monochrome Pozora PRO security pattern over live DOM media (e.g. camera video) */
  showPatternOverlay?: boolean;
  /** Compact banner label when protected preview is active */
  bannerText: string;
  /** Action label on the compact banner (e.g. Unlock Premium) */
  unlockLabel: string;
  /** Privacy shield title shown when screenshot/defocus is detected */
  shieldTitle: string;
  /** Privacy shield subtitle */
  shieldBody: string;
  /** Optional secondary reset action label (e.g. switch back to free filter) */
  clearLabel?: string;
  onUnlock: () => void;
  onClearEffect?: () => void;
  className?: string;
  children: React.ReactNode;
}

export const ProtectedMediaGuard: React.FC<ProtectedMediaGuardProps> = ({
  active,
  showPatternOverlay = false,
  bannerText,
  unlockLabel,
  shieldTitle,
  shieldBody,
  clearLabel,
  onUnlock,
  onClearEffect,
  className = '',
  children,
}) => {
  const { shieldActive, dismissShield } = useScreenProtection(active);

  const blockMediaExtraction = (e: React.SyntheticEvent) => {
    if (!active) return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div
      className={`relative ${active ? 'poz-protected-media select-none' : ''} ${className}`}
      onContextMenu={blockMediaExtraction}
      onDragStart={blockMediaExtraction}
      onCopy={blockMediaExtraction}
    >
      {children}

      {/* Unremovable monochrome diagonal anti-screenshot security grid (for live <video> / lightbox media) */}
      {active && showPatternOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
        >
          <svg
            className="w-full h-full opacity-45"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
          >
            <defs>
              <pattern
                id="poz-pro-guard-pattern"
                width="160"
                height="120"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-28)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="160"
                  y2="0"
                  stroke="rgba(243,244,246,0.16)"
                  strokeWidth="0.75"
                />
                <text
                  x="14"
                  y="56"
                  fill="rgba(243,244,246,0.42)"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  letterSpacing="3"
                  fontWeight="600"
                >
                  Pozora PRO · PREVIEW
                </text>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#poz-pro-guard-pattern)" />
          </svg>
        </div>
      )}

      {/* Subtle Monochrome Preview Lock Strip */}
      {active && !shieldActive && (
        <div className="absolute top-3 left-3 right-3 z-[25] flex items-center justify-between gap-2 bg-[#080809]/86 backdrop-blur-md border poz-hairline-strong px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-3.5 h-3.5 text-[#E1E3E7] shrink-0" />
            <span className="text-[11px] text-[#E1E3E7] truncate">{bannerText}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onClearEffect && clearLabel && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearEffect();
                }}
                className="h-7 px-2.5 border poz-hairline text-[10px] text-[#C9CDD3] hover:text-white whitespace-nowrap"
              >
                {clearLabel}
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUnlock();
              }}
              className="h-7 px-2.5 bg-[#E1E3E7] text-[#080809] text-[10px] font-semibold whitespace-nowrap active:scale-95 transition"
            >
              {unlockLabel}
            </button>
          </div>
        </div>
      )}

      {/* Instant Blackout Shield when Screenshot Shortcut, Print, or Window Defocus is Detected */}
      {shieldActive && (
        <div
          onClick={dismissShield}
          className="fixed inset-0 z-[100] bg-[#080809] flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="w-14 h-14 border poz-hairline-strong bg-[#101012] flex items-center justify-center mb-5">
            <ShieldAlert className="w-6 h-6 text-[#E1E3E7]" />
          </div>
          <h2 className="text-base font-semibold text-[#F3F4F6] max-w-xs">{shieldTitle}</h2>
          <p className="text-xs text-[#858991] mt-2 max-w-xs leading-relaxed">{shieldBody}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              dismissShield();
              onUnlock();
            }}
            className="mt-6 h-10 px-5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold"
          >
            {unlockLabel}
          </button>
        </div>
      )}
    </div>
  );
};
