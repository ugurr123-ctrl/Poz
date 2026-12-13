import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasActiveEntitlement, setLocalizedProducts, STORE_PLANS, PREMIUM_PAYWALL_ENABLED, premiumBillingAdapter } from '../src/services/premiumService.ts';
import { subscriptionCopy } from '../src/i18n/subscriptionCopy.ts';
test('only an unexpired verified entitlement opens capture', () => {
  assert.equal(hasActiveEntitlement(null,100),false);
  assert.equal(hasActiveEntitlement({isPremium:true,expiresAt:100},100),false);
  assert.equal(hasActiveEntitlement({isPremium:true,expiresAt:Infinity},100),false);
  assert.equal(hasActiveEntitlement({isPremium:false,expiresAt:200},100),false);
  assert.equal(hasActiveEntitlement({isPremium:true,expiresAt:101},100),true);
});
test('local price and eligibility come only from the matching Apple product', () => {
  const [monthly, yearly] = setLocalizedProducts([
    {sku:STORE_PLANS[0].sku,priceDisplay:'₺149,99',trialEligible:true},
    {sku:STORE_PLANS[1].sku,priceDisplay:'',trialEligible:true},
    {sku:'unknown',priceDisplay:'₺0',trialEligible:true},
  ]);
  assert.deepEqual([monthly.priceDisplay,monthly.storeReady,monthly.trialEligible],['₺149,99',true,true]);
  assert.equal(yearly.storeReady,false);
  assert.equal(setLocalizedProducts([{sku:STORE_PLANS[1].sku,priceDisplay:'$14.99',trialEligible:false}])[1].trialEligible,false);
});
test('web never activates a fake purchase; trial and renewal language exists in all six locales', async () => {
  assert.equal(PREMIUM_PAYWALL_ENABLED,false);
  assert.equal((await premiumBillingAdapter.purchasePlan(STORE_PLANS[0].sku)).status,'error');
  for(const locale of ['en','tr','de','es','fr','it']) {
    assert.match(subscriptionCopy(locale).trial,/3/);
    assert.ok(subscriptionCopy(locale).renewal.length>15);
  }
});
