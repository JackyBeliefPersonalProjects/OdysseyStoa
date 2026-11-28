# Shipped images are now photos; this illustration generator is kept only as a fallback.
import json
W,H=1200,900
def wrap(bg,body,w=W,h=H,floor=True):
    fl=f'<ellipse cx="{w/2}" cy="{h*0.86}" rx="{w*0.26}" ry="{h*0.035}" fill="#000" opacity=".12"/>' if floor else ''
    grain='''<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .05 0"/></filter>'''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{grain}
<radialGradient id="light" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="{w}" height="{h}" fill="{bg}"/><rect width="{w}" height="{h}" fill="url(#light)"/>{fl}{body}<rect width="{w}" height="{h}" filter="url(#g)"/></svg>'''

def bean(x,y,s=1,rot=0,c="#4a2c1d"):
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({s})"><ellipse rx="22" ry="15" fill="{c}"/><path d="M-18 2 C-6 -8 6 10 18 -2" stroke="#2a170e" stroke-width="3" fill="none" stroke-linecap="round"/></g>'

def bag(bg,bagc,label,accent,name,sub):
    cx=600
    b=f'''<g>
<path d="M430 250 L770 250 L800 760 Q800 780 780 780 L420 780 Q400 780 400 760 Z" fill="{bagc}"/>
<path d="M430 250 L770 250 L800 760 Q800 780 780 780 L700 780 L740 250 Z" fill="#000" opacity=".08"/>
<rect x="425" y="200" width="350" height="70" rx="8" fill="{bagc}"/>
<rect x="425" y="200" width="350" height="70" rx="8" fill="#000" opacity=".12"/>
<g stroke="#000" stroke-opacity=".18" stroke-width="3">{''.join(f'<line x1="{440+i*20}" y1="208" x2="{440+i*20}" y2="262"/>' for i in range(17))}</g>
<rect x="468" y="380" width="264" height="300" rx="14" fill="{label}"/>
<circle cx="600" cy="450" r="34" fill="{accent}"/>
{bean(600,450,1.1,-25,"#fff")}
<text x="600" y="545" text-anchor="middle" font-family="Georgia, 'DejaVu Serif', serif" font-size="40" font-weight="700" fill="#2b1d14">{name}</text>
<text x="600" y="590" text-anchor="middle" font-family="Georgia, 'DejaVu Serif', serif" font-size="24" fill="#5b4636" letter-spacing="2">{sub}</text>
<line x1="520" y1="625" x2="680" y2="625" stroke="{accent}" stroke-width="3"/>
<text x="600" y="660" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#5b4636" letter-spacing="4">12 OZ</text>
</g>'''
    beans=''.join(bean(x,y,1.3,r) for x,y,r in [(300,770,20),(350,800,-30),(860,790,40),(910,760,-10),(880,820,70),(260,815,-60)])
    return wrap(bg,b+beans)

def mug(bg):
    b='''<g><path d="M740 430 q120 0 120 110 q0 110 -120 110" fill="none" stroke="#e9e1d4" stroke-width="44"/>
<path d="M420 360 L760 360 L740 760 Q738 790 708 790 L472 790 Q442 790 440 760 Z" fill="#efe7da"/>
<path d="M690 360 L760 360 L740 760 Q738 790 708 790 L680 790 Z" fill="#000" opacity=".07"/>
<ellipse cx="590" cy="360" rx="170" ry="34" fill="#e3d8c6"/><ellipse cx="590" cy="364" rx="150" ry="24" fill="#3b2216"/>
<path d="M440 520 L750 520 L746 590 L444 590 Z" fill="#b5532f"/>
<text x="595" y="568" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill="#f6efe4" letter-spacing="3">JACKY &amp; CINDY</text>
<path d="M560 300 q-20 -40 0 -80 q20 -40 0 -80" stroke="#fff" stroke-opacity=".6" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M620 300 q-20 -40 0 -80 q20 -40 0 -80" stroke="#fff" stroke-opacity=".45" stroke-width="8" fill="none" stroke-linecap="round"/></g>'''
    return wrap(bg,b)

