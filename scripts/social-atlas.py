from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
W,H=1200,630
im=Image.new('RGB',(W,H),'#101711');d=ImageDraw.Draw(im)
mono='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf';serif='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf';italic='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf'
F=lambda p,n:ImageFont.truetype(p,n)
for x in range(0,W,36):d.line((x,0,x,H),fill='#1d281e')
for y in range(0,H,36):d.line((0,y,W,y),fill='#1d281e')
d.rounded_rectangle((24,24,1176,606),radius=18,outline='#465b44',width=2)
d.text((55,52),'CRYPTO SURVIVOR / HISTORY ATLAS',font=F(mono,20),fill='#c8f480')
d.text((53,128),'Crypto history,',font=F(serif,69),fill='#eef3e7')
d.text((52,216),'decoded.',font=F(italic,89),fill='#c8f480')
d.text((55,355),'65 sourced events  /  6 eras',font=F(mono,25),fill='#eef3e7')
d.text((55,403),'7,567 real market observations',font=F(mono,23),fill='#a6b3a5')
d.text((55,458),'Archive • Compare • Time machine',font=F(mono,21),fill='#a6b3a5')
d.text((55,548),'2009—2026   /   @tenitoka_eth',font=F(mono,18),fill='#c8f480')
cx,cy=970,305
for rad in [170,138,100,65]:d.ellipse((cx-rad,cy-rad,cx+rad,cy+rad),outline='#779959' if rad in (170,100) else '#37523c',width=2)
d.line((cx-170,cy,cx+170,cy),fill='#779959',width=2)
d.line((cx,cy-170,cx,cy+170),fill='#779959',width=2)
d.polygon([(cx,cy-65),(cx+43,cy),(cx,cy+65),(cx-43,cy)],outline='#c8f480',width=4)
for dx,dy in [(0,-170),(-170,0),(170,0),(0,170),(-97,-97),(97,97)]:
 d.ellipse((cx+dx-5,cy+dy-5,cx+dx+5,cy+dy+5),fill='#c8f480')
d.text((cx-70,cy+193),'HISTORY ATLAS',font=F(mono,18),fill='#a6b3a5')
im.save(Path(__file__).resolve().parent.parent/'docs/social-atlas.png',optimize=True)
