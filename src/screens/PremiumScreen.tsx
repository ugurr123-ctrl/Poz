import React, { useState } from 'react';
import { Check, ChevronLeft, Lock } from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { PozLogo } from '../components/PozLogo';
import {
  premiumBillingAdapter,
  PremiumFeatureKey,
  STORE_PLANS,
} from '../services/premiumService';

interface PremiumScreenProps {
  t: TranslationSchema;
  requestedFeature: PremiumFeatureKey | null;
  onClose: () => void;
}

export const PremiumScreen: React.FC<PremiumScreenProps> = ({
  t,
  requestedFeature,
  onClose,
}) => {
  const [selectedSku, setSelectedSku] = useState(STORE_PLANS[1].sku);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubscribe = async () => {
    const res = await premiumBillingAdapter.purchasePlan(selectedSku);
    if (!res.ok) {
      setStatusMessage(t.premium.storeNotice);
    }
  };

  const handleRestore = async () => {
    const res = await premiumBillingAdapter.restorePurchases();
    if (!res.ok) {
      setStatusMessage(t.premium.restoreNotice);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#080809] text-[#F3F4F6] flex flex-col overflow-hidden">
      <header className="pt-safe border-b poz-hairline bg-[#080809]">
        <div className="h-14 px-3 max-w-2xl mx-auto w-full flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center text-[#C9CDD3] hover:text-white"
            aria-label={t.common.back}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#C9CDD3]">
            {t.premium.title}
          </span>
          <div className="w-11" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-6 max-w-2xl mx-auto w-full space-y-6">
        {/* Contextual Upgrade Reason Banner when triggered from a locked feature */}
        {requestedFeature && (
          <div className="p-3.5 bg-[#101012] border poz-hairline-strong flex items-center gap-3">
            <Lock className="w-4 h-4 text-[#C9CDD3] shrink-0" />
            <div className="text-xs leading-snug">
              <span className="font-semibold text-white">
                {t.premium.featureLabels[requestedFeature]}
              </span>
              <span className="text-[#858991]"> — {t.premium.unlockPrompt}</span>
            </div>
          </div>
        )}

        {/* Metallic Brand Hero */}
        <section className="text-center space-y-3 py-3 border-b poz-hairline">
          <PozLogo variant="emblem" size="lg" className="mx-auto" />
          <h1 className="text-2xl font-semibold tracking-tight poz-metal-text">
            {t.premium.title}
          </h1>
          <p className="text-xs text-[#858991] max-w-sm mx-auto leading-relaxed">
            {t.premium.subtitle}
          </p>
          <p className="font-mono text-[11px] text-[#C9CDD3] pt-1">
            {t.premium.statusStandard}
          </p>
        </section>

        {/* StoreKit / Google Play Billing Plan Selectors (Honest TBA pricing, no fake discounts) */}
        <section className="grid grid-cols-2 gap-2.5">
          {STORE_PLANS.map((plan) => {
            const active = selectedSku === plan.sku;
            return (
              <button
                key={plan.sku}
                type="button"
                onClick={() => setSelectedSku(plan.sku)}
                className={`p-3.5 text-left border transition ${
                  active
                    ? 'bg-[#18191D] border-[#E1E3E7]'
                    : 'bg-[#101012] poz-hairline hover:border-[#858991]'
                }`}
              >
                <div className="text-xs font-semibold text-[#F3F4F6]">
                  {plan.period === 'monthly' ? t.premium.monthlyPlan : t.premium.yearlyPlan}
                </div>
                <div className="font-mono text-[11px] text-[#858991] mt-1.5">
                  {plan.priceDisplay ?? t.premium.priceTba}
                </div>
              </button>
            );
          })}
        </section>

        {/* Premium Capabilities */}
        <section className="p-5 bg-[#101012] border poz-hairline-strong space-y-4">
          <div className="flex items-baseline justify-between border-b poz-hairline pb-3">
            <h2 className="text-sm font-semibold text-white">{t.premium.premiumTier}</h2>
            <span className="font-mono text-[10px] tracking-widest uppercase text-[#858991]">
              PRO SUITE
            </span>
          </div>
          <ul className="space-y-2.5">
            {t.premium.premiumFeatures.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-xs text-[#E1E3E7]">
                <Check className="w-3.5 h-3.5 text-[#C9CDD3] mt-0.5 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Free Capabilities */}
        <section className="p-5 bg-[#080809] border poz-hairline space-y-3">
          <h2 className="text-sm font-medium text-[#C9CDD3] border-b poz-hairline pb-2.5">
            {t.premium.freeTier}
          </h2>
          <ul className="space-y-2">
            {t.premium.freeFeatures.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5 text-xs text-[#858991]">
                <Check className="w-3.5 h-3.5 text-[#414349] mt-0.5 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Honest Store & Pricing Notice */}
        <section className="space-y-2 text-xs text-[#858991] leading-relaxed pb-2">
          <p>{t.premium.pricingNotice}</p>
          {statusMessage && (
            <div className="p-3.5 bg-[#101012] border poz-hairline-strong text-[#E1E3E7]">
              {statusMessage}
            </div>
          )}
        </section>
      </div>

      {/* Action Footer */}
      <div className="border-t poz-hairline bg-[#101012] pb-safe">
        <div className="p-4 max-w-2xl mx-auto w-full space-y-2">
          <button
            type="button"
            onClick={() => void handleSubscribe()}
            className="w-full h-12 poz-metal-bg text-[#080809] text-xs font-semibold tracking-wide active:scale-[0.99] transition"
          >
            {t.premium.subscribeCta}
          </button>
          <button
            type="button"
            onClick={() => void handleRestore()}
            className="w-full h-10 text-xs text-[#C9CDD3] hover:text-white"
          >
            {t.premium.restoreCta}
          </button>
        </div>
      </div>
    </div>
  );
};
