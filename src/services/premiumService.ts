import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { FilterId, OverlayMode } from '../types';

/** Only the native iOS app enforces the real StoreKit entitlement. */
export const PREMIUM_PAYWALL_ENABLED = Capacitor.getPlatform() === 'ios' && Capacitor.isNativePlatform();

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
  trialEligible?: boolean;
}

export type Entitlement = { isPremium: boolean; expiresAt?: number };
export type PurchaseResult = {
  status: 'purchased' | 'restored' | 'cancelled' | 'pending' | 'error' | 'none_found';
  entitlement?: Entitlement;
};
interface PozStoreKitBridge {
  getProducts(): Promise<{ products: Array<{ sku: string; priceDisplay: string; trialEligible: boolean }> }>;
  purchase(options: { productId: string }): Promise<PurchaseResult>;
  restorePurchases(): Promise<PurchaseResult>;
  getCurrentEntitlement(): Promise<Entitlement>;
  openSubscriptionManagement(): Promise<{ opened: boolean }>;
  addListener(name: 'entitlementChanged', listener: (entitlement: Entitlement) => void): Promise<PluginListenerHandle>;
}
const native = registerPlugin<PozStoreKitBridge>('PozStoreKit');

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

export function hasActiveEntitlement(entitlement: Entitlement | null, now = Date.now()): boolean {
  return entitlement?.isPremium === true &&
    typeof entitlement.expiresAt === 'number' && Number.isFinite(entitlement.expiresAt) &&
    entitlement.expiresAt > now;
}

export function setLocalizedProducts(products: Awaited<ReturnType<PozStoreKitBridge['getProducts']>>['products']): StoreProductPlan[] {
  return STORE_PLANS.map(plan => {
    const product = products.find(item => item.sku === plan.sku && item.priceDisplay?.trim());
    return product ? { ...plan, priceDisplay: product.priceDisplay, storeReady: true,
      trialEligible: product.trialEligible === true } : plan;
  });
}

export const premiumBillingAdapter = {
  isNativeStoreConnected: () => PREMIUM_PAYWALL_ENABLED && Capacitor.isPluginAvailable('PozStoreKit'),
  async fetchProducts(): Promise<StoreProductPlan[]> {
    if (!this.isNativeStoreConnected()) return STORE_PLANS;
    return setLocalizedProducts((await native.getProducts()).products);
  },
  async purchasePlan(sku: string): Promise<PurchaseResult> {
    if (!this.isNativeStoreConnected() || !STORE_PLANS.some(plan => plan.sku === sku)) return { status: 'error' };
    return native.purchase({ productId: sku });
  },
  async restorePurchases(): Promise<PurchaseResult> {
    if (!this.isNativeStoreConnected()) return { status: 'error' };
    return native.restorePurchases();
  },
  async getEntitlement(): Promise<Entitlement> {
    return this.isNativeStoreConnected() ? native.getCurrentEntitlement() : { isPremium: false };
  },
  async manage() {
    if (this.isNativeStoreConnected()) await native.openSubscriptionManagement();
  },
  listen(callback: (entitlement: Entitlement) => void) {
    if (this.isNativeStoreConnected()) return native.addListener('entitlementChanged', callback);
    return Promise.resolve({ remove: async () => {} });
  },
};
