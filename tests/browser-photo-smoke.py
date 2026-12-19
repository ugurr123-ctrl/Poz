import os

from playwright.sync_api import sync_playwright, expect

BASE_URL = os.environ.get("POZ_TEST_URL", "http://127.0.0.1:4177")
CHROMIUM = os.environ.get("POZ_CHROMIUM")
JS = """async () => {
 const db = await import('/src/storage/db.ts');
 const canvas = document.createElement('canvas'); canvas.width=100; canvas.height=110;
 const g=canvas.getContext('2d'); g.fillStyle='#259498'; g.fillRect(0,0,100,110);
 const data = canvas.toDataURL('image/jpeg');
 await db.saveSettings({...db.DEFAULT_SETTINGS,language:'en',onboardingCompleted:true});
 await db.savePhoto({ id:'test-a',originalDataUrl:data,editedDataUrl:data,referenceDataUrl:data,referenceName:'Example',createdAt:Date.now(),updatedAt:Date.now(),favorite:false,isEdited:false,filterId:'original',aspectRatio:'3:4',focalMm:35,collectionIds:[]});
}"""
with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=CHROMIUM,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  c=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  page=c.new_page()
  page.goto(BASE_URL)
  page.evaluate(JS)
  page.reload()
  page.get_by_role('button',name='Albums',exact=True).click()
  page.locator('main article img:visible').first.click()
  with page.expect_download() as e:
    page.get_by_role('button',name='Save to Photos').click()
  assert e.value.suggested_filename=='Pozora_test-a.jpg'
  expect(page.get_by_role('status')).to_have_text('Download started.')
  page.get_by_role('button',name='Edit',exact=True).click()
  with page.expect_download() as e:
    page.get_by_role('button',name='Download',exact=True).click()
  assert e.value.suggested_filename.endswith('.jpg')
  expect(page.get_by_role('status')).to_have_text('Download started.')
  print('Browser: Albums and Editor downloads created a JPEG and showed correct UI feedback')
  c.close()

  c=browser.new_context(viewport={'width':390,'height':844})
  c.add_init_script("""window.webkit={messageHandlers:{bridge:{}}}; window.__exports=[];
    window.Capacitor={PluginHeaders:[{name:'PozPhotoExport',methods:[{name:'save',rtype:'promise'},{name:'share',rtype:'promise'}]},
      {name:'PozStoreKit',methods:[{name:'getCurrentEntitlement',rtype:'promise'}]}],
    nativeCallback:()=>0,
    nativePromise:async(p,m,data)=>{ if(p==='PozStoreKit') return {isPremium:true,expiresAt:Date.now()+36e5};
      __exports.push({p,m,valid:data.dataUrl.startsWith('data:image/jpeg;base64,')});
      if (window.__deny) throw Object.assign(new Error('Denied'), {code:'PHOTO_PERMISSION'});
      return {completed:false};}};""")
  page=c.new_page()
  page.goto(BASE_URL)
  page.evaluate(JS)
  page.reload()
  page.get_by_role('button',name='Albums',exact=True).click()
  page.locator('main article img:visible').first.click()
  page.evaluate('window.__deny=true')
  page.get_by_role('button',name='Save to Photos').click()
  expect(page.get_by_role('status')).to_have_text('To save the photo, allow Pozora to add photos in Settings.')
  page.evaluate('window.__deny=false')
  page.get_by_role('button',name='Save to Photos').click()
  expect(page.get_by_role('status')).to_have_text('Saved to Photos.')
  page.get_by_role('button',name='Share',exact=True).click()
  expect(page.get_by_role('status')).to_have_count(0)
  page.wait_for_function('window.__exports.length === 3')
  assert page.evaluate('window.__exports.map(x=>[x.m,x.valid])')==[['save',True],['save',True],['share',True]]
  print('Browser with simulated iOS bridge: permission denied, successful save, and share cancellation verified')
  browser.close()

with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROMIUM,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  c=b.new_context(viewport={'width':390,'height':844},locale='en-US')
  c.add_init_script("""window.__failStorage = true;
    const realOpen = indexedDB.open.bind(indexedDB);
    indexedDB.open = (...args) => {
      if (!window.__failStorage) return realOpen(...args);
      const mock = {error:new DOMException('Storage restricted', 'InvalidStateError')};
      queueMicrotask(() => mock.onerror?.());
      return mock;
    };""")
  page=c.new_page()
  page.goto(BASE_URL)
  expect(page.get_by_role('alert')).to_have_text('Could not open the data stored in the app. Try again.')
  page.evaluate('window.__failStorage=false')
  page.get_by_role('button',name='Try Again').click()
  expect(page.get_by_role('alert')).to_have_count(0)
  expect(page.get_by_role('button',name='Skip')).to_be_visible()
  print('Startup: a storage-open failure shows retry, and retry returns to onboarding without deleting data')
  b.close()
