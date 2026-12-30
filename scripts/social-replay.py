"""Generate the sharing image from an actual archived BTC window."""
from pathlib import Path
import csv
from PIL import Image, ImageDraw, ImageFont
root=Path(__file__).resolve().parents[1]
im=Image.new("RGB",(1200,630),"#101712")
d=ImageDraw.Draw(im)
font=lambda size,bold=False: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans"+("-Bold" if bold else "")+".ttf",size)
mono=lambda size: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",size)
for x in range(0,1200,40): d.line((x,0,x,630),fill="#203027")
for y in range(0,630,40): d.line((0,y,1200,y),fill="#203027")
d.rounded_rectangle((36,36,1164,594),radius=18,fill="#17231a",outline="#426049",width=2)
d.text((72,66),"TENITOKA LABS     /     CRYPTO SURVIVOR",font=mono(24),fill="#b1c8b3")
d.text((72,140),"COULD YOU HAVE",font=font(58,True),fill="#f1f5ee")
d.text((72,216),"SURVIVED?",font=font(83,True),fill="#c0f56c")
d.text((74,334),"Real market history. Virtual capital.",font=font(26),fill="#e1eddf")
d.text((74,373),"No wallet. No signup. No real money.",font=font(23),fill="#a2b3a5")
with (root/"docs/market/btc.csv").open() as f:
    rows=[float(p["usd"]) for p in csv.DictReader(f) if "2022-10-15"<=p["date"]<="2023-01-15"]
lo,hi=min(rows),max(rows)
area=(765,132,1128,437); x0,y0,x1,y1=area
for y in range(y0,y1,50): d.line((x0,y,x1,y),fill="#364b39")
for x in range(x0,x1,60): d.line((x,y0,x,y1),fill="#364b39")
pts=[(x0+(x1-x0)*i/(len(rows)-1),y1-(y1-y0)*(v-lo)/(hi-lo)) for i,v in enumerate(rows)]
d.polygon(pts+[(x1,y1),(x0,y1)],fill="#283b28")
d.line(pts,fill="#c0f56c",width=4,joint="curve")
d.text((765,451),"ACTUAL BTC · 2022–23",font=mono(17),fill="#a2b3a5")
d.rounded_rectangle((72,490,1128,555),radius=8,fill="#c0f56c")
d.text((93,508),"13 HISTORICAL WINDOWS    /    DAILY CHALLENGE    /    BLIND REPLAY",font=mono(22),fill="#17220e")
im.save(root/"docs/social-replay.png",optimize=True)
