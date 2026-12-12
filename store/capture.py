"""Capture actual UI with a local fixture as camera input. Do not treat as a native QA run."""
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright, expect
here=Path(__file__).resolve().parent
out=Path(os.environ.get('POZORA_RAW','/tmp/pozora-raw'))
out.mkdir(parents=True,exist_ok=True)
base='http://127.0.0.1:4177'
images=here.parent/'src/assets/images'
src=next(images.glob('pose_cafe_closeup_window*')).name
album=[next(images.glob(name+'*')).name for name in ['pose_street_portrait','pose_fashion_standing','pose_couple_sunset','pose_rooftop_sunset','pose_beach_holiday']]
langs=json.loads((here/'metadata.json').read_text())
devices={'iPhone':(440,956),'iPad':(688,917)}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('POZ_CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for device,(w,h) in devices.items():
  for lang in langs:
   c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=3,locale=lang,has_touch=True,reduced_motion='reduce',service_workers='block')
   c.add_init_script("""(src)""".replace('(src)','''(() => {
     const fake = async () => {
       const img=new Image();
       img.src='/src/assets/images/SOURCE';
       await img.decode();
       const video=document.createElement('canvas');video.width=720;video.height=960;
       const ctx=video.getContext('2d');
       const ratio=Math.max(720/img.naturalWidth,960/img.naturalHeight);
       const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
       const draw=()=>ctx.drawImage(img,(720-w)/2,(960-h)/2,w,h);
       draw();const s=video.captureStream(24);
       const track=s.getVideoTracks()[0],stop=track.stop.bind(track);
       const timer=setInterval(draw,40);track.stop=()=>{clearInterval(timer);stop()};
       return s;
     };
     navigator.mediaDevices.getUserMedia=fake;
   })();'''.replace('SOURCE',src)))
   pg=c.new_page()
   pg.set_default_timeout(6000)
   pg.goto(base)
   pg.evaluate("""async lang=>{ const db=await import('/src/storage/db.ts'); await db.saveSettings({...db.DEFAULT_SETTINGS,language:lang,onboardingCompleted:true,shutterSound:false}); }""",lang.split('-')[0])
   pg.reload()
   pg.wait_for_function("document.querySelector('main article img')?.naturalWidth>0")
   t=pg.evaluate("""async l => { const m=await import('/src/i18n/translations.ts');return m.translations[l] }""",lang.split('-')[0])
   def shot(i):
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(350)
    pg.screenshot(path=out/f'{device}-{lang}-{i}.png',animations='disabled')
   shot(2)
   pg.locator(f'main article:visible:has(img[src$="{src}"])').first.click()
   pg.get_by_role('button',name=t['discover']['usePose'],exact=True).click()
   pg.wait_for_function("document.querySelector('video')?.readyState >= 2")
   pg.wait_for_timeout(2800)
   shot(1)
   pg.get_by_role('button',name='Shutter',exact=True).click()
   back=pg.get_by_role('button',name=t['common']['back'],exact=True)
   expect(back).to_be_visible()
   filt=pg.get_by_role('button',name=t['editor']['filters'],exact=True)
   if filt.count(): filt.first.click()
   shot(3)
   back.click()
   if not pg.get_by_role('button',name=t['nav']['albums'],exact=True).count():
    pg.get_by_role('button',name=t['common']['back'],exact=True).click()
   pg.evaluate("""async names => {
     const db=await import('/src/storage/db.ts');
     const real=(await db.loadPhotos())[0];
     for(const [i,name] of names.entries()){
       const img=new Image(); img.src='/src/assets/images/'+name; await img.decode();
       const c=document.createElement('canvas'); c.width=480; c.height=Math.round(480*img.naturalHeight/img.naturalWidth);
       c.getContext('2d').drawImage(img,0,0,c.width,c.height);
       const photo=c.toDataURL('image/jpeg',.87); const at=Date.now()-(i+1)*3600000;
       await db.savePhoto({...real,id:'fixture-'+i,originalDataUrl:photo,editedDataUrl:photo,referenceDataUrl:undefined,referenceName:undefined,createdAt:at,updatedAt:at,favorite:i===1});
     }
   }""",album)
   pg.reload()
   pg.get_by_role('button',name=t['nav']['albums'],exact=True).click()
   expect(pg.locator('main article img:visible')).to_have_count(6)
   shot(4)
   print(device,lang,'4 captures',flush=True)
   c.close()
 b.close()
