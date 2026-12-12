import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallCardProps {
  title: string;
  description: string;
  installLabel: string;
  iosGuideLabel: string;
  iosTitle: string;
  iosStep1: string;
  iosStep2: string;
  closeLabel: string;
}

export const PWAInstallCard: React.FC<PWAInstallCardProps> = ({
  title,
  description,
  installLabel,
  iosGuideLabel,
  iosTitle,
  iosStep1,
  iosStep2,
  closeLabel,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;
  if (!isInstallable && !isIOS) return null;

  return (
    <>
      <div className="px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm text-[#E1E3E7]">
            <Smartphone className="w-4 h-4 text-[#C9CDD3] shrink-0" />
            <span className="truncate font-medium">{title}</span>
          </div>
          <p className="text-xs text-[#858991] mt-0.5 leading-relaxed">{description}</p>
        </div>

        {isInstallable ? (
          <button
            type="button"
            onClick={() => void install()}
            className="h-9 px-3.5 bg-[#E1E3E7] text-[#080809] text-xs font-semibold flex items-center gap-1.5 shrink-0 active:scale-95 transition"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>{installLabel}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="h-9 px-3 border poz-hairline-strong bg-[#080809] text-xs text-[#E1E3E7] shrink-0 hover:border-white transition"
          >
            {iosGuideLabel}
          </button>
        )}
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-[#080809]/88 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#101012] border poz-hairline-strong p-5 space-y-4">
            <div className="flex items-center justify-between border-b poz-hairline pb-3">
              <h3 className="text-sm font-semibold text-[#F3F4F6]">{iosTitle}</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="text-[#858991] hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-[#C9CDD3] leading-relaxed">
              <p>1. {iosStep1}</p>
              <p>2. {iosStep2}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full h-10 bg-[#E1E3E7] text-[#080809] text-xs font-semibold"
            >
              {closeLabel}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
