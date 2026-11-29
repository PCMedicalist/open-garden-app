#!/usr/bin/env python3
"""Generate the Green Thumb homepage HERO illustration — offline, deterministic.

Wide 1600x900 layered garden scene: dawn sky gradient, warm sun, distant hills,
soil profile with root systems, a large seedling, sensor/moisture nodes and
floating data cards. Composed with generous LEFT NEGATIVE SPACE so the site's
glass text panel sits over calm sky, not over the subject.

Brand source: app/globals.css. No AI model, no API, no drift.
"""

from pathlib import Path
import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parents[1] / "public" / "images" / "hero-garden.png"
W, H = 1600, 900
SOIL=(246,251,244); LEAF_PALE=(238,247,233); LEAF_SOFT=(227,241,220)
LEAF=(21,148,71); LEAF_DEEP=(14,122,61); LEAF_DARK=(11,90,44)
SUN=(217,131,36); SUN_PALE=(255,246,228); INK=(23,54,31); MOSS=(77,107,82)
FONTS=Path.home()/".fonts"/"pcmedicalist"
DISPLAY=FONTS/"SpaceGrotesk.ttf"; BODY=FONTS/"Inter.ttf"

def font(p,s): return ImageFont.truetype(str(p),s) if p.exists() else ImageFont.load_default()

def sky():
    img=Image.new("RGB",(W,H),SOIL); px=img.load()
    for y in range(H):
        for x in range(W):
            # dawn glow at upper-right, mint calm at upper-left
            ds=((x-1260)**2+(y-170)**2)**0.5
            dl=((x-120)**2+(y-60)**2)**0.5
            gs=max(0,1-ds/820); gl=max(0,1-dl/900)
            c=[SOIL[i]+(SUN_PALE[i]-SOIL[i])*gs*0.95+(LEAF_PALE[i]-SOIL[i])*gl*0.7 for i in range(3)]
            px[x,y]=tuple(int(v) for v in c)
    return img.convert("RGBA")

def leaf(d,cx,cy,ang,ln,col,wide=0.42):
    a=math.radians(ang); dx,dy=math.cos(a),math.sin(a); px_,py_=-dy,dx
    tip=(cx+dx*ln,cy+dy*ln); base=(cx-dx*ln*0.28,cy-dy*ln*0.28)
    c1=(cx+px_*ln*wide,cy+py_*ln*wide); c2=(cx-px_*ln*wide,cy-py_*ln*wide)
    def q(p0,p1,p2,n=22):
        return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],
                 (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in (i/n for i in range(n+1))]
    d.polygon(q(base,c1,tip)+q(tip,c2,base),fill=col+(255,))

def main():
    OUT.parent.mkdir(parents=True,exist_ok=True)
    img=sky(); d=ImageDraw.Draw(img,"RGBA")

    # Sun with soft halo (upper-right, away from left text zone)
    for r,a in ((230,16),(180,26),(140,50)):
        d.ellipse((1260-r,180-r,1260+r,180+r),fill=SUN+(a,))
    d.ellipse((1196,116,1324,244),fill=(255,236,194,235))

    # Distant rolling hills
    d.ellipse((760,520,1760,1040),fill=LEAF_SOFT+(200,))
    d.ellipse((1080,580,1900,1080),fill=(215,236,203,220))
    d.ellipse((-220,640,820,1120),fill=(226,242,216,210))

    # Soilbed at bottom-right with layered strata
    d.rounded_rectangle((880,690,1600,900),radius=0,fill=(210,227,193,255))
    d.rectangle((880,690,1600,900),fill=(210,227,193,255))
    d.rectangle((880,690,1600,762),fill=(224,237,208,255))
    d.rectangle((880,762,1600,832),fill=(203,221,184,255))
    d.rectangle((880,832,1600,900),fill=(188,209,170,255))
    d.line((880,690,880,900),fill=LEAF_DEEP+(90,),width=3)

    # Roots branching into soil
    random.seed(19)
    for i in range(26):
        sx=1000+i*22; sy=690
        x2=sx+random.randint(-38,38); y2=random.randint(780,880)
        d.line((sx,sy,x2,y2),fill=LEAF_DEEP+(110,),width=3)
        d.line((x2,y2,x2+random.randint(-26,26),min(895,y2+40)),fill=LEAF_DEEP+(85,),width=2)

    # Large seedling rising from the soil (right side)
    stem_x,base_y,top_y=1240,700,238
    d.line((stem_x,base_y,stem_x-26,top_y),fill=LEAF_DEEP+(255,),width=18)
    leaf(d,stem_x-46,top_y+130,202,190,LEAF,0.40)
    leaf(d,stem_x-18,top_y+228,18,206,LEAF_DEEP,0.42)
    leaf(d,stem_x-60,top_y+40,158,150,LEAF,0.38)
    leaf(d,stem_x+4,top_y+300,8,150,LEAF_DARK,0.36)

    # Sensor nodes with gentle rings (right, over soil)
    for (cx,cy,lab,col) in [(980,742,"10 cm",LEAF),(1150,808,"20 cm",SUN),(1400,860,"30 cm",LEAF_DEEP)]:
        for rr_,aa in ((30,40),(20,70)):
            d.ellipse((cx-rr_,cy-rr_,cx+rr_,cy+rr_),outline=col+(aa,),width=3)
        d.ellipse((cx-11,cy-11,cx+11,cy+11),fill=col+(255,))
        d.text((cx+24,cy-12),lab,font=font(BODY,20),fill=INK)

    # Floating glass data cards — RIGHT half only; left stays clear for text
    def glass_card(x,y,w,h,title,value,tone):
        d.rounded_rectangle((x+6,y+8,x+w+6,y+h+8),radius=18,fill=(20,70,35,26))
        d.rounded_rectangle((x,y,x+w,y+h),radius=18,fill=(255,255,255,225),outline=(255,255,255,245),width=2)
        d.text((x+18,y+14),title,font=font(BODY,17),fill=MOSS)
        d.text((x+18,y+40),value,font=font(DISPLAY,32),fill=tone)

    glass_card(1000,96,236,104,"Volumetric water","28.4%",LEAF_DEEP)
    glass_card(1330,470,210,104,"Field outlook","7 days",SUN)
    glass_card(900,470,190,100,"GDD base 10°","126",LEAF_DEEP)

    # Subtle foreground leaves framing bottom-left (calm, not busy)
    leaf(d,60,940,45,300,(180,214,164),0.32)
    leaf(d,230,980,110,260,(205,231,190),0.30)

    img=img.filter(ImageFilter.SHARPEN)
    img.convert("RGB").save(OUT,"PNG",optimize=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {W}x{H})")

if __name__=="__main__": main()
