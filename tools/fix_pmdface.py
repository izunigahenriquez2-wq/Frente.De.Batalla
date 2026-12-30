#!/usr/bin/env python3
"""Reemplaza las 'caras' pmdface defectuosas (hojas de sprites 640x80) por un retrato 40x40 x8 generado del sprite frontal (Idle).
Uso: python3 tools/fix_pmdface.py"""
from PIL import Image, ImageDraw
import glob, os, re
root=os.path.join(os.path.dirname(__file__),'..')
def frame(dex):
    d=os.path.join(root,'assets/actors',str(dex))
    for nm in ('Idle','Walk'):
        p=os.path.join(d,nm+'-Anim.png')
        if os.path.exists(p):
            x=open(os.path.join(d,'AnimData.xml')).read()
            m=re.search(r'<Name>'+nm+r'</Name>.*?<FrameWidth>(\d+)</FrameWidth>\s*<FrameHeight>(\d+)</FrameHeight>',x,re.S)
            w,h=int(m.group(1)),int(m.group(2))
            return Image.open(p).convert('RGBA').crop((0,0,w,h))   # fila 0 = mirando abajo (de frente), frame 0
    return None
n=0
for f in glob.glob(os.path.join(root,'assets/pmdface/*.png')):
    b=os.path.basename(f)[:-4]
    if not b.isdigit(): continue
    im=Image.open(f)
    if im.size!=(640,80): continue
    fr=frame(int(b))
    if fr is None: continue
    bb=fr.getbbox()
    if not bb: continue
    fr=fr.crop(bb)
    if fr.width>fr.height*1.2:   # sprites anchos (aves): centro del cuerpo y cabeza
        cw=int(fr.height*1.15);x0=(fr.width-cw)//2;fr=fr.crop((x0,0,x0+cw,fr.height))
    s=min(34/fr.width,34/fr.height);s=max(1,int(s)) if s>=1 else s
    fr=fr.resize((max(1,round(fr.width*s)),max(1,round(fr.height*s))),Image.NEAREST)
    strip=Image.new('RGBA',(320,40))
    for i in range(8):
        t=Image.new('RGBA',(40,40));dr=ImageDraw.Draw(t)
        for y in range(40):
            k=y/39;dr.line([(0,y),(40,y)],fill=(int(120+60*k),int(150+40*k),int(190-30*k),255))
        t.alpha_composite(fr,((40-fr.width)//2,(40-fr.height)//2+ (1 if i in(1,3) else 0)))
        strip.paste(t,(i*40,0))
    strip.save(f);n+=1
print('retratos regenerados:',n)
