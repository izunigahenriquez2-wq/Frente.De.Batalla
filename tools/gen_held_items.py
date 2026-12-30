#!/usr/bin/env python3
"""Genera iconos pixel-art 24x24 de objetos equipables (estilo de los objetos de los juegos principales).
Uso: python3 tools/gen_held_items.py  -> assets/items/h_<id>.png"""
from PIL import Image, ImageDraw
import math, os
OUT=os.path.join(os.path.dirname(__file__),'..','assets','items')
OL=(36,28,44,255)
def C(h,a=255):
    h=h.lstrip('#')
    if len(h)==3:h=''.join(ch*2 for ch in h)
    return (int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
class Cv:
    def __init__(s):
        s.im=Image.new('RGBA',(24,24),(0,0,0,0));s.d=ImageDraw.Draw(s.im)
    def px(s,x,y,c):
        if 0<=x<24 and 0<=y<24:s.im.putpixel((int(x),int(y)),C(c) if isinstance(c,str) else c)
    def ell(s,cx,cy,rx,ry,c):
        for y in range(24):
            for x in range(24):
                if ((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1:s.px(x,y,c)
    def poly(s,pts,c):s.d.polygon(pts,fill=C(c) if isinstance(c,str) else c)
    def rect(s,x0,y0,x1,y1,c):s.d.rectangle([x0,y0,x1,y1],fill=C(c) if isinstance(c,str) else c)
    def line(s,pts,c,w=1):s.d.line(pts,fill=C(c) if isinstance(c,str) else c,width=w)
    def shade(s,light,dark,dx=-.35,dy=-.5):
        """sombrea por posición respecto al centro de masa: bordes opuestos a la luz más oscuros (solo pixeles de color 'base' ya puestos no se tocan; se aplica a todo)"""
        pass
    def outline(s):
        src=s.im.copy();W=s.im.load();S=src.load()
        for y in range(24):
            for x in range(24):
                if S[x,y][3]==0:
                    for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                        xx,yy=x+dx,y+dy
                        if 0<=xx<24 and 0<=yy<24 and S[xx,yy][3]>0 and S[xx,yy]!=OL:W[x,y]=OL;break
    def save(s,n):
        s.outline();s.im.save(os.path.join(OUT,'h_'+n+'.png'))
def sphere(c,cx,cy,r,base,light,dark,spec=True):
    for y in range(24):
        for x in range(24):
            dx,dy=x+.5-cx,y+.5-cy
            if dx*dx+dy*dy<=r*r:
                t=(dx*.5+dy*.8)/r   # + = abajo-derecha = sombra
                col=dark if t>.45 else light if t<-.35 else base
                c.px(x,y,col)
    if spec:
        c.px(cx-r*.45,cy-r*.5,'#ffffff');c.px(cx-r*.45+1,cy-r*.5,'#ffffff');c.px(cx-r*.45,cy-r*.5+1,'#ffffff')

def life_orb():
    c=Cv();sphere(c,12,12.5,9.2,'#e0455f','#ff8aa0','#9a1f45')
    # anillo claro y rombo central (rasgo de la Vidasfera)
    for a in range(0,360,6):
        x=12+math.cos(math.radians(a))*5.6;y=12.5+math.sin(math.radians(a))*5.6*.55
        c.px(x,y+1.5,'#ffd0dc')
    c.poly([(12,9),(14,12),(12,16),(10,12)],'#ffe9ef');c.px(12,12,'#e0455f');c.px(12,11,'#e0455f')
    c.px(7,7,'#fff');c.px(8,6,'#fff');c.px(7,8,'#fff');c.save('life_orb')
def miracle_seed():
    c=Cv()
    # semilla en forma de gota verde con brote
    c.ell(12,15,6.8,7.2,'#4fbf3f');c.poly([(12,5),(17,12),(7,12)],'#4fbf3f')
    c.ell(12,15,6.8,7.2,'#4fbf3f')
    for y in range(24):
        for x in range(24):
            p=c.im.getpixel((x,y))
            if p[3] and p==C('#4fbf3f'):
                if x>=13 and y>=14:c.px(x,y,'#2f8f2f')
                elif x<=10 and y<=14:c.px(x,y,'#86e870')
    c.px(9,12,'#d8ffc8');c.px(9,13,'#d8ffc8');c.px(10,11,'#d8ffc8')
    # brote
    c.line([(12,5),(12,2)],'#2c7a2c',2);c.poly([(12,3),(18,2),(17,6),(13,5)],'#5ee05a');c.line([(13,4),(17,3)],'#2c7a2c',1)
    c.poly([(11,4),(6,3),(7,7),(10,6)],'#3fc03f');c.save('miracle_seed')
def charcoal():
    c=Cv();c.poly([(4,15),(6,8),(12,5),(19,8),(21,15),(17,20),(8,20)],'#40404a')
    c.poly([(6,8),(12,5),(14,9),(9,12)],'#5c5c6a');c.poly([(14,9),(19,8),(21,15),(17,14)],'#2c2c34');c.poly([(8,20),(4,15),(9,15),(11,19)],'#2c2c34')
    for p in [(9,14),(14,13),(12,17),(16,16)]:c.px(*p,'#ff8a2a');
    c.px(10,14,'#ffd34a');c.px(13,17,'#ffd34a');c.save('charcoal')
def mystic_water():
    c=Cv();c.poly([(12,2),(19,13),(12,22),(5,13)],'#2f86e8');c.ell(12,15,7,7,'#2f86e8');c.poly([(12,2),(17,11),(7,11)],'#2f86e8')
    for y in range(24):
        for x in range(24):
            p=c.im.getpixel((x,y))
            if p[3]:
                if x>=13 and y>=13:c.px(x,y,'#1c5cb8')
                elif x<=10 and y>=8 and y<=17:c.px(x,y,'#6cc0ff')
    c.px(9,11,'#fff');c.px(9,12,'#fff');c.px(10,10,'#fff');c.save('mystic_water')
def spell_tag():
    c=Cv();c.poly([(7,2),(18,2),(18,20),(12,23),(7,20)],'#efe3f8');c.rect(7,2,18,5,'#7a3fc0')
    c.rect(8,6,17,6,'#c9b5e0');c.ell(12.5,13,3.5,2.4,'#7a3fc0');c.ell(12.5,13,1.4,1.4,'#fff');c.px(12,13,'#2a1040')
    c.line([(9,17),(16,17)],'#7a3fc0',1);c.save('spell_tag')
def dragon_fang():
    c=Cv();c.poly([(7,3),(18,3),(20,6),(15,21),(12,22),(9,14),(7,6)],'#f4e2a0')
    c.poly([(15,5),(19,5),(20,6),(15,21),(13,21),(15,12)],'#d8b860');c.poly([(8,5),(11,5),(11,13),(9,9)],'#fff6d0')
    c.rect(7,3,18,4,'#b88a38');c.save('dragon_fang')
def soft_sand():
    c=Cv();c.poly([(2,20),(6,12),(11,8),(16,9),(21,16),(22,20)],'#e8c878')
    c.poly([(11,8),(16,9),(21,16),(22,20),(15,20),(14,14)],'#c9a050');c.poly([(6,12),(11,8),(12,12),(8,16)],'#f6e0a0')
    for p in [(8,17),(12,15),(17,18),(10,19),(5,18)]:c.px(*p,'#a47c34')
    c.save('soft_sand')
def never_melt_ice():
    c=Cv();c.poly([(12,2),(19,8),(18,18),(12,22),(5,18),(5,8)],'#9fe6f8')
    c.poly([(12,2),(19,8),(12,10)],'#e4fbff');c.poly([(12,10),(19,8),(18,18),(12,22)],'#5cc0e0');c.poly([(5,8),(12,10),(12,22),(5,18)],'#b8f0ff')
    c.line([(12,10),(12,21)],'#e4fbff',1);c.px(8,12,'#fff');c.px(8,13,'#fff');c.save('never_melt_ice')
def poison_barb():
    c=Cv();c.poly([(12,1),(17,10),(15,22),(9,22),(7,10)],'#9a4fd6');c.poly([(12,1),(17,10),(15,22),(13,22),(13,9)],'#6a2aa0')
    c.poly([(12,3),(9,10),(10,20),(8,10)],'#d09aff');c.rect(8,18,16,22,'#4a2070');c.rect(9,19,15,20,'#8a5ac0');c.save('poison_barb')
def sharp_beak():
    c=Cv();c.poly([(3,6),(14,3),(20,6),(21,12),(17,20),(13,12),(8,10)],'#f2c43c')
    c.poly([(3,6),(14,3),(20,6),(10,8)],'#fff0a0');c.poly([(21,12),(17,20),(13,12),(16,10)],'#c08a1c');c.poly([(8,10),(13,12),(17,20),(10,13)],'#e0a828')
    c.px(15,7,'#2a1a10');c.px(16,7,'#2a1a10');c.save('sharp_beak')
def pixie_plate():
    c=Cv();c.rect(3,4,20,19,'#ff9ccd');c.rect(3,4,20,6,'#ffc4e2');c.rect(3,17,20,19,'#d0609a');c.rect(18,4,20,19,'#d0609a')
    c.poly([(11.5,7),(13,11),(17,11.5),(14,14),(15,18),(11.5,15.5),(8,18),(9,14),(6,11.5),(10,11)],'#fff4fa');c.save('pixie_plate')
def wide_lens():
    c=Cv();c.ell(10,10,8,8,'#2a2438');c.ell(10,10,6.4,6.4,'#8fd8f8')
    c.poly([(5,10),(8,5),(12,5)],'#d8f6ff');c.px(6,7,'#fff');c.px(7,6,'#fff')
    c.poly([(15,16),(18,14),(22,20),(20,22)],'#8a5a2a');c.save('wide_lens')
def eviolite():
    c=Cv();c.poly([(12,2),(20,8),(20,16),(12,22),(4,16),(4,8)],'#d890e8')
    c.poly([(12,2),(20,8),(12,11),(4,8)],'#f6d0ff');c.poly([(12,11),(20,8),(20,16),(12,22)],'#a85cc0');c.poly([(4,8),(12,11),(12,22),(4,16)],'#c070dc')
    c.px(8,7,'#fff');c.px(9,6,'#fff');c.save('eviolite')
def swift_feather():
    c=Cv();c.poly([(20,2),(14,4),(8,10),(5,17),(3,22),(7,19),(13,16),(18,10)],'#9fd8ff')
    c.poly([(20,2),(14,4),(11,9),(17,8)],'#e2f6ff');c.poly([(18,10),(13,16),(7,19),(5,17),(8,10)],'#5aa8e8')
    c.line([(20,2),(3,22)],'#2a5a9a',1);c.save('swift_feather')
def item_finder():
    c=Cv();c.ell(10,12,8,7,'#e8a030');c.ell(10,12,6,5,'#fff0b8');c.rect(9,9,11,15,'#c05030');c.rect(6,11,13,13,'#c05030')
    c.poly([(16,6),(22,3),(22,9)],'#a0a8b8');c.rect(15,15,22,18,'#6a7088');c.rect(15,15,22,16,'#9aa2b8');c.save('item_finder')
def choice_scarf():
    c=Cv();c.poly([(2,6),(20,5),(22,12),(4,13)],'#e8584a');c.poly([(2,6),(20,5),(20,8),(2,9)],'#ff9a80')
    c.poly([(4,13),(22,12),(21,15),(5,16)],'#a82e2e');c.poly([(14,13),(21,14),(23,22),(16,22)],'#d8483a');c.poly([(16,22),(23,22),(23,20),(17,19)],'#8a2020')
    for x in (6,10,14,18):c.px(x,8,'#fff0e0')
    c.save('choice_scarf')
def razor_claw():
    c=Cv();c.poly([(4,22),(5,12),(9,5),(17,2),(21,3),(14,7),(11,12),(10,22)],'#c8d0e0')
    c.poly([(17,2),(21,3),(14,7),(11,12),(10,16),(9,9),(13,5)],'#f4f8ff');c.poly([(5,12),(9,5),(9,22),(4,22)],'#7a88a8')
    c.rect(3,19,12,23,'#a83838');c.rect(3,19,12,20,'#e06a6a');c.save('razor_claw')
def expert_belt():
    c=Cv();c.rect(1,9,22,15,'#2c2c3a');c.rect(1,9,22,10,'#4a4a60');c.rect(1,14,22,15,'#16161e')
    c.rect(8,6,15,18,'#e8b830');c.rect(10,9,13,15,'#2c2c3a');c.rect(8,6,15,7,'#fff0a0');c.rect(8,17,15,18,'#a07818');c.save('expert_belt')
def assault_vest():
    c=Cv();c.poly([(3,5),(9,3),(11,6),(13,6),(15,3),(21,5),(20,21),(4,21)],'#6a7a58')
    c.poly([(11,6),(13,6),(13,21),(11,21)],'#3a4430');c.poly([(3,5),(9,3),(9,10),(4,12)],'#8a9a74');c.poly([(15,3),(21,5),(20,21),(15,21)],'#4a5840')
    c.rect(5,14,9,18,'#3a4430');c.rect(15,14,19,18,'#2a3220');c.rect(6,15,8,16,'#8a9a74');c.save('assault_vest')
def zoom_lens():
    c=Cv();c.rect(3,6,20,19,'#38384a');c.rect(3,6,20,8,'#5a5a72');c.ell(11.5,13,6,6,'#1c1c28');c.ell(11.5,13,4.4,4.4,'#58b0f0');c.ell(11.5,13,2,2,'#c8ecff')
    c.rect(15,3,19,5,'#c02e2e');c.px(8,10,'#fff');c.px(9,9,'#fff');c.save('zoom_lens')
def big_nugget():
    c=Cv();c.poly([(3,16),(5,9),(11,5),(18,6),(21,12),(19,19),(11,21),(5,20)],'#f0c030')
    c.poly([(5,9),(11,5),(13,9),(8,12)],'#fff0a0');c.poly([(21,12),(19,19),(11,21),(14,15)],'#b88818');c.poly([(3,16),(8,12),(9,17),(5,20)],'#d8a820')
    c.px(10,8,'#fff');c.px(11,7,'#fff');c.px(16,10,'#fff0a0');c.save('big_nugget')
def clover():
    c=Cv()
    for cx,cy in [(8,8),(16,8),(8,15),(16,15)]:c.ell(cx,cy,4.4,4.4,'#4cc050')
    for cx,cy in [(7,7),(15,7),(7,14),(15,14)]:c.ell(cx,cy,1.4,1.4,'#a8f0a0')
    c.line([(12,13),(15,22)],'#2c7a30',2);c.save('clover')
def sitrus_heal():pass
def hearth(): pass
for f in (life_orb,miracle_seed,charcoal,mystic_water,spell_tag,dragon_fang,soft_sand,never_melt_ice,poison_barb,sharp_beak,pixie_plate,wide_lens,eviolite,swift_feather,item_finder,choice_scarf,razor_claw,expert_belt,assault_vest,zoom_lens,big_nugget,clover):f()
print('ok')
