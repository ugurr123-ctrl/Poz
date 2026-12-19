"""Run against Vite on loopback. Browser uses synthetic camera and a mocked iOS bridge."""
import os
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('POZ_TEST_URL', 'http://127.0.0.1:4177')
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=os.environ.get('POZ_CHROMIUM'),
        args=['--no-sandbox', '--disable-dev-shm-usage', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    )
    context = b.new_context(viewport={'width': 390, 'height': 844}, locale='en-US', permissions=['camera'])
    context.add_init_script("""window.webkit={messageHandlers:{bridge:{}}};
      window.galleryEvents=[];
      window.photosPermitted=false;
      window.Capacitor={
        PluginHeaders:[{name:'PozPhotoExport',methods:['requestAddPermission','save','share'].map(name=>({name,rtype:'promise'}))},
          {name:'PozStoreKit',methods:[{name:'getCurrentEntitlement',rtype:'promise'}]}],
        nativeCallback:()=>0,
        async nativePromise(_plugin, method, payload) {
          if (_plugin==='PozStoreKit') return {isPremium:true,expiresAt:Date.now()+36e5};
          galleryEvents.push({method, prompt:payload?.allowPrompt, jpeg:payload?.dataUrl?.startsWith('data:image/jpeg;base64,')});
          if (method==='requestAddPermission') return {granted:photosPermitted};
          if (!photosPermitted) throw Object.assign(new Error('Denied'),{code:'PHOTO_PERMISSION'});
          return {};
        }
      };""")
    page = context.new_page()
    page.set_default_timeout(12000)
    page.goto(BASE)
    page.evaluate("""async () => {
      const db=await import('/src/storage/db.ts');
      await db.saveSettings({...db.DEFAULT_SETTINGS,language:'en',onboardingCompleted:true,shutterSound:false});
    }""")
    page.reload()
    def setting():
        page.get_by_role('button', name='Settings', exact=True).click()
        return page.get_by_role('switch', name='Save shots to Photos', exact=True)
    def shoot():
        if not page.get_by_role('button', name='Shutter').count():
            page.get_by_role('button', name='Camera', exact=True).click()
        page.get_by_role('button', name='Shutter').click()
        expect(page.get_by_role('button', name='Back', exact=True)).to_be_visible()
    toggle = setting()
    expect(toggle).to_have_attribute('aria-checked','false')
    assert page.evaluate('galleryEvents.length') == 0
    toggle.click()
    expect(page.get_by_text('To save the photo, allow Pozora to add photos in Settings.', exact=True)).to_be_visible()
    expect(toggle).to_have_attribute('aria-checked','false')
    page.evaluate('photosPermitted = true')
    toggle.click()
    expect(toggle).to_have_attribute('aria-checked','true')
    shoot()
    page.wait_for_function("galleryEvents.filter(e=>e.method==='save').length===1")
    assert page.evaluate("""galleryEvents.find(e=>e.method==='save')""")=={'method':'save','prompt':False,'jpeg':True}
    page.get_by_role('button', name='Back', exact=True).click()
    page.evaluate('photosPermitted = false')
    shoot()
    expect(page.get_by_text('Photos access is off. Your shot is still in the Pozora album.', exact=True)).to_be_visible()
    page.get_by_role('button', name='Back', exact=True).click()
    toggle=setting()
    expect(toggle).to_have_attribute('aria-checked','false')
    shoot()
    visible_save = page.get_by_role('button', name='Save to Photos', exact=True)
    expect(visible_save).to_be_visible()
    assert visible_save.inner_text().strip() == 'Save to Photos'
    editor_switch = page.get_by_role('switch', name='Save shots to Photos', exact=True).last
    expect(editor_switch).to_be_visible()
    assert page.evaluate("galleryEvents.filter(e=>e.method==='save').length") == 2
    assert page.evaluate("galleryEvents.filter(e=>e.method==='requestAddPermission').length") == 2
    assert page.evaluate("""async()=> (await (await import('/src/storage/db.ts')).loadPhotos()).length""") == 3
    visible_save.click()
    expect(page.get_by_text('To save the photo, allow Pozora to add photos in Settings.', exact=True).last).to_be_visible()
    page.evaluate('photosPermitted = true')
    visible_save.click()
    page.wait_for_function("galleryEvents.filter(e=>e.method==='save').length===4")
    assert page.evaluate("galleryEvents.at(-1).jpeg") is True
    editor_switch.click()
    expect(editor_switch).to_have_attribute('aria-checked','true')
    print('Auto-save: default off, ask on enable, save once per capture, keep local copy after revocation, no save when off.')
    b.close()