def bear(bg):
    b='''<g>
<rect x="470" y="470" width="260" height="300" rx="110" fill="#8a5a3b"/>
<path d="M500 520 L700 520 L690 760 Q600 790 510 760 Z" fill="#2f4a3f"/>
<path d="M560 520 L640 520 L630 560 L570 560 Z" fill="#f2e6d6"/>
<text x="600" y="660" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#f2e6d6" letter-spacing="3">J&amp;C</text>
<circle cx="600" cy="370" r="150" fill="#9c6a47"/>
<circle cx="480" cy="250" r="52" fill="#9c6a47"/><circle cx="480" cy="250" r="28" fill="#c48f69"/>
<circle cx="720" cy="250" r="52" fill="#9c6a47"/><circle cx="720" cy="250" r="28" fill="#c48f69"/>
<ellipse cx="600" cy="420" rx="70" ry="52" fill="#e8c9a7"/>
<ellipse cx="600" cy="398" rx="22" ry="15" fill="#2b1a12"/>
<path d="M600 412 v20 M578 440 q22 18 44 0" stroke="#2b1a12" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="545" cy="345" r="14" fill="#2b1a12"/><circle cx="655" cy="345" r="14" fill="#2b1a12"/>
<circle cx="550" cy="340" r="4" fill="#fff"/><circle cx="660" cy="340" r="4" fill="#fff"/>
<circle cx="510" cy="400" r="18" fill="#e07a5f" opacity=".45"/><circle cx="690" cy="400" r="18" fill="#e07a5f" opacity=".45"/>
<rect x="700" y="560" width="70" height="80" rx="10" fill="#f6efe4"/><path d="M770 580 q30 0 30 25 q0 25 -30 25" stroke="#f6efe4" stroke-width="12" fill="none"/>
<ellipse cx="735" cy="560" rx="35" ry="8" fill="#5a3522"/>
<rect x="430" y="780" width="340" height="40" rx="12" fill="#2b1d14"/>
</g>
<g transform="translate(860 230) rotate(12)"><rect x="-90" y="-34" width="180" height="68" rx="10" fill="#b5532f"/><text y="12" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#fff" letter-spacing="2">No. 001</text></g>'''
    return wrap(bg,b,floor=True)

def latte_top(bg,cup,saucer,foam,coffee):
    b=f'''<ellipse cx="600" cy="470" rx="330" ry="330" fill="#000" opacity=".1"/>
<circle cx="600" cy="450" r="320" fill="{saucer}"/><circle cx="600" cy="450" r="250" fill="#000" opacity=".05"/>
<rect x="800" y="420" width="190" height="60" rx="30" fill="{cup}"/>
<circle cx="600" cy="450" r="215" fill="{cup}"/><circle cx="600" cy="450" r="185" fill="{coffee}"/>
<path d="M600 560 C 480 470 480 360 560 360 C 585 360 600 380 600 400 C 600 380 615 360 640 360 C 720 360 720 470 600 560 Z" fill="{foam}"/>
<path d="M600 545 C 520 480 515 400 560 385" stroke="{coffee}" stroke-width="6" fill="none" opacity=".5"/>
<ellipse cx="600" cy="600" rx="60" ry="14" fill="{foam}" opacity=".9"/>
<g transform="translate(250 760)"><rect x="-12" y="-80" width="24" height="160" rx="12" fill="#c9b48f" transform="rotate(35)"/></g>'''
    return wrap(bg,b,floor=False)

def iced(bg,liquid,top,label=None):
    ice=''.join(f'<rect x="{x}" y="{y}" width="70" height="70" rx="12" fill="#fff" opacity=".35" transform="rotate({r} {x+35} {y+35})"/>' for x,y,r in [(500,330,15),(600,310,-10),(540,430,30),(630,460,5)])
    b=f'''<path d="M450 230 L750 230 L715 790 Q712 810 690 810 L510 810 Q488 810 485 790 Z" fill="#ffffff" opacity=".35"/>
<path d="M462 300 L738 300 L716 785 L484 785 Z" fill="{liquid}"/>
<path d="M462 300 L738 300 L735 350 L465 350 Z" fill="{top}"/>
{ice}
<path d="M470 240 L500 780" stroke="#fff" stroke-opacity=".5" stroke-width="10" stroke-linecap="round"/>
<rect x="640" y="120" width="26" height="420" rx="13" fill="#2f4a3f" transform="rotate(12 653 330)"/>'''
    return wrap(bg,b)

