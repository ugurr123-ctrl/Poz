"""Run with POZ_TEST_URL pointing at the app's Vite dev server."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("POZ_TEST_URL", "http://127.0.0.1:4189")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.environ.get("POZ_CHROMIUM"),
        args=["--no-sandbox", "--disable-dev-shm-usage"],
    )
    context = browser.new_context(viewport={"width": 390, "height": 844}, locale="en-US")
    context.add_init_script("""window.webkit = {messageHandlers:{bridge:{}}};
      window.storeCalls = [];
      window.testEntitlement = {isPremium:false};
      const active = () => ({isPremium:true, expiresAt:Date.now()+36e5});
      window.Capacitor = {
        PluginHeaders:[{name:'PozStoreKit', methods:
          ['getProducts','getCurrentEntitlement','purchase','restorePurchases','openSubscriptionManagement','removeListener'].map(name=>({name,rtype:'promise'}))
          .concat([{name:'addListener'}])}],
        nativeCallback() { return 'listener'; },
        async nativePromise(_plugin, method) {
          storeCalls.push(method);
          if (method === 'getProducts') return {products:[
            {sku:'app.poz.camera.premium.monthly',priceDisplay:'$3.99',trialEligible:false},
            {sku:'app.poz.camera.premium.yearly',priceDisplay:'$14.99',trialEligible:false}
          ]};
          if (method === 'getCurrentEntitlement') return testEntitlement;
          if (method === 'purchase') {
            window.testEntitlement = active();
            return {status:'purchased', entitlement:testEntitlement};
          }
          if (method === 'restorePurchases') {
            if (!window.restoreActive) return {status:'none_found',entitlement:{isPremium:false}};
            window.testEntitlement = active();
            return {status:'restored', entitlement:testEntitlement};
          }
          if (method === 'openSubscriptionManagement') return {opened:true};
          return {};
        }
      };""")
    page = context.new_page()
    page.goto(BASE + "/?tab=settings")
    page.evaluate("""async () => {
      const db=await import('/src/storage/db.ts');
      await db.saveSettings({...db.DEFAULT_SETTINGS,language:'en',onboardingCompleted:true});
    }""")
    page.reload()
    standard = page.get_by_role("button", name="Pozora Premium Standard Plan", exact=True)
    active_settings = page.get_by_role("button", name="Pozora Premium Premium active", exact=True)
    expect(standard).to_be_visible()
    page.get_by_role("button", name="Restore Purchases", exact=True).click()
    expect(page.get_by_text("No active subscription found.", exact=True)).to_be_visible()
    standard.click()
    subscribe = page.get_by_role("button", name="Subscribe", exact=True)
    expect(subscribe).to_be_enabled()
    subscribe.click()
    expect(active_settings).to_be_visible()
    active_settings.click()
    expect(page.get_by_text("Premium active", exact=True).last).to_be_visible()
    expect(subscribe).to_have_count(0)
    page.get_by_role("button", name="Manage subscription", exact=True).click()
    assert page.evaluate("storeCalls.filter(x=>x==='purchase').length") == 1
    assert page.evaluate("storeCalls.includes('openSubscriptionManagement')")
    page.reload()
    expect(standard).to_be_visible()
    page.evaluate("window.restoreActive=true")
    page.get_by_role("button", name="Restore Purchases", exact=True).click()
    expect(active_settings).to_be_visible()
    print("Passed: Standard → purchase → Premium, manage without re-purchase, and restore → Premium.")
