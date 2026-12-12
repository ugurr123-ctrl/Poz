import { useRef, useState } from 'react';
import { exportPhoto } from './platformService';
import type { TranslationSchema } from '../i18n/translations';

export function usePhotoExport(t: TranslationSchema) {
  const busy = useRef(false);
  const feedbackId = useRef(0);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  async function runExport(
    mode: 'download' | 'share',
    render: () => string | Promise<string>,
    filename: string
  ) {
    if (busy.current) return;
    busy.current = true;
    const id = ++feedbackId.current;
    setExporting(true);
    setExportMessage('');
    try {
      const image = render();
      const result = await exportPhoto(mode, typeof image === 'string' ? image : await image, filename);
      if (id !== feedbackId.current) return;
      if (result === 'saved') setExportMessage(t.common.savedToPhotos);
      if (result === 'downloaded') setExportMessage(t.common.downloadStarted);
    } catch (error) {
      const denied = typeof error === 'object' && error !== null && 'code' in error && error.code === 'PHOTO_PERMISSION';
      if (id === feedbackId.current) setExportMessage(denied ? t.common.photoPermission : t.common.photoExportFailed);
    } finally {
      busy.current = false;
      setExporting(false);
    }
  }
  return { exporting, exportMessage, runExport, clearExportMessage: () => { feedbackId.current++; setExportMessage(''); } };
}