def cortado(bg):
    b='''<path d="M480 380 L720 380 L700 770 Q698 790 678 790 L522 790 Q502 790 500 770 Z" fill="#fff" opacity=".4"/>
<path d="M490 470 L710 470 L700 770 L500 770 Z" fill="#6b3e26"/>
<path d="M490 470 L710 470 L706 560 L494 560 Z" fill="#c8a27c"/>
<path d="M490 440 L710 440 L710 475 L490 475 Z" fill="#f3e6d3"/>
<ellipse cx="600" cy="440" rx="110" ry="14" fill="#fbf4e9"/>
<path d="M484 390 L506 770" stroke="#fff" stroke-opacity=".6" stroke-width="8" stroke-linecap="round"/>'''
    return wrap(bg,b)

def hero():
    w,h=1600,1000
    b=f'''<rect y="640" width="{w}" height="360" fill="#6b4430"/><rect y="640" width="{w}" height="18" fill="#000" opacity=".15"/>
<g opacity=".25" stroke="#3d2519" stroke-width="3">{''.join(f'<path d="M0 {700+i*55} Q 400 {690+i*55} 800 {705+i*55} T 1600 {700+i*55}" fill="none"/>' for i in range(6))}</g>
<g transform="translate(250 0)">
<path d="M120 250 L380 250 L405 640 L95 640 Z" fill="#2f4a3f"/><rect x="115" y="205" width="270" height="60" rx="8" fill="#2f4a3f"/><rect x="115" y="205" width="270" height="60" rx="8" fill="#000" opacity=".15"/>
<rect x="160" y="360" width="180" height="200" rx="10" fill="#f3e9da"/><text x="250" y="450" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#2b1d14">DUO</text><text x="250" y="490" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#5b4636" letter-spacing="3">HOUSE BLEND</text></g>
<g transform="translate(820 260)">
<ellipse cx="200" cy="385" rx="250" ry="40" fill="#000" opacity=".2"/>
<ellipse cx="200" cy="370" rx="230" ry="44" fill="#efe7da"/>
<path d="M60 120 L340 120 L320 350 Q315 380 285 380 L115 380 Q85 380 80 350 Z" fill="#f6efe4"/>
<path d="M330 170 q90 0 90 80 q0 80 -95 80" fill="none" stroke="#f6efe4" stroke-width="34"/>
<ellipse cx="200" cy="120" rx="140" ry="30" fill="#e3d8c6"/><ellipse cx="200" cy="123" rx="124" ry="22" fill="#7a4a2e"/>
<path d="M200 140 C 160 120 160 95 185 95 C 193 95 200 102 200 108 C 200 102 207 95 215 95 C 240 95 240 120 200 140 Z" fill="#f3e3cc"/>
<path d="M170 60 q-15 -30 0 -60 q15 -30 0 -60" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M230 60 q-15 -30 0 -60 q15 -30 0 -60" stroke="#fff" stroke-opacity=".4" stroke-width="7" fill="none" stroke-linecap="round"/></g>
{''.join(bean(x,y,1.5,r,"#3e2316") for x,y,r in [(700,720,20),(760,760,-30),(640,780,60),(1380,700,40),(1450,750,-10),(1300,790,70),(180,780,-40),(120,720,10)])}
<g opacity=".9"><path d="M1300 0 L1600 0 L1600 380 Q1450 300 1300 0 Z" fill="#fff" opacity=".18"/></g>'''
    return wrap("#d9c3a5",b,w,h,floor=False)

