import React, { useEffect, useState } from 'react';
import { PozLogo } from './PozLogo';

interface SplashScreenProps {
  slogan: string;
  onFinish: () => void;
}

const SPLASH_SESSION_KEY = 'poz_splash_played_v1';

export const SplashScreen: React.FC<SplashScreenProps> = ({ slogan, onFinish }) => {
  const [phase, setPhase] = useState<'logo' | 'shutter' | 'done'>(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage.getItem(SPLASH_SESSION_KEY)) {
        return 'done';
      }
    } catch {
      // Ignore storage access errors
    }
    return 'logo';
  });

  useEffect(() => {
    if (phase === 'done') {
      onFinish();
      return;
    }

    try {
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const quick = window.setTimeout(() => {
        setPhase('done');
        onFinish();
      }, 320);
      return () => window.clearTimeout(quick);
    }

    const t1 = window.setTimeout(() => setPhase('shutter'), 780);
    const t2 = window.setTimeout(() => {
      setPhase('done');
      onFinish();
    }, 1080);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onFinish, phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#080809] flex flex-col items-center justify-center transition-opacity duration-250 will-change-opacity ${
        phase === 'shutter' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle camera shutter top/bottom blades */}
      <div
        aria-hidden="true"
        className={`absolute top-0 left-0 right-0 bg-[#101012] border-b poz-hairline transition-transform duration-250 ease-out will-change-transform ${
          phase === 'shutter' ? 'h-1/2 translate-y-0' : 'h-0 -translate-y-full'
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute bottom-0 left-0 right-0 bg-[#101012] border-t poz-hairline transition-transform duration-250 ease-out will-change-transform ${
          phase === 'shutter' ? 'h-1/2 translate-y-0' : 'h-0 translate-y-full'
        }`}
      />

      <div className="relative flex flex-col items-center gap-5 px-6">
        <PozLogo variant="emblem" size="xl" sheen />
        <p className="text-xs tracking-[0.22em] uppercase text-[#858991] font-mono">
          {slogan}
        </p>
      </div>
    </div>
  );
};
