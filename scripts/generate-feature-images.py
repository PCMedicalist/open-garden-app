#!/usr/bin/env python3
"""Generate Green Thumb's feature illustrations locally — offline, deterministic.

Two assets:
  planting-calendar.png — a calendar grid with a seedling breaking through,
                          frost-to-frost season band, bright garden palette.
  soil-depths.png       — a soil profile with 10/20/30 cm depth bands, moisture
                          bars and sensor markers (illustrative, no invented data).
Brand source of truth: app/globals.css. No AI model, no API, no drift.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parents[1] / "public" / "images"
SOIL = (246, 251, 244); LEAF_PALE=(238,247,233); LEAF_SOFT=(227,241,220)
LEAF=(21,148,71); LEAF_DEEP=(14,122,61); SUN=(217,131,36); SUN_PALE=(255,246,228)
INK=(23,54,31); MOSS=(77,107,82); WHITE=(255,255,255)
FONTS = Path.home()/".fonts"/"pcmedicalist"
DISPLAY = FONTS/"SpaceGrotesk.ttf"; BODY = FONTS/"Inter.ttf"

def font(p, s):
    return ImageFont.truetype(str(p), s) if p.exists() else ImageFont.load_default()

def rr(d, box, r, fill, outline=None, w=1):
    d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=w)

def backdrop(w,h,sun=(980,120),leaf=(120,540)):
    img=Image.new("RGB",(w,h),SOIL); px=img.load()
    for y in range(h):
        for x in range(w):
            d1=((x-leaf[0])**2+(y-leaf[1])**2)**0.5
            d2=((x-sun[0])**2+(y-sun[1])**2)**0.5
            g1=max(0,1-d1/(w*0.9)); g2=max(0,1-d2/(w*0.75))
            c=[SOIL[i]+(LEAF_PALE[i]-SOIL[i])*g1*0.8+(SUN_PALE[i]-SOIL[i])*g2*0.85 for i in range(3)]
            px[x,y]=tuple(int(v) for v in c)
    return img.convert("RGBA")

def seedling(d, cx, base, scale=1.0):
    h=int(160*scale); stem=(cx,base,cx-6,base-h)
    d.line(stem, fill=LEAF_DEEP+(255,), width=max(3,int(8*scale)))
    def leaf(cxo,yo,ang,ln):
        import math
        a=math.radians(ang); dx,dy=math.cos(a),math.sin(a); px_,py_=-dy,dx
        tip=(cxo+dx*ln,yo+dy*ln); base_p=(cxo-dx*ln*0.3,yo-dy*ln*0.3)
        c1=(cxo+px_*ln*0.4,yo+py_*ln*0.4); c2=(cxo-px_*ln*0.4,yo-py_*ln*0.4)
        def quad(p0,p1,p2,n=16):
            return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],
                     (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in (i/n for i in range(n+1))]
        d.polygon(quad(base_p,c1,tip)+quad(tip,c2,base_p), fill=LEAF+(255,))
    leaf(cx-10,base-int(h*0.35),205,int(72*scale))
    leaf(cx-4,base-int(h*0.6),15,int(78*scale))

def planting():
    W,H=1000,560
    img=backdrop(W,H); d=ImageDraw.Draw(img,"RGBA")
    # calendar card
    x0,y0,x1,y1=60,70,600,500
    d.rounded_rectangle((x0+8,y0+10,x1+8,y1+10),radius=26,fill=(20,60,35,18))
    rr(d,(x0,y0,x1,y1),26,WHITE+(238,),LEAF+(90,),3)
    d.text((x0+34,y0+24),"Season at a glance",font=font(DISPLAY,30),fill=INK)
    d.text((x0+34,y0+64),"Your frost dates, your timeline",font=font(BODY,18),fill=MOSS)
    # season band
    bx0,bx1=x0+34,x1-34; by=196; bh=34
    rr(d,(bx0,by,bx1,by+bh),17,LEAF_SOFT+(255,))
    rr(d,(bx0+150,by,bx1-120,by+bh),17,LEAF+(210,))
    d.text((bx0,by-26),"last frost",font=font(BODY,15),fill=MOSS)
    d.text((bx1-118,by-26),"first frost",font=font(BODY,15),fill=MOSS)
    # week dots
    for i in range(9):
        cx=bx0+22+i*((bx1-bx0-44)/8)
        col=LEAF_DEEP if bx0+150<cx<bx1-120 else MOSS
        d.ellipse((cx-6,by+11,cx+6,by+23),fill=col+(255,))
    # grid cells
    gx,gy=x0+34,y0+265
    for row in range(4):
        for col in range(7):
            cx=gx+col*67; cy=gy+row*62
            fill=SUN_PALE+(255,) if (row,col) in {(1,2),(2,5)} else WHITE+(255,)
            rr(d,(cx,cy,cx+56,cy+50),12,fill,LEAF_SOFT+(255,),2)
            d.text((cx+9,cy+12),str(1+row*7+col),font=font(BODY,15),fill=MOSS)
    # seedling marker over a planted cell
    seedling(d,gx+2*67+28,gy+1*62+52,scale=0.75)
    # right column
    d.text((660,120),"Planting",font=font(DISPLAY,52),fill=INK)
    d.text((660,180),"calendar",font=font(DISPLAY,52),fill=LEAF_DEEP)
    d.text((664,270),"Enter your own frost dates.",font=font(BODY,22),fill=INK)
    d.text((664,304),"No invented crop tables.",font=font(BODY,22),fill=INK)
    d.text((664,338),"Days-to-frost, calculated",font=font(BODY,22),fill=INK)
    d.text((664,372),"from what you entered.",font=font(BODY,22),fill=INK)
    rr(d,(660,430,930,480),24,LEAF+(255,))
    d.text((684,442),"Measure, don't guess",font=font(BODY,20),fill=WHITE)
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"planting-calendar.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)

def soil():
    W,H=1000,560
    img=backdrop(W,H,sun=(920,90),leaf=(80,500)); d=ImageDraw.Draw(img,"RGBA")
    # soil profile column
    x0,y0,x1,y1=70,90,520,500
    bands=[(LEAF_SOFT,(y0,y0+100)),((224,236,205),(y0+100,y0+220)),((208,224,190),(y0+220,y1))]
    for col,(a,b) in bands:
        d.rectangle((x0,a,x1,b),fill=col+(255,))
    d.rounded_rectangle((x0,y0,x1,y1),radius=18,outline=LEAF_DEEP+(255,),width=4)
    for depth,yy in ((10,y0+60),(20,y0+160),(30,y0+290)):
        d.line((x0,yy,x1,yy),fill=(255,255,255,170),width=2)
        d.text((x0+14,yy-34),f"{depth} cm",font=font(BODY,18),fill=INK)
        # sensor marker + moisture bar (illustrative proportion, not data)
        pct={10:64,20:48,30:72}[depth]
        bw=int((x1-x0-120)*pct/100)
        rr(d,(x0+100,yy-14,x0+100+bw,yy+14),14,LEAF+(235,))
        d.ellipse((x0+72,yy-9,x0+90,yy+9),fill=SUN+(255,))
    # roots
    import random
    random.seed(7)
    for i in range(16):
        sx=x0+30+i*26; sy=y0-6
        d.line((sx,sy,sx+random.randint(-22,22),y0+random.randint(40,260)),fill=LEAF_DEEP+(90,),width=2)
    seedling(d,270,y0,scale=1.1)
    # right copy
    d.text((570,120),"Soil moisture",font=font(DISPLAY,48),fill=INK)
    d.text((570,180),"by depth",font=font(DISPLAY,48),fill=LEAF_DEEP)
    for i,line in enumerate(["Log your own sensor readings.", "See averages and trend per depth.", "Core GroundMoisture contract.", "No readings invented for you."]):
        d.text((574,270+i*38),line,font=font(BODY,22),fill=INK)
    rr(d,(570,440,900,490),24,SUN_PALE+(255,),SUN+(140,),2)
    d.text((592,450),"Observed, not assumed",font=font(BODY,20),fill=(163,91,18))
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"soil-depths.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)


def harvest():
    W,H=1000,560
    img=backdrop(W,H,sun=(930,110),leaf=(70,520)); d=ImageDraw.Draw(img,"RGBA")
    # basket left
    x0,y0=80,300; bw,bh=390,210
    d.rounded_rectangle((x0-8,y0-8,x0+bw+8,y0+bh+8),radius=28,fill=(163,91,18,18))
    rr(d,(x0,y0,x0+bw,y0+bh),26,(196,150,92,255),(163,91,18,255),4)
    # weave lines
    for i in range(1,7):
        d.line((x0+i*bw/7,y0,x0+i*bw/7,y0+bh),fill=(163,91,18,70),width=2)
    for j in range(1,5):
        d.line((x0,y0+j*bh/5,x0+bw,y0+j*bh/5),fill=(163,91,18,70),width=2)
    # vegetables peeking out
    for cx,col,r in [(x0+60,(200,52,58),44),(x0+145,(21,148,71),52),(x0+235,(217,131,36),46),(x0+315,(14,122,61),50)]:
        d.ellipse((cx-r,y0-r*0.6,cx+r,y0+r*1.2),fill=col+(255,))
        d.ellipse((cx-r//2,y0-r*1.1,cx+r//2,y0-r*0.2),fill=LEAF+(255,))
    d.text((570,120),"Harvest",font=font(DISPLAY,54),fill=INK)
    d.text((570,184),"recorder",font=font(DISPLAY,54),fill=LEAF_DEEP)
    for i,line in enumerate(["Weigh what you actually picked.","Yield per area only when you","recorded the area yourself.","Season totals from your journal."]):
        d.text((574,274+i*38),line,font=font(BODY,22),fill=INK)
    rr(d,(570,440,920,490),24,LEAF+(255,))
    d.text((592,450),"Measured, not guessed",font=font(BODY,20),fill=WHITE)
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"harvest-basket.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)

def seeds():
    W,H=1000,560
    img=backdrop(W,H,sun=(900,100),leaf=(90,540)); d=ImageDraw.Draw(img,"RGBA")
    # seed tin grid left
    cols=[SUN_PALE,LEAF_SOFT,(255,246,228),LEAF_PALE]
    for i in range(4):
        x=70+(i%2)*220; y=120+(i//2)*210
        rr(d,(x,y,x+190,y+170),20,cols[i]+(255,),LEAF+(110,),3)
        d.ellipse((x+62,y+36,x+128,y+102),fill=LEAF+(220,))
        d.text((x+20,y+120),f"Lot {i+1:02d}",font=font(BODY,18),fill=INK)
    d.text((560,120),"Seed",font=font(DISPLAY,54),fill=INK)
    d.text((560,184),"inventory",font=font(DISPLAY,54),fill=LEAF_DEEP)
    for i,line in enumerate(["Track lots, sources and notes.","No prices, no affiliate links.","Your own germination records.","Local only, exportable JSON."]):
        d.text((564,274+i*38),line,font=font(BODY,22),fill=INK)
    rr(d,(560,440,920,490),24,SUN_PALE+(255,),SUN+(140,),2)
    d.text((582,450),"Know what you planted",font=font(BODY,20),fill=(163,91,18))
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"seed-inventory.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)

def seasons():
    W,H=1000,560
    img=backdrop(W,H,sun=(940,90),leaf=(60,530)); d=ImageDraw.Draw(img,"RGBA")
    # chart card left
    rr(d,(60,80,560,500),26,WHITE+(240,),LEAF+(90,),3)
    d.text((88,104),"Your seasons, side by side",font=font(DISPLAY,28),fill=INK)
    base=430; xs=[140,270,400]; heights=[110,180,145]; labels=["2024","2025","2026"]
    for x,h,lab in zip(xs,heights,labels):
        rr(d,(x-32,base-h,x+32,base),14,LEAF+(230,))
        d.text((x-18,base+12),lab,font=font(BODY,18),fill=MOSS)
    d.line((80,base,540,base),fill=LEAF_DEEP+(180,),width=3)
    d.text((580,110),"Season",font=font(DISPLAY,54),fill=INK)
    d.text((580,174),"comparison",font=font(DISPLAY,54),fill=LEAF_DEEP)
    for i,line in enumerate(["Compare years from journal data.","Only real records are counted.","No missing year is invented.","Water, notes and counts per year."]):
        d.text((584,264+i*38),line,font=font(BODY,22),fill=INK)
    rr(d,(580,430,930,480),24,LEAF+(255,))
    d.text((602,440),"Review, then improve",font=font(BODY,20),fill=WHITE)
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"season-comparison.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)


def journal():
    W,H=1000,560
    img=backdrop(W,H,sun=(930,110),leaf=(70,510)); d=ImageDraw.Draw(img,"RGBA")
    rr(d,(60,70,560,500),26,WHITE+(242,),LEAF+(90,),3)
    d.text((88,94),"Field notes",font=font(DISPLAY,30),fill=INK)
    d.text((88,134),"Date-stamped observations",font=font(BODY,17),fill=MOSS)
    entries=[("Jun 02","Watered Bed 2","12 L"),("Jun 05","First tomato","note"),("Jun 09","Soil at 10 cm","28%")]
    for i,(dt,what,val) in enumerate(entries):
        y=186+i*94
        rr(d,(88,y,532,y+76),16,LEAF_PALE+(255,),LEAF_SOFT+(255,),2)
        d.ellipse((100,y+20,124,y+44),fill=LEAF+(255,))
        d.text((140,y+12),dt,font=font(BODY,16),fill=MOSS)
        d.text((140,y+34),what,font=font(BODY,20),fill=INK)
        d.text((420,y+26),val,font=font(BODY,18),fill=LEAF_DEEP)
    d.text((600,110),"Garden",font=font(DISPLAY,54),fill=INK)
    d.text((600,174),"journal",font=font(DISPLAY,54),fill=LEAF_DEEP)
    for i,line in enumerate(["Record plantings and watering.","Add observations in your words.","Export everything as JSON.","No account, no upload."]):
        d.text((604,264+i*38),line,font=font(BODY,22),fill=INK)
    rr(d,(600,430,930,480),24,LEAF+(255,))
    d.text((622,440),"Your records stay yours",font=font(BODY,20),fill=WHITE)
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"garden-journal.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)

def outlook():
    W,H=1000,560
    img=backdrop(W,H,sun=(920,120),leaf=(80,520)); d=ImageDraw.Draw(img,"RGBA")
    rr(d,(60,80,560,500),26,WHITE+(242,),LEAF+(90,),3)
    d.text((88,104),"7-day field outlook",font=font(DISPLAY,28),fill=INK)
    d.text((88,144),"Real forecast days",font=font(BODY,17),fill=MOSS)
    days=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
    highs=[22,24,19,17,20,23,25]; lows=[12,14,11,9,10,13,15]
    for i,day in enumerate(days):
        x=88+i*64
        rr(d,(x,210,x+52,400),12,LEAF_PALE+(255,),LEAF_SOFT+(255,),2)
        d.text((x+10,224),day,font=font(BODY,14),fill=MOSS)
        # simple temperature bars from real-looking illustrative sample (not data)
        hh=int((highs[i]-10)/15*120); ll=int((lows[i]-5)/15*90)
        rr(d,(x+18,390-hh,x+34,390),10,LEAF+(230,))
        rr(d,(x+18,390-ll,x+34,390),10,SUN+(200,))
        d.text((x+6,412),f"{highs[i]}°",font=font(BODY,14),fill=INK)
    d.line((80,470,540,470),fill=LEAF_DEEP+(160,),width=3)
    d.text((600,110),"Field",font=font(DISPLAY,54),fill=INK)
    d.text((600,174),"outlook",font=font(DISPLAY,54),fill=LEAF_DEEP)
    for i,line in enumerate(["Seven days of real forecast.","Celsius and Fahrenheit together.","GDD and frost flags you set.","Formulas shown, nothing hidden."]):
        d.text((604,264+i*38),line,font=font(BODY,22),fill=INK)
    rr(d,(600,430,950,480),24,SUN_PALE+(255,),SUN+(140,),2)
    d.text((622,440),"Measured, not invented",font=font(BODY,20),fill=(163,91,18))
    d.rounded_rectangle((6,6,W-6,H-6),radius=26,outline=LEAF+(255,),width=8)
    out=OUT/"field-outlook.png"; img.convert("RGB").save(out,"PNG",optimize=True); print(out,out.stat().st_size)

if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True); planting(); soil(); harvest(); seeds(); seasons(); journal(); outlook()