def bear_variant(bg, jacket, trim, tag, tagc, hat=None):
    hatsvg=''
    if hat=='rain':
        hatsvg='<path d="M440 250 Q600 150 760 250 L800 270 L400 270 Z" fill="#f2c230"/><path d="M400 270 L800 270 L780 290 L420 290 Z" fill="#d9a91d"/>'
    b=f"""<g>
<rect x="470" y="470" width="260" height="300" rx="110" fill="#8a5a3b"/>
<path d="M480 510 L720 510 L705 770 Q600 800 495 770 Z" fill="{jacket}"/>
<path d="M600 510 L600 770" stroke="{trim}" stroke-width="6"/>
<circle cx="580" cy="580" r="7" fill="{trim}"/><circle cx="580" cy="640" r="7" fill="{trim}"/><circle cx="580" cy="700" r="7" fill="{trim}"/>
<circle cx="600" cy="370" r="150" fill="#9c6a47"/>
<circle cx="480" cy="250" r="52" fill="#9c6a47"/><circle cx="480" cy="250" r="28" fill="#c48f69"/>
<circle cx="720" cy="250" r="52" fill="#9c6a47"/><circle cx="720" cy="250" r="28" fill="#c48f69"/>
{hatsvg}
<ellipse cx="600" cy="420" rx="70" ry="52" fill="#e8c9a7"/>
<ellipse cx="600" cy="398" rx="22" ry="15" fill="#2b1a12"/>
<path d="M600 412 v20 M578 440 q22 18 44 0" stroke="#2b1a12" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="545" cy="345" r="14" fill="#2b1a12"/><circle cx="655" cy="345" r="14" fill="#2b1a12"/>
<circle cx="550" cy="340" r="4" fill="#fff"/><circle cx="660" cy="340" r="4" fill="#fff"/>
<circle cx="510" cy="400" r="18" fill="#e07a5f" opacity=".45"/><circle cx="690" cy="400" r="18" fill="#e07a5f" opacity=".45"/>
<rect x="430" y="780" width="340" height="40" rx="12" fill="#2b1d14"/>
</g>
<g transform="translate(860 230) rotate(12)"><rect x="-110" y="-34" width="220" height="68" rx="10" fill="{tagc}"/><text y="12" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="700" fill="#fff" letter-spacing="2">{tag}</text></g>"""
    return b

def neon_bear():
    b=bear_variant('#141c21','#ff4f8b','#3fe3d4','HK EDITION','#3fe3d4'.replace('#3fe3d4','#0d7f78'))
    glow='<rect x="0" y="0" width="1200" height="900" fill="url(#ng)"/>'
    defs='<radialGradient id="ng" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#ff4f8b" stop-opacity=".25"/><stop offset="1" stop-color="#ff4f8b" stop-opacity="0"/></radialGradient>'
    sign='<g transform="translate(150 200)"><rect width="110" height="260" rx="8" fill="#070b0d" stroke="#3fe3d4" stroke-width="5"/><text x="55" y="105" text-anchor="middle" font-family="\'Noto Serif TC\', serif" font-weight="900" font-size="78" fill="#9ff5ec">咖</text><text x="55" y="210" text-anchor="middle" font-family="\'Noto Serif TC\', serif" font-weight="900" font-size="78" fill="#9ff5ec">啡</text></g>'
    return wrap('#10171b', f'<defs>{defs}</defs>{glow}{sign}{b}')

def raincoat_bear():
    b=bear_variant('#dfe7e3','#f2c230','#a6782a','VAN EDITION','#2f6b5a',hat='rain')
    rain=''.join(f'<line x1="{x}" y1="{y}" x2="{x-10}" y2="{y+40}" stroke="#7d9a93" stroke-width="3" stroke-linecap="round" opacity=".5"/>' for x,y in [(150,120),(260,300),(1000,160),(1080,420),(190,560),(960,620),(320,80),(880,90)])
    return wrap('#dfe7e3', rain+b)

def diner_mug(bg):
    b="""<g><path d="M760 440 q110 0 110 100 q0 100 -110 100" fill="none" stroke="#f4f1ea" stroke-width="46"/>
<path d="M430 360 L770 360 L760 770 Q758 795 730 795 L470 795 Q442 795 440 770 Z" fill="#f4f1ea"/>
<path d="M700 360 L770 360 L760 770 Q758 795 730 795 L690 795 Z" fill="#000" opacity=".06"/>
<rect x="433" y="400" width="335" height="22" fill="#1f7a4d"/><rect x="436" y="430" width="330" height="8" fill="#c8312f"/>
<ellipse cx="600" cy="360" rx="170" ry="34" fill="#e8e3d8"/><ellipse cx="600" cy="364" rx="150" ry="24" fill="#8a5a3a"/>
<text x="600" y="610" text-anchor="middle" font-family="'Noto Serif TC', serif" font-weight="900" font-size="88" fill="#c8312f">鴛鴦</text>
<text x="600" y="670" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#1f7a4d" letter-spacing="6">J&amp;C · HONG KONG</text></g>"""
    return wrap(bg,b)

