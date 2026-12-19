import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, Lock } from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { PozLogo } from '../components/PozLogo';
import {
  premiumBillingAdapter,
  PremiumFeatureKey,
  type Entitlement,
  STORE_PLANS,
} from '../services/premiumService';

import { subscriptionCopy } from '../i18n/subscriptionCopy';

interface PremiumScreenProps {
  language: string;
  isPremiumActive: boolean;
  onEntitlement: (entitlement: Entitlement) => void;
  t: TranslationSchema;
  requestedFeature: PremiumFeatureKey | null;
  /** Omitted when the screen is the native iOS entry point. */
  onClose?: () => void;
}

export const PremiumScreen: React.FC<PremiumScreenProps> = ({
  t,
  language,
  isPremiumActive,
  onEntitlement,
  requestedFeature,
  onClose,
}) => {
  const [selectedSku, setSelectedSku] = useState(STORE_PLANS[1].sku);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const copy = subscriptionCopy(language);
  const [plans, setPlans] = useState(STORE_PLANS);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const selected = plans.find(plan => plan.sku === selectedSku);

  useEffect(() => {
    if (isPremiumActive) return;
    let live = true;
    setLoading(true);
    premiumBillingAdapter.fetchProducts().then(result => {
      if (!live) return;
      setPlans(result);
      setSelectedSku(current => result.some(plan => plan.sku === current && plan.storeReady)
        ? current : result.find(plan => plan.storeReady)?.sku ?? current);
    }).catch(() => { if (live) setPlans(STORE_PLANS); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [attempt, isPremiumActive]);

  const runStoreAction = async (restore: boolean) => {
    if (operation.current || (!restore && (isPremiumActive || !selected?.storeReady || loading))) return;
    operation.current = true;
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = restore
        ? await premiumBillingAdapter.restorePurchases()
        : await premiumBillingAdapter.purchasePlan(selectedSku);
      if (res.entitlement) onEntitlement(res.entitlement);
      if (res.status === 'purchased' || res.status === 'restored') onClose?.();
      else if (res.status === 'pending') setStatusMessage(copy.pending);
      else if (res.status !== 'cancelled') setStatusMessage(restore && res.status === 'none_found'
        ? copy.noSubscription : copy.unavailable);
    } catch { setStatusMessage(copy.unavailable); }
    finally { operation.current = false; setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#080809] text-[#F3F4F6] flex flex-col overflow-hidden">
      <header className="pt-safe border-b poz-hairline bg-[#080809]">
        <div className="h-14 px-3 max-w-2xl mx-auto w-full flex items-center justify-between">
          {onClose ? <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center text-[#C9CDD3] hover:text-white"
            aria-label={t.common.back}
          >
            <ChevronLeft className="w-5 h-5" />
          </button> : <div className="w-11" />}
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

        </section>

        {/* StoreKit / Google Play Billing Plan Selectors (Honest TBA pricing, no fake discounts) */}
        {isPremiumActive ? (
          <p role="status" className="border poz-hairline p-3 text-center text-sm text-[#F3F4F6]">{copy.active}</p>
        ) : <section className="grid grid-cols-2 gap-2.5">
          {plans.map((plan) => {
            const active = selectedSku === plan.sku;
            return (
              <button
                key={plan.sku}
                type="button"
                onClick={() => setSelectedSku(plan.sku)}
                disabled={busy || !plan.storeReady}
                aria-pressed={active}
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
                  {plan.priceDisplay ? `${plan.priceDisplay} / ${plan.period === 'monthly' ? copy.monthly : copy.yearly}` : '—'}
                </div>
              </button>
            );
          })}
        </section>}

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

        <section className="space-y-2 text-xs text-[#C9CDD3] leading-relaxed pb-2">
          {!isPremiumActive && onClose && <p>{copy.archive}</p>}
          {!isPremiumActive && !loading && !plans.some(plan => plan.storeReady) && <p role="status">
            {copy.unavailable} <button type="button" className="underline" onClick={() => setAttempt(value => value + 1)}>{t.common.retry}</button>
          </p>}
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
            disabled={busy || (!isPremiumActive && (loading || !selected?.storeReady))}
            onClick={() => isPremiumActive
              ? void premiumBillingAdapter.manage().catch(() => setStatusMessage(copy.unavailable))
              : void runStoreAction(false)}
            className="w-full h-12 poz-metal-bg text-[#080809] text-xs font-semibold tracking-wide active:scale-[0.99] transition disabled:opacity-50"
          >
            {isPremiumActive ? copy.manage : loading ? t.common.loading
              : !selected?.storeReady ? copy.unavailable : selected.trialEligible ? copy.trial : copy.subscribe}
          </button>
          {!isPremiumActive && selected?.priceDisplay && (
            <p className="text-center text-xs leading-relaxed text-[#C9CDD3]">
              {selected.trialEligible ? copy.after : copy.billing} {selected.priceDisplay} {selected.period === 'monthly' ? copy.monthly : copy.yearly}. {copy.renewal}
            </p>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => void runStoreAction(true)}
            className="w-full h-10 text-xs text-[#C9CDD3] hover:text-white"
          >
            {t.premium.restoreCta}
          </button>
          <div className="flex flex-wrap justify-center gap-4 text-[11px] text-[#C9CDD3]">
            {!isPremiumActive && <button type="button" onClick={() => void premiumBillingAdapter.manage().catch(() => setStatusMessage(copy.unavailable))}>{copy.manage}</button>}
            <a href="https://pozora-support.gleamingdaisy9.chatgpt.site/#privacy" target="_blank" rel="noreferrer">{copy.privacy}</a>
            <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noreferrer">{copy.terms}</a>
          </div>
        </div>
      </div>
    </div>
  );
};
