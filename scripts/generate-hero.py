#!/usr/bin/env python3
"""Generate the Green Thumb hero as SEPARATE transparent layers — offline, deterministic.

Layers (all 1600x900, full canvas so CSS can parallax each independently):
  hero-sky.png   — dawn sky, sun, hills, soil profile, sensor nodes (background)
  hero-cards.png — floating glass data cards (midground)
  hero-plant.png — a believable, shaded seedling with real roots (foreground)

A believable plant: tapered curved stem drawn as a filled polygon, leaves with
two-tone shading + a highlight vein + soft drop shadow, a crown at the soil
line, and roots that visibly branch from the same base. No flat stickers.

Brand source: app/globals.css. No AI model, no API, no drift.
"""

from pathlib import Path
import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parents[1] / "public" / "images"
W, H = 1600, 900
LEAF_PALE=(238,247,233); LEAF_SOFT=(227,241,220)
LEAF=(21,148,71); LEAF_DEEP=(14,122,61); LEAF_DARK=(11,90,44); LEAF_LIGHT=(86,190,112)
SUN=(217,131,36); SUN_PALE=(255,246,228); INK=(23,54,31); MOSS=(77,107,82)
FONTS=Path.home()/".fonts"/"pcmedicalist"
DISPLAY=FONTS/"SpaceGrotesk.ttf"; BODY=FONTS/"Inter.ttf"

def font(p,s): return ImageFont.truetype(str(p),s) if p.exists() else ImageFont.load_default()

def blank(): return Image.new("RGBA",(W,H),(0,0,0,0))

# ------------------------------- background -------------------------------
def sky_layer():
    img=Image.new("RGB",(W,H),(246,251,244)); px=img.load()
    for y in range(H):
        for x in range(W):
            ds=((x-1260)**2+(y-170)**2)**0.5; dl=((x-120)**2+(y-60)**2)**0.5
            gs=max(0,1-ds/820); gl=max(0,1-dl/900)
            c=[246+(255-246)*gs*0.95+(238-246)*gl*0.7,
               251+(246-251)*gs*0.95+(247-251)*gl*0.7,
               244+(228-244)*gs*0.95+(233-244)*gl*0.7]
            px[x,y]=tuple(max(0,min(255,int(v))) for v in c)
    img=img.convert("RGBA"); d=ImageDraw.Draw(img,"RGBA")

    for r,a in ((230,16),(180,26),(140,50)): d.ellipse((1260-r,180-r,1260+r,180+r),fill=SUN+(a,))
    d.ellipse((1196,116,1324,244),fill=(255,236,194,235))

    d.ellipse((760,520,1760,1040),fill=LEAF_SOFT+(200,))
    d.ellipse((1080,580,1900,1080),fill=(215,236,203,220))
    d.ellipse((-220,640,820,1120),fill=(226,242,216,210))

    # soil profile + strata (backdrop only; roots live in the plant layer)
    d.rectangle((880,690,1600,900),fill=(210,227,193,255))
    d.rectangle((880,690,1600,762),fill=(224,237,208,255))
    d.rectangle((880,762,1600,832),fill=(203,221,184,255))
    d.rectangle((880,832,1600,900),fill=(188,209,170,255))
    d.line((880,690,880,900),fill=LEAF_DEEP+(90,),width=3)

    for (cx,cy,lab,col) in [(980,742,"10 cm",LEAF),(1150,808,"20 cm",SUN),(1400,860,"30 cm",LEAF_DEEP)]:
        for rr_,aa in ((30,40),(20,70)): d.ellipse((cx-rr_,cy-rr_,cx+rr_,cy+rr_),outline=col+(aa,),width=3)
        d.ellipse((cx-11,cy-11,cx+11,cy+11),fill=col+(255,))
        d.text((cx+24,cy-12),lab,font=font(BODY,20),fill=INK)
    img.save(OUT/"hero-sky.png","PNG",optimize=True); print(OUT/"hero-sky.png")

# ------------------------------ glass cards -------------------------------
def cards_layer():
    img=blank(); d=ImageDraw.Draw(img,"RGBA")
    def card(x,y,w,h,title,value,tone):
        d.rounded_rectangle((x+6,y+8,x+w+6,y+h+8),radius=18,fill=(20,70,35,26))
        d.rounded_rectangle((x,y,x+w,y+h),radius=18,fill=(255,255,255,235),outline=(255,255,255,250),width=2)
        d.text((x+18,y+14),title,font=font(BODY,17),fill=MOSS)
        d.text((x+18,y+40),value,font=font(DISPLAY,32),fill=tone)
    card(1000,96,236,104,"Volumetric water","28.4%",LEAF_DEEP)
    card(1330,470,210,104,"Field outlook","7 days",SUN)
    card(900,470,190,100,"GDD base 10°","126",LEAF_DEEP)
    img.save(OUT/"hero-cards.png","PNG",optimize=True); print(OUT/"hero-cards.png")

# --------------------------- believable plant -----------------------------
def bezier(p0,p1,p2,n=30):
    return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],
             (1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in (i/n for i in range(n+1))]

