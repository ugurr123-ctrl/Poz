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
      window.testEntitlement = localStorage.getItem('returningSubscriber') === 'true' ? {isPremium:true,expiresAt:Date.now()+36e5} : {isPremium:false};
      window.trialEligible = localStorage.getItem('trialEligible') !== 'false';
      const active = () => ({isPremium:true, expiresAt:Date.now()+36e5});
      window.Capacitor = {
        PluginHeaders:[{name:'PozStoreKit', methods:
          ['getProducts','getCurrentEntitlement','purchase','restorePurchases','openSubscriptionManagement','removeListener'].map(name=>({name,rtype:'promise'}))
          .concat([{name:'addListener'}])}],
        nativeCallback() { return 'listener'; },
        async nativePromise(_plugin, method) {
          storeCalls.push(method);
          if (method === 'getProducts') return {products:[
            {sku:'app.poz.camera.premium.monthly',priceDisplay:'$3.99',trialEligible:trialEligible},
            {sku:'app.poz.camera.premium.yearly',priceDisplay:'$14.99',trialEligible:trialEligible}
          ]};
          if (method === 'getCurrentEntitlement') return testEntitlement;
          if (method === 'purchase') {
            if (!window.purchaseOutcome) return {status:'cancelled'};
            if (window.purchaseOutcome === 'pending') return {status:'pending'};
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
    trial = page.get_by_role("button", name="Start 3-day free trial", exact=True)
    expect(page.get_by_role("heading", name="Choose a pose you love.")).to_be_visible()
    expect(page.get_by_role("button", name="Skip", exact=True)).to_have_count(0)
    expect(trial).to_have_count(0)
    assert not page.evaluate("storeCalls.includes('getProducts')")
    page.get_by_role("button", name="Continue", exact=True).click()
    expect(page.get_by_role("heading", name="Align the ghost overlay.")).to_be_visible()
    page.get_by_role("button", name="Continue", exact=True).click()
    expect(page.get_by_role("heading", name="Capture your vision.")).to_be_visible()
    page.get_by_role("button", name="See Premium Plans", exact=True).click()
    expect(trial).to_be_enabled()
    await_completed = """async () => (await (await import('/src/storage/db.ts')).loadSettings()).onboardingCompleted"""
    page.wait_for_function(await_completed)
    page.reload()
    active_settings = page.get_by_role("button", name="Pozora Premium Premium active", exact=True)
    page.set_viewport_size({"width": 320, "height": 568})
    expect(trial).to_be_enabled()
    expect(page.get_by_role("button", name="Back", exact=True)).to_have_count(0)
    expect(active_settings).to_have_count(0)
    expect(page.get_by_text("After the 3-day trial, Apple charges $14.99 per year.", exact=False)).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth === window.innerWidth")
    trial.click()
    expect(trial).to_be_enabled()
    expect(active_settings).to_have_count(0)
    page.evaluate("window.purchaseOutcome='pending'")
    trial.click()
    expect(page.get_by_text("Apple is still processing your purchase.", exact=False)).to_be_visible()
    expect(active_settings).to_have_count(0)
    page.get_by_role("button", name="Restore Purchases", exact=True).click()
    expect(page.get_by_text("No active subscription found.", exact=True)).to_be_visible()
    page.evaluate("window.purchaseOutcome='success'")
    trial.click()
    expect(active_settings).to_be_visible()
    active_settings.click()
    expect(page.get_by_text("Premium active", exact=True).last).to_be_visible()
    expect(trial).to_have_count(0)
    page.get_by_role("button", name="Manage subscription", exact=True).click()
    assert page.evaluate("storeCalls.filter(x=>x==='purchase').length") == 3
    assert page.evaluate("storeCalls.includes('openSubscriptionManagement')")
    page.evaluate("localStorage.setItem('trialEligible','false')")
    page.reload()
    subscribe = page.get_by_role("button", name="Subscribe", exact=True)
    expect(subscribe).to_be_enabled()
    expect(trial).to_have_count(0)
    expect(page.get_by_text("Apple charges $14.99 per year.", exact=False)).to_be_visible()
    page.evaluate("window.restoreActive=true")
    page.get_by_role("button", name="Restore Purchases", exact=True).click()
    expect(active_settings).to_be_visible()
    fresh = context.new_page()
    fresh.goto(BASE + "/?tab=settings")
    fresh.evaluate("""async () => {
      localStorage.setItem('returningSubscriber','true');
      const db=await import('/src/storage/db.ts');
      await db.saveSettings({...db.DEFAULT_SETTINGS,language:'en',onboardingCompleted:false});
    }""")
    fresh.reload()
    expect(fresh.get_by_role("button", name="Pozora Premium Premium active", exact=True)).to_be_visible()
    expect(fresh.get_by_role("heading", name="Choose a pose you love.")).to_have_count(0)
    print("Passed: iOS entry gate, real price disclosure, cancellation/pending blocked, purchase, manage, ineligible and restore.")
