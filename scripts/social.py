from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
w,h=1200,630
im=Image.new('RGB',(w,h),'#101610')
d=ImageDraw.Draw(im)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
mono='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf'
def f(p,n):return ImageFont.truetype(p,n)
for x in range(0,w,36):d.line((x,0,x,h),fill='#1d281e')
for y in range(0,h,36):d.line((0,y,w,y),fill='#1d281e')
d.rectangle((26,26,1174,604),outline='#435444',width=2)
d.text((55,50),'TENITOKA LABS / FIELD NOTES / 2026',font=f(mono,19),fill='#d9fb83')
d.text((50,105),'CRYPTO',font=f(font,90),fill='#f2f1e7')
d.text((50,194),'SURVIVOR',font=f(font,90),fill='#f2f1e7')
d.text((50,302),'History leaves a mark.',font=f(serif,46),fill='#d9fb83')
d.text((55,412),'30 MOMENTS / 6 ERAS / 7 ARCHETYPES',font=f(mono,20),fill='#c0c8ba')
d.text((55,456),'No wallet. No API. Your memories.',font=f(mono,19),fill='#a9b5a4')
d.text((55,550),'@tenitoka_eth',font=f(mono,19),fill='#d9fb83')
# Central circular travel stamp
cx,cy=970,315
for r in [155,145,125,90]:d.ellipse((cx-r,cy-r,cx+r,cy+r),outline='#d9fb83' if r in [155,90] else '#718753',width=2)
for dx,dy in [(90,0),(0,90),(63,63),(63,-63)]:d.line((cx-dx,cy-dy,cx+dx,cy+dy),fill='#d9fb83',width=3)
d.ellipse((cx-37,cy-37,cx+37,cy+37),fill='#d9fb83')
d.ellipse((cx-11,cy-11,cx+11,cy+11),fill='#101610')
d.text((cx-90,cy+175),'2009 — 2026',font=f(mono,22),fill='#d9fb83')
im.save(Path(__file__).parent.parent/'docs/social.png',optimize=True)