def yuenyeung(bg):
    b="""<path d="M450 330 L750 330 L728 760 Q724 790 694 790 L506 790 Q476 790 472 760 Z" fill="#ffffff" opacity=".35"/>
<path d="M460 420 L740 420 L728 760 L472 760 Z" fill="#8b5a3c"/>
<path d="M460 420 L740 420 L736 520 L464 520 Z" fill="#b98962"/>
<path d="M460 600 L734 600 L728 760 L472 760 Z" fill="#5a3522"/>
<path d="M452 340 L474 760" stroke="#fff" stroke-opacity=".5" stroke-width="8" stroke-linecap="round"/>
<g transform="translate(830 560)"><rect x="-60" y="-60" width="150" height="150" rx="14" fill="#c8312f"/><text x="15" y="40" text-anchor="middle" font-family="'Noto Serif TC', serif" font-weight="900" font-size="58" fill="#fff">鴛鴦</text></g>"""
    return wrap(bg,b)

def pineapple_bun(bg):
    cells=''.join(f'<path d="M{430+i*60} {420+(j%2)*10} l30 -26 l30 26 l-30 26 Z" fill="none" stroke="#b9772e" stroke-width="5" opacity=".7"/>' for i in range(6) for j in range(1))
    b=f"""<ellipse cx="600" cy="560" rx="260" ry="190" fill="#e2a54b"/>
<path d="M340 560 Q600 300 860 560 Q600 620 340 560 Z" fill="#f2c26b"/>
<g stroke="#c27d2e" stroke-width="5" fill="none" opacity=".8">
<path d="M420 470 L520 560 L420 640"/><path d="M520 400 L640 520 L520 640"/><path d="M660 400 L760 500 L660 610"/><path d="M380 540 L860 540"/><path d="M430 440 L800 640"/><path d="M780 450 L430 650"/></g>
<rect x="420" y="575" width="360" height="40" rx="6" fill="#fff3c9"/><rect x="420" y="575" width="360" height="12" rx="6" fill="#fff9e3"/>
<ellipse cx="600" cy="720" rx="230" ry="26" fill="#000" opacity=".12"/>"""
    return wrap(bg,b)

def london_fog(bg):
    b="""<g><path d="M740 430 q120 0 120 110 q0 110 -120 110" fill="none" stroke="#e7ece9" stroke-width="44"/>
<path d="M430 360 L760 360 L740 760 Q738 790 708 790 L482 790 Q452 790 450 760 Z" fill="#e7ece9"/>
<path d="M690 360 L760 360 L740 760 Q738 790 708 790 L680 790 Z" fill="#000" opacity=".06"/>
<ellipse cx="595" cy="360" rx="165" ry="34" fill="#d6dfdb"/><ellipse cx="595" cy="364" rx="146" ry="24" fill="#c9b8a4"/>
<path d="M520 300 q-30 -60 10 -110 q40 -50 0 -110" stroke="#ffffff" stroke-width="18" fill="none" stroke-linecap="round" opacity=".7"/>
<path d="M620 300 q-30 -60 10 -110 q40 -50 0 -110" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round" opacity=".55"/>
<path d="M470 560 L730 560" stroke="#2f6b5a" stroke-width="10"/></g>
<g transform="translate(260 640) rotate(-20)"><rect width="110" height="70" rx="6" fill="#f3efe6"/><path d="M55 70 v60" stroke="#c9b8a4" stroke-width="3"/><rect x="40" y="130" width="30" height="24" fill="#a65a32"/></g>"""
    return wrap(bg,b)

def nanaimo(bg):
    def bar(x,y):
        return f"""<g transform="translate({x} {y}) rotate(-8)"><rect width="300" height="70" fill="#3b2418"/><rect y="70" width="300" height="70" fill="#f4e2a8"/><rect y="140" width="300" height="80" fill="#6b4a32"/>
<g fill="#4e3324" opacity=".7">{''.join(f'<circle cx="{20+i*40}" cy="{160+(i%3)*18}" r="8"/>' for i in range(7))}</g></g>"""
    b=f"""<ellipse cx="600" cy="690" rx="360" ry="60" fill="#000" opacity=".12"/><ellipse cx="600" cy="660" rx="360" ry="70" fill="#f6f6f2"/>{bar(330,420)}{bar(590,430)}"""
    return wrap(bg,b,floor=False)

def camp_mug(bg):
    specks=''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="#fff" opacity=".7"/>' for x,y in [(480,420),(520,600),(560,700),(640,450),(700,640),(660,740),(500,520),(720,470),(590,560)])
    b=f"""<g><path d="M750 450 q110 0 110 95 q0 95 -110 95" fill="none" stroke="#24476b" stroke-width="30"/>
<path d="M440 380 L760 380 L760 760 Q760 790 730 790 L470 790 Q440 790 440 760 Z" fill="#2c5a87"/>
<rect x="436" y="372" width="328" height="20" rx="10" fill="#e9eef2"/>
{specks}
<path d="M470 700 L540 610 L580 650 L640 570 L730 700 Z" fill="#e9eef2"/>
<path d="M540 610 L555 630 L525 630 Z M640 570 L660 598 L620 598 Z" fill="#2c5a87"/></g>"""
    return wrap(bg,b)

