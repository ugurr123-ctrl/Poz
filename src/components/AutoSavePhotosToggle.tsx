import { useId, useRef, useState } from 'react';
import type { TranslationSchema } from '../i18n/translations';
import { requestDevicePhotoPermission } from '../services/platformService';

export function AutoSavePhotosToggle({ enabled, onChange, t }: {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  t: TranslationSchema;
}) {
  const help = useId();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function toggle() {
    if (pending.current) return;
    setNotice('');
    if (enabled) {
      onChange(false);
      return;
    }
    pending.current = true;
    setBusy(true);
    try {
      if (await requestDevicePhotoPermission()) onChange(true);
      else setNotice(t.common.photoPermission);
    } catch {
      setNotice(t.common.photoExportFailed);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <div className="px-4 py-2">
    <label className="flex min-h-11 items-center justify-between gap-3">
      <span className="min-w-0 text-sm text-[#E1E3E7]">
        {t.settings.autoSaveToPhotos}
        <span id={help} className="block text-[11px] text-[#A5A9B1]">{t.settings.autoSaveToPhotosDesc}</span>
      </span>
      <button type="button" role="switch" aria-label={t.settings.autoSaveToPhotos}
        aria-describedby={help} aria-checked={enabled} disabled={busy}
        onClick={() => void toggle()}
        className={`grid h-11 w-12 shrink-0 place-items-center disabled:opacity-50 ${enabled ? 'text-[#E1E3E7]' : 'text-[#858991]'}`}>
        <span className={`h-6 w-11 rounded-full p-0.5 ${enabled ? 'bg-[#E1E3E7]' : 'bg-[#292B30]'}`}>
          <span className={`block h-5 w-5 rounded-full transition-transform ${enabled ? 'translate-x-5 bg-[#080809]' : 'bg-[#858991]'}`} />
        </span>
      </button>
    </label>
    {notice && <p role="status" className="mt-1 text-xs text-[#F2B8AB]">{notice}</p>}
  </div>;
}
