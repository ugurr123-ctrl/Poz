import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Language } from '../types';
import { LANGUAGE_OPTIONS, TranslationSchema } from '../i18n/translations';
import { ONBOARDING_IMAGES } from '../assets/discoverPoses';
import { PozLogo } from '../components/PozLogo';

interface OnboardingScreenProps {
  t: TranslationSchema;
  language: Language;
  onChangeLanguage: (language: Language) => void;
  onComplete: () => void;
  continuesToPremium?: boolean;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  t,
  language,
  onChangeLanguage,
  onComplete,
  continuesToPremium = false,
}) => {
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: t.onboarding.step1Title,
      desc: t.onboarding.step1Desc,
      image: ONBOARDING_IMAGES.select,
      visualMode: 'select' as const,
    },
    {
      title: t.onboarding.step2Title,
      desc: t.onboarding.step2Desc,
      image: ONBOARDING_IMAGES.align,
      visualMode: 'align' as const,
    },
    {
      title: t.onboarding.step3Title,
      desc: t.onboarding.step3Desc,
      image: ONBOARDING_IMAGES.capture,
      visualMode: 'capture' as const,
    },
  ];

  const premiumCTA: Record<Language, string> = {
    tr: 'Premium Seçenekleri', en: 'See Premium Plans', de: 'Premium-Tarife ansehen',
    fr: 'Voir les offres Premium', es: 'Ver planes Premium', it: 'Vedi i piani Premium',
  };
  const current = slides[step];
  const isLast = step === slides.length - 1;

  return (
    <div className="fixed inset-0 z-40 bg-[#080809] text-[#F3F4F6] flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="pt-safe px-4 sm:px-5 h-16 max-w-lg mx-auto w-full flex items-center justify-between gap-2 shrink-0">
        <PozLogo variant="emblem" size="sm" />
        <div className="flex items-center gap-2 shrink-0">
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as Language)}
            aria-label={t.settings.language}
            className="h-9 px-2 bg-[#101012] border poz-hairline font-mono text-[11px] uppercase text-[#E1E3E7] focus:outline-none focus:border-[#C9CDD3]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-[#101012] text-[#F3F4F6]">
                {opt.shortLabel} · {opt.nativeName}
              </option>
            ))}
          </select>
          {!continuesToPremium && <button
            type="button"
            onClick={onComplete}
            className="min-h-[40px] px-2 text-xs text-[#858991] hover:text-[#E1E3E7] tracking-wide transition whitespace-nowrap"
          >
            {t.common.skip}
          </button>}
        </div>
      </div>

      {/* Editorial Visual Frame */}
      <div className="flex-1 flex flex-col items-center justify-center px-5 max-w-lg mx-auto w-full min-h-0 overflow-y-auto">
        <div className="relative w-full max-w-[320px] aspect-[3/4] max-h-[46vh] overflow-hidden border poz-hairline-strong bg-[#101012] shrink-0">
          {current.visualMode === 'select' && (
            <>
              <img
                src={current.image}
                alt={current.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080809]/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] text-[#E1E3E7]/85">
                <span>REF 01</span>
                <span>35MM · 3:4</span>
              </div>
            </>
          )}

          {current.visualMode === 'align' && (
            <>
              <img
                src={current.image}
                alt={current.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top brightness-75 saturate-75"
              />
              <img
                src={current.image}
                alt="Ghost overlay preview"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-top opacity-45 translate-x-2 -translate-y-1.5 scale-[1.03] pointer-events-none"
              />
              <div className="pointer-events-none absolute inset-4 border border-white/20">
                <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/15" />
                <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/15" />
                <div className="absolute top-1/3 left-0 right-0 h-px bg-white/15" />
                <div className="absolute top-2/3 left-0 right-0 h-px bg-white/15" />
              </div>
              <div className="absolute top-3 left-3 font-mono text-[10px] px-2 py-0.5 bg-[#080809]/75 text-[#E1E3E7] border poz-hairline uppercase">
                {t.camera.modes.ghost} · 40%
              </div>
            </>
          )}

          {current.visualMode === 'capture' && (
            <div className="w-full h-full grid grid-cols-2 gap-px bg-[#292B30]">
              <div className="relative overflow-hidden">
                <img
                  src={current.image}
                  alt={t.compare.reference}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center grayscale opacity-85"
                />
                <span className="absolute bottom-2 left-2 font-mono text-[9px] bg-[#080809]/80 px-1.5 py-0.5 text-[#C9CDD3] max-w-[calc(100%-16px)] truncate">
                  {t.compare.reference}
                </span>
              </div>
              <div className="relative overflow-hidden">
                <img
                  src={current.image}
                  alt={t.compare.captured}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <span className="absolute bottom-2 right-2 font-mono text-[9px] bg-[#080809]/80 px-1.5 py-0.5 text-white max-w-[calc(100%-16px)] truncate">
                  {t.compare.captured}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Text Block */}
        <div className="w-full max-w-[320px] mt-5 text-left">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#858991] tabular-nums">
            0{step + 1} / 03
          </p>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F3F4F6] mt-1.5 text-balance">
            {current.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#858991] mt-2 leading-relaxed">
            {current.desc}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="pb-safe px-5 pt-3 pb-5 max-w-lg mx-auto w-full flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-[3px] transition-all duration-200 ${
                idx === step ? 'w-7 bg-[#E1E3E7]' : 'w-3 bg-[#414349]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (isLast) {
              onComplete();
            } else {
              setStep((s) => s + 1);
            }
          }}
          className="h-11 px-5 bg-[#E1E3E7] text-[#080809] text-xs sm:text-sm font-semibold flex items-center gap-2 active:scale-[0.98] transition whitespace-nowrap shrink-0"
        >
          <span>{isLast ? (continuesToPremium ? premiumCTA[language] : t.common.start) : t.common.next}</span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};