def hero_hk():
    w,h=1600,1000
    towers=''
    import random
    random.seed(7)
    x=0
    while x<w:
        tw=random.randint(70,150); th=random.randint(260,620)
        towers+=f'<rect x="{x}" y="{h-360-th}" width="{tw}" height="{th}" fill="#0c171c"/>'
        for wy in range(h-360-th+20, h-380, 34):
            for wx in range(x+12, x+tw-14, 26):
                if random.random()<0.42:
                    c=random.choice(['#ffd58a','#ff4f8b','#3fe3d4','#ffe9c2'])
                    towers+=f'<rect x="{wx}" y="{wy}" width="10" height="16" fill="{c}" opacity="{random.uniform(.35,.9):.2f}"/>'
        x+=tw+random.randint(4,20)
    refl=''.join(f'<rect x="{random.randint(0,w)}" y="{random.randint(h-340,h-40)}" width="{random.randint(40,160)}" height="4" fill="{random.choice(["#ff4f8b","#3fe3d4","#ffd58a"])}" opacity="{random.uniform(.15,.5):.2f}"/>' for _ in range(90))
    sign=f"""<g transform="translate(1260 120)"><rect x="0" y="0" width="120" height="420" rx="8" fill="#070b0d" stroke="#ff4f8b" stroke-width="6"/>
<text x="60" y="110" text-anchor="middle" font-family="'Noto Serif TC', serif" font-weight="900" font-size="86" fill="#ff8fb4">咖</text>
<text x="60" y="220" text-anchor="middle" font-family="'Noto Serif TC', serif" font-weight="900" font-size="86" fill="#ff8fb4">啡</text>
<text x="60" y="330" text-anchor="middle" font-family="'Noto Serif TC', serif" font-weight="900" font-size="86" fill="#ff8fb4">室</text></g>"""
    cup=f"""<g transform="translate(260 560)"><path d="M0 0 L260 0 L240 260 Q236 290 206 290 L54 290 Q24 290 20 260 Z" fill="#f4f1ea"/>
<rect x="3" y="30" width="254" height="16" fill="#1f7a4d"/><rect x="5" y="52" width="250" height="6" fill="#c8312f"/>
<path d="M255 60 q80 0 80 70 q0 70 -85 70" fill="none" stroke="#f4f1ea" stroke-width="28"/>
<ellipse cx="130" cy="0" rx="130" ry="26" fill="#e8e3d8"/><ellipse cx="130" cy="4" rx="112" ry="18" fill="#8a5a3a"/>
<path d="M100 -30 q-20 -40 0 -80 q20 -40 0 -80" stroke="#fff" stroke-opacity=".5" stroke-width="8" fill="none" stroke-linecap="round"/></g>
<rect x="160" y="850" width="520" height="22" rx="8" fill="#000" opacity=".4"/>"""
    defs='<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1030"/><stop offset=".6" stop-color="#3a1d3f"/><stop offset="1" stop-color="#0d1317"/></linearGradient>'
    body=f'<defs>{defs}</defs><rect width="{w}" height="{h}" fill="url(#sky)"/><circle cx="1150" cy="160" r="60" fill="#ffd58a" opacity=".25"/>{towers}<rect y="{h-360}" width="{w}" height="360" fill="#0b1418"/>{refl}{sign}{cup}'
    return wrap('#0d1317',body,w,h,floor=False)

