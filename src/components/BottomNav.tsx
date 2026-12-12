import React from 'react';
import { Bookmark, Compass, Images, Settings } from 'lucide-react';
import { AppTab } from '../types';
import { TranslationSchema } from '../i18n/translations';

interface BottomNavProps {
  activeTab: AppTab;
  t: TranslationSchema;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = React.memo(({ activeTab, t, onSelectTab }) => {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-30 bg-[#080809]/92 backdrop-blur-xl border-t poz-hairline pb-safe"
    >
      <div className="max-w-2xl mx-auto h-16 px-1.5 grid grid-cols-5 items-center">
        {/* Discover */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className={`min-h-[48px] min-w-0 w-full px-0.5 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'discover' ? 'text-[#F3F4F6]' : 'text-[#858991] hover:text-[#C9CDD3]'
          }`}
        >
          <Compass className="w-5 h-5 shrink-0" strokeWidth={activeTab === 'discover' ? 2 : 1.6} />
          <span className="text-[10px] font-medium tracking-tight max-w-full truncate">
            {t.nav.discover}
          </span>
        </button>

        {/* References */}
        <button
          type="button"
          onClick={() => onSelectTab('references')}
          className={`min-h-[48px] min-w-0 w-full px-0.5 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'references' ? 'text-[#F3F4F6]' : 'text-[#858991] hover:text-[#C9CDD3]'
          }`}
        >
          <Bookmark
            className="w-5 h-5 shrink-0"
            strokeWidth={activeTab === 'references' ? 2 : 1.6}
          />
          <span className="text-[10px] font-medium tracking-tight max-w-full truncate">
            {t.nav.references}
          </span>
        </button>

        {/* Center Iconic Metallic Camera Shutter Button */}
        <div className="flex items-center justify-center -mt-4">
          <button
            type="button"
            onClick={() => onSelectTab('camera')}
            aria-label={t.nav.camera}
            className="w-14 h-14 rounded-full p-[2.5px] poz-metal-ring shadow-[0_6px_22px_rgba(0,0,0,0.85)] active:scale-95 transition-transform shrink-0"
          >
            <span className="w-full h-full rounded-full bg-[#080809] p-[3px] flex items-center justify-center">
              <span className="w-full h-full rounded-full poz-metal-bg flex items-center justify-center">
                <span className="w-7 h-7 rounded-full border border-[#080809]/30 bg-gradient-to-br from-white/60 via-transparent to-[#292B30]/40" />
              </span>
            </span>
          </button>
        </div>

        {/* Albums */}
        <button
          type="button"
          onClick={() => onSelectTab('albums')}
          className={`min-h-[48px] min-w-0 w-full px-0.5 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'albums' ? 'text-[#F3F4F6]' : 'text-[#858991] hover:text-[#C9CDD3]'
          }`}
        >
          <Images className="w-5 h-5 shrink-0" strokeWidth={activeTab === 'albums' ? 2 : 1.6} />
          <span className="text-[10px] font-medium tracking-tight max-w-full truncate">
            {t.nav.albums}
          </span>
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className={`min-h-[48px] min-w-0 w-full px-0.5 flex flex-col items-center justify-center gap-1 transition ${
            activeTab === 'settings' ? 'text-[#F3F4F6]' : 'text-[#858991] hover:text-[#C9CDD3]'
          }`}
        >
          <Settings className="w-5 h-5 shrink-0" strokeWidth={activeTab === 'settings' ? 2 : 1.6} />
          <span className="text-[10px] font-medium tracking-tight max-w-full truncate">
            {t.nav.settings}
          </span>
        </button>
      </div>
    </nav>
  );
});
