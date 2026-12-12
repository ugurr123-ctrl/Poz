from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from zipfile import ZipFile,ZIP_DEFLATED
import os,json
here=Path(__file__).resolve().parent
root=Path(os.environ.get('POZORA_OUTPUT','../pozora-store-preview'))
data=json.loads((here/'metadata.json').read_text())
for device,size in [('iPhone',(1320,2868)),('iPad',(2064,2752))]:
 p=list((root/device).glob('*/*.jpg'))
 assert len(p)==24
 for f in p:
  with Image.open(f) as im:
   assert im.size==size and im.mode=='RGB'; im.verify()
 out=root/f'Pozora-{device}-Magaza-Paketi.zip'
 with ZipFile(out,'w',ZIP_DEFLATED) as z:
  for f in sorted(p): z.write(f,f.relative_to(root))
  z.write(here/'README.md','README.md')
  z.write(here/'privacy-support-draft.md','Gizlilik-ve-Destek-Taslagi.md')
  z.write(here/'metadata.json','metadata.json')
  z.write(here.parent/'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png','Pozora-Icon-1024.png')
  for lang,v in data.items():
   z.writestr(f'Magaza-Metinleri/{lang}.txt',f"{v['name']}\n{v['subtitle']}\n\nKEYWORDS\n{v['keywords']}\n\nPROMO\n{v['promo']}\n\nDESCRIPTION\n{v['intro']}\n\n" + "\n".join('• '+x for x in v['bullets']))
 with ZipFile(out) as z: assert z.testzip() is None
 print(out,out.stat().st_size)
sheet=Image.new('RGB',(1440,824),'#0E0E13')
d=ImageDraw.Draw(sheet)
font='/usr/share/fonts/truetype/open-sans/OpenSans-Semibold.ttf'
d.text((34,23),'POZORA   /   APP STORE',font=ImageFont.truetype(font,31),fill='#F2ECE3')
for i,p in enumerate(sorted((root/'iPhone/tr').glob('*.jpg'))):
 im=Image.open(p); im.thumbnail((328,716),Image.Resampling.LANCZOS)
 sheet.paste(im,(35+i*354,82))
sheet.save(root/'Pozora-Turkce-Onizleme.jpg',quality=93,subsampling=0)