def hero_van():
    w,h=1600,1000
    import random
    random.seed(3)
    trees=''.join(f'<path d="M{x} {y} l-{s*0.35} {s} h{s*0.7} Z" fill="{c}"/>' for x,y,s,c in [(random.randint(0,w),random.randint(560,640),random.randint(120,220),random.choice(['#1d3a33','#24463d','#2f5a4d'])) for _ in range(40)])
    body=f"""<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfdcd8"/><stop offset="1" stop-color="#eef2f0"/></linearGradient></defs>
<rect width="{w}" height="{h}" fill="url(#sky)"/>
<path d="M0 560 L200 330 L320 420 L520 200 L720 430 L860 300 L1060 460 L1240 250 L1440 420 L1600 330 L1600 700 L0 700 Z" fill="#9fb4ae"/>
<path d="M520 200 L470 260 L500 255 L520 280 L545 250 L575 262 Z M1240 250 L1200 300 L1225 296 L1245 318 L1262 292 L1290 300 Z" fill="#f4f7f6"/>
<path d="M0 640 L180 470 L360 600 L560 420 L760 600 L960 470 L1180 620 L1380 480 L1600 600 L1600 760 L0 760 Z" fill="#6f8f86"/>
{trees}
<rect y="740" width="{w}" height="260" fill="#8b5a3c"/><rect y="740" width="{w}" height="14" fill="#000" opacity=".15"/>
<g opacity=".25" stroke="#5e3a26" stroke-width="3">{''.join(f'<path d="M0 {790+i*45} Q 400 {780+i*45} 800 {795+i*45} T 1600 {790+i*45}" fill="none"/>' for i in range(5))}</g>
<g transform="translate(900 470)"><path d="M0 0 L250 0 L230 270 Q226 300 196 300 L54 300 Q24 300 20 270 Z" fill="#e7ece9"/>
<path d="M245 60 q80 0 80 75 q0 75 -85 75" fill="none" stroke="#e7ece9" stroke-width="28"/>
<ellipse cx="125" cy="0" rx="125" ry="26" fill="#d6dfdb"/><ellipse cx="125" cy="4" rx="108" ry="18" fill="#c9b8a4"/>
<path d="M90 -30 q-30 -50 10 -95 q40 -45 0 -95" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".75"/></g>
<g transform="translate(330 520)"><path d="M0 0 L230 0 L250 300 L-20 300 Z" fill="#2c5a87"/><rect x="-5" y="-50" width="240" height="60" rx="8" fill="#24476b"/><rect x="40" y="110" width="150" height="150" rx="8" fill="#eef2f0"/><text x="115" y="185" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="26" fill="#1c2a28">PACIFIC</text><text x="115" y="215" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#2f6b5a" letter-spacing="3">RAIN BLEND</text></g>"""
    return wrap('#eef2f0',body,w,h,floor=False)

art={
 'beans-ethiopia': bag('#e8d5b9','#f4efe6','#ffffff','#c2703d','ETHIOPIA','KOCHERE · WASHED'),
 'beans-colombia': bag('#e6c9c3','#3b2a24','#f6e7e1','#c24d5b','COLOMBIA','PINK BOURBON'),
 'beans-duo': bag('#d8c7a8','#2f4a3f','#f3e9da','#b5532f','DUO','HOUSE BLEND'),
 'beans-decaf': bag('#cfd8d2','#e9e4d8','#ffffff','#5c7d6b','DECAF','SUGARCANE'),
 'merch-bear': bear('#e9d7c0'),
 'merch-mug': mug('#cbb89a'),
 'drink-oat-latte': latte_top('#d9c9b0','#f6efe4','#efe4d2','#f7ecdc','#9b6a45'),
 'drink-sesame-latte': latte_top('#cfcac2','#2b2b2b','#3a3a3a','#e9e2d6','#7d7469'),
 'drink-cortado': cortado('#e3cfb4'),
 'drink-cold-brew': iced('#c9d6d8','#3a2015','#6d4a34'),
 'hero-counter': hero(),
 'hero-hongkong': hero_hk(),
 'hero-vancouver': hero_van(),
 'beans-harbour': bag('#1a2228','#141c21','#fbe9f0','#ff4f8b','HARBOUR','NIGHT ROAST'),
 'beans-pacific': bag('#d5e0dc','#2c5a87','#eef2f0','#2f6b5a','PACIFIC','RAIN BLEND'),
 'merch-neon-bear': neon_bear(),
 'merch-raincoat-bear': raincoat_bear(),
 'merch-diner-mug': diner_mug('#e7d9c4'),
 'merch-camp-mug': camp_mug('#d9e3df'),
 'drink-yuenyeung': yuenyeung('#e9dcc6'),
 'food-pineapple-bun': pineapple_bun('#f1e2c8'),
 'drink-london-fog': london_fog('#dde6e2'),
 'food-nanaimo-bar': nanaimo('#d6e0dc'),
}
for k,v in art.items(): open(f'{k}.svg','w').write(v)
json.dump(list(art),open('list.json','w'))
