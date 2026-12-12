import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface OfflineIndicatorProps {
  label: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ label }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 bg-[#101012]/95 border poz-hairline-strong backdrop-blur-md flex items-center gap-2 font-mono text-[10px] tracking-wider uppercase text-[#E1E3E7]"
    >
      <WifiOff className="w-3 h-3 text-[#C9CDD3] shrink-0" />
      <span>{label}</span>
    </div>
  );
};