def leaf_shape(d, base, tip, bend, width, dark, light):
    """Organic leaf: two bezier edges, two-tone halves, lit vein, soft shadow."""
    bx,by=base; tx,ty=tip
    mx,my=(bx+tx)/2+bend,(by+ty)/2
    vx,vy=tx-bx,ty-by; L=math.hypot(vx,vy); px_,py_=-vy/L,vx/L
    upper=bezier((bx,by),(mx+px_*width,my+py_*width),(tx,ty))
    lower=bezier((tx,ty),(mx-px_*width,my-py_*width),(bx,by))
    # shadow behind
    d.polygon([(x+5,y+7) for x,y in upper+lower],fill=(20,70,35,45))
    # two-tone body: upper lit half, lower shaded half
    d.polygon(upper+[(bx,by)],fill=light+(255,))
    d.polygon(lower+[(bx,by)],fill=dark+(255,))
    # midrib highlight
    d.line((bx,by,tx,ty),fill=(236,250,232,210),width=3)
    # secondary veins (skip on very small leaves — they turn scratchy)
    if L < 70: return
    for t in (0.28,0.5,0.72):
        cx,cy=upper[int(t*(len(upper)-1))]
        d.line((cx,cy,(cx+tx)/2+px_*8,(cy+ty)/2+py_*8),fill=(230,248,225,120),width=2)

def stem_polygon(base, tip, bend, w0, w1):
    bx,by=base; tx,ty=tip
    vx,vy=tx-bx,ty-by; L=math.hypot(vx,vy); px_,py_=-vy/L,vx/L
    mid=(bx+tx)/2+bend,(by+ty)/2
    left=bezier((bx+px_*w0,by+py_*w0),(mid[0]+px_*(w0+w1)/2,mid[1]+py_*(w0+w1)/2),(tx+px_*w1,ty+py_*w1))
    right=bezier((tx-px_*w1,ty-py_*w1),(mid[0]-px_*(w0+w1)/2,mid[1]-py_*(w0+w1)/2),(bx-px_*w0,by-py_*w0))
    return left+right

def plant_layer():
    img=blank(); d=ImageDraw.Draw(img,"RGBA")
    bx,by=1240,696          # crown at the soil line — roots start here
    tx,ty=1190,214          # stem tip, gentle left lean

    # ROOTS — visibly branch from the same crown into the soil
    random.seed(23)
    def root(x0,y0,x1,y1,width,alpha):
        mid=((x0+x1)/2+random.randint(-18,18),(y0+y1)/2)
        pts=bezier((x0,y0),mid,(x1,y1),24)
        d.line(pts,fill=LEAF_DEEP+(alpha,),width=width,joint="curve")
        return pts
    # central taproot, thicker at the crown
    root(bx,by,bx+6,by+205,11,210)
    for i,(dx,depth) in enumerate([(-150,175),(-95,140),(-40,190),(25,150),(85,185),(150,140)]):
        pts=root(bx,by,bx+dx,by+depth,random.choice((7,9)),195)
        for k in (6,11,17):
            if k<len(pts):
                px,py=pts[k]
                hx,hy=px+random.randint(-38,38),py+random.randint(24,52)
                d.line((px,py,hx,hy),fill=LEAF_DEEP+(110,),width=2)
                d.line((hx,hy,hx+random.randint(-16,16),hy+random.randint(12,26)),fill=LEAF_DEEP+(75,),width=1)

    # STEM — tapered filled curve, not a uniform line
    stem=stem_polygon((bx,by),(tx,ty),-26,17,6)
    d.polygon(stem,fill=LEAF_DEEP+(255,))
    # lit edge along one side
    d.line(bezier((bx-10,by),( (bx+tx)/2-30,(by+ty)/2 ),(tx-3,ty)),fill=LEAF_LIGHT+(180,),width=4)

    # LEAVES — alternate sides, natural sizes, lit/shaded, with veins
    leaf_shape(d,(1218,584),(1040,494),-36,64,LEAF_DEEP,LEAF)
    leaf_shape(d,(1214,470),(1382,392),44,70,LEAF_DARK,LEAF_DEEP)
    leaf_shape(d,(1202,360),(1052,286),-30,54,LEAF_DEEP,LEAF_LIGHT)
    leaf_shape(d,(1196,278),(1292,222),26,44,LEAF_DEEP,LEAF)
    # small new growth at the tip
    leaf_shape(d,(1191,232),(1152,184),-14,26,LEAF_DEEP,LEAF_LIGHT)

    # crown / base swelling where stem meets soil
    d.ellipse((bx-24,by-18,bx+24,by+14),fill=LEAF_DEEP+(255,))
    d.ellipse((bx-14,by-14,bx+10,by+4),fill=LEAF_LIGHT+(190,))

    img.save(OUT/"hero-plant.png","PNG",optimize=True); print(OUT/"hero-plant.png")

# --------------------------- composite preview ----------------------------
def composite():
    base=Image.open(OUT/"hero-sky.png").convert("RGBA")
    base.alpha_composite(Image.open(OUT/"hero-cards.png").convert("RGBA"))
    base.alpha_composite(Image.open(OUT/"hero-plant.png").convert("RGBA"))
    base.convert("RGB").save(OUT/"hero-garden.png","PNG",optimize=True)
    print("composite",OUT/"hero-garden.png")

if __name__=="__main__":
    OUT.mkdir(parents=True,exist_ok=True); sky_layer(); cards_layer(); plant_layer(); composite()
