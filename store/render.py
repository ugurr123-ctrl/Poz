from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import json, math, os, random
here=Path(__file__).resolve().parent
raw=Path(os.environ.get('POZORA_RAW','/tmp/pozora-raw'))
out=Path(os.environ.get('POZORA_OUTPUT','../pozora-store-preview'))
meta=json.loads((here/'metadata.json').read_text())
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerifCondensed.ttf'
sans='/usr/share/fonts/truetype/open-sans/OpenSans-Semibold.ttf'
palettes=[((24,27,34),(11,13,18),(215,192,154)),((35,31,35),(15,14,19),(222,184,162)),((21,36,34),(11,20,21),(175,214,198)),((33,29,44),(15,13,24),(206,192,226))]
devices={'iPhone':(1320,2868),'iPad':(2064,2752)}
def font(f,n): return ImageFont.truetype(f,int(n))
for device,(w,h) in devices.items():
 k=min(w/1320,1.40)
 for lang,data in meta.items():
  root=out/device/lang
  root.mkdir(parents=True,exist_ok=True)
  for i,(tag,headline,subtitle) in enumerate(data['cards'],1):
   lit,shade,accent=palettes[i-1]
   bg=Image.new('RGB',(w,h),shade); pix=ImageDraw.Draw(bg)
   for y in range(h):
    v=(1-y/h)**1.4
    pix.line((0,y,w,y),fill=tuple(int(a*v+b*(1-v)) for a,b in zip(lit,shade)))
   deco=ImageDraw.Draw(bg)
   for j in range(6):
    r=int((560+j*52)*k); cx=w//2; cy=int(h*.59)
    deco.ellipse((cx-r,cy-r,cx+r,cy+r),outline=tuple(int(.12*a+.88*b) for a,b in zip(accent,lit)),width=max(1,round(k)))
   pad=int(w*.07); lw=max(1,round(k))
   deco.line((pad,int(133*k),w-pad,int(133*k)),fill=accent,width=lw)
   deco.text((pad,100*k),'P O Z O R A',font=font(sans,32*k),fill='#f8f5f0',anchor='ls')
   deco.text((w-pad,100*k),f'0{i}  /  04',font=font(sans,26*k),fill=accent,anchor='rs')
   deco.text((w/2,205*k),tag,font=font(sans,31*k),fill=accent,anchor='mm')
   size=int((110 if device=='iPhone' else 100)*k)
   while max(deco.textlength(s,font=font(serif,size)) for s in headline.splitlines())>w*.89: size-=1
   top=int(270*k); line=int(size*1.04)
   for j,s in enumerate(headline.splitlines()):
    deco.text((w/2,top+j*line),s,font=font(serif,size),fill='#faf7ef',anchor='mt')
   sub_top=top+line*2+int(24*k)
   deco.text((w/2,sub_top),subtitle,font=font(sans,35*k),fill='#e0ddd8',anchor='mt')
   cap=Image.open(raw/f'{device}-{lang}-{i}.png').convert('RGB')
   start=max(int(sub_top+80*k),int(h*.265))
   maxh=h-start-int(90*k)
   scale=min(w*.82/cap.width,maxh/cap.height)
   cap=cap.resize((round(cap.width*scale),round(cap.height*scale)),Image.Resampling.LANCZOS)
   x=(w-cap.width)//2; y=start; r=int(50*k)
   shadow=Image.new('L',(w,h)); sd=ImageDraw.Draw(shadow)
   sd.rounded_rectangle((x-19,y+12,x+cap.width+19,y+cap.height+31),radius=r+15,fill=200)
   bg.paste('#060607',(0,0,w,h),shadow.filter(ImageFilter.GaussianBlur(38*k)))
   d=ImageDraw.Draw(bg); d.rounded_rectangle((x-8,y-8,x+cap.width+7,y+cap.height+7),radius=r+7,fill='#15171b',outline=accent,width=3)
   mask=Image.new('L',cap.size); ImageDraw.Draw(mask).rounded_rectangle((0,0,cap.width-1,cap.height-1),radius=r,fill=255)
   bg.paste(cap,(x,y),mask)
   bg.save(root/f'{i:02}.jpg',quality=91,optimize=True,subsampling=0)
print('Rendered',len(list(out.glob('*/*/*.jpg'))),'JPG')
