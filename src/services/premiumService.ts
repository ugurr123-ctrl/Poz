import { FilterId, OverlayMode } from '../types';

/**
 * Master toggle for Pozora Premium paywall & restrictions.
 * Set to false to keep Premium restrictions passive so all features work without paywall prompts.
 * Flip to true when launching StoreKit / Google Play Billing subscriptions.
 */
export const PREMIUM_PAYWALL_ENABLED = false;

export type PremiumFeatureKey =
  | 'silhouette_mode'
  | 'outline_mode'
  | 'skeleton_mode'
  | 'pose_assistant'
  | 'auto_capture'
  | 'voice_guidance'
  | 'advanced_filters'
  | 'advanced_editor'
  | 'exclusive_collections';

export interface StoreProductPlan {
  sku: string;
  period: 'monthly' | 'yearly';
  priceDisplay: string | null; // null until StoreKit / Google Play Billing returns localized pricing
  storeReady: boolean;
}

export interface PurchaseResult {
  ok: boolean;
  reason?: 'store_unavailable' | 'cancelled' | 'no_receipt';
  transactionId?: string;
}

export const STORE_PLANS: StoreProductPlan[] = [
  {
    sku: 'app.poz.camera.premium.monthly',
    period: 'monthly',
    priceDisplay: null,
    storeReady: false,
  },
  {
    sku: 'app.poz.camera.premium.yearly',
    period: 'yearly',
    priceDisplay: null,
    storeReady: false,
  },
];

/**
 * Free vs Premium Feature Definitions (strictly aligned with Pozora product tiers)
 */
export const FREE_FILTERS: ReadonlySet<FilterId> = new Set<FilterId>([
  'original',
  'silver-01',
  'noir',
  'classic',
]);

export const PREMIUM_OVERLAY_MODES: ReadonlySet<OverlayMode> = new Set<OverlayMode>([
  'silhouette',
  'outline',
  'skeleton',
]);

export const FREE_EDITOR_TOOLS: ReadonlySet<string> = new Set<string>([
  'brightness',
  'contrast',
  'saturation',
]);

export function isFilterPremium(filterId: FilterId): boolean {
  return !FREE_FILTERS.has(filterId);
}

export function isOverlayModePremium(mode: OverlayMode): boolean {
  return PREMIUM_OVERLAY_MODES.has(mode);
}

export function isEditorToolPremium(toolKey: string): boolean {
  return !FREE_EDITOR_TOOLS.has(toolKey);
}

export function hasFeatureAccess(
  feature: PremiumFeatureKey,
  entitlementActive: boolean
): boolean {
  if (entitlementActive) return true;
  // All 9 PremiumFeatureKeys require active entitlement
  return !feature;
}

/**
 * StoreKit 2 (iOS) / Google Play Billing (Android) Capacitor bridge interface.
 * In web environments, never simulates a successful purchase or receipt restore.
 */
export const premiumBillingAdapter = {
  isNativeStoreConnected(): boolean {
    return false;
  },

  async fetchProducts(): Promise<StoreProductPlan[]> {
    return STORE_PLANS;
  },

  async purchasePlan(_sku: string): Promise<PurchaseResult> {
    return {
      ok: false,
      reason: 'store_unavailable',
    };
  },

  async restorePurchases(): Promise<PurchaseResult> {
    return {
      ok: false,
      reason: 'no_receipt',
    };
  },
};
