import { useEffect, useState } from 'react';

interface CapacitorPrivacyPlugin {
  enable?: () => Promise<void> | void;
  disable?: () => Promise<void> | void;
}

interface CapacitorWindow extends Window {
  Capacitor?: {
    Plugins?: {
      PrivacyScreen?: CapacitorPrivacyPlugin;
    };
  };
}

/**
 * Engages native Android FLAG_SECURE / iOS PrivacyScreen when running
 * inside a Capacitor native shell. No-ops safely in web browsers.
 */
export function setNativeScreenProtection(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  const plugin = (window as CapacitorWindow).Capacitor?.Plugins?.PrivacyScreen;
  if (!plugin) return;
  try {
    if (enabled) {
      void plugin.enable?.();
    } else {
      void plugin.disable?.();
    }
  } catch {
    // Ignore native plugin bridge errors in web preview
  }
}

export interface ScreenProtectionState {
  shieldActive: boolean;
  reason: 'shortcut' | 'blur' | null;
  dismissShield: () => void;
}

/**
 * Protects live previews of locked Premium effects against screenshots,
 * OS capture shortcuts, window defocus / snipping tools, printing, and
 * Save-As / copy shortcuts.
 */
export function useScreenProtection(enabled: boolean): ScreenProtectionState {
  const [shieldActive, setShieldActive] = useState(false);
  const [reason, setReason] = useState<'shortcut' | 'blur' | null>(null);

  useEffect(() => {
    setNativeScreenProtection(enabled);
    if (!enabled) {
      setShieldActive(false);
      setReason(null);
      return;
    }

    let autoClearTimer: number | null = null;

    const triggerShield = (why: 'shortcut' | 'blur', autoClearMs?: number) => {
      setReason(why);
      setShieldActive(true);
      if (autoClearTimer !== null) {
        window.clearTimeout(autoClearTimer);
        autoClearTimer = null;
      }
      if (autoClearMs) {
        autoClearTimer = window.setTimeout(() => {
          setShieldActive(false);
          setReason(null);
        }, autoClearMs);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
      const isMacScreenshot =
        e.metaKey && e.shiftKey && (key === '3' || key === '4' || key === '5' || key === 's');
      const isWinSnip = e.metaKey && e.shiftKey && key === 's';
      const isSaveOrPrint =
        (e.ctrlKey || e.metaKey) && (key === 's' || key === 'p' || key === 'u');

      if (isPrintScreen || isMacScreenshot || isWinSnip || isSaveOrPrint) {
        e.preventDefault();
        e.stopPropagation();
        triggerShield('shortcut', 3000);
        if (isPrintScreen && navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText('').catch(() => {});
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
        triggerShield('shortcut', 3000);
        if (navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText('').catch(() => {});
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerShield('blur');
      } else {
        setShieldActive(false);
        setReason(null);
      }
    };

    const handleBlur = () => {
      triggerShield('blur');
    };

    const handleFocus = () => {
      setShieldActive(false);
      setReason(null);
    };

    const handleBeforePrint = () => {
      triggerShield('shortcut');
    };

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('beforeprint', handleBeforePrint);

    return () => {
      if (autoClearTimer !== null) window.clearTimeout(autoClearTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('beforeprint', handleBeforePrint);
      setNativeScreenProtection(false);
    };
  }, [enabled]);

  return {
    shieldActive: enabled && shieldActive,
    reason,
    dismissShield: () => {
      setShieldActive(false);
      setReason(null);
    },
  };
}
