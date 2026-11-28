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
<text x="595" y="568" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill="#f6efe4" letter-spacing="3">KETTLE &amp; KILN</text>
<path d="M560 300 q-20 -40 0 -80 q20 -40 0 -80" stroke="#fff" stroke-opacity=".6" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M620 300 q-20 -40 0 -80 q20 -40 0 -80" stroke="#fff" stroke-opacity=".45" stroke-width="8" fill="none" stroke-linecap="round"/></g>'''
    return wrap(bg,b)

def bear(bg):
    b='''<g>
<rect x="470" y="470" width="260" height="300" rx="110" fill="#8a5a3b"/>
<path d="M500 520 L700 520 L690 760 Q600 790 510 760 Z" fill="#2f4a3f"/>
<path d="M560 520 L640 520 L630 560 L570 560 Z" fill="#f2e6d6"/>
<text x="600" y="660" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#f2e6d6" letter-spacing="3">K&amp;K</text>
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
<rect x="160" y="360" width="180" height="200" rx="10" fill="#f3e9da"/><text x="250" y="450" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="700" fill="#2b1d14">KILN</text><text x="250" y="490" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#5b4636" letter-spacing="3">HOUSE BLEND</text></g>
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

art={
 'beans-ethiopia': bag('#e8d5b9','#f4efe6','#ffffff','#c2703d','ETHIOPIA','KOCHERE · WASHED'),
 'beans-colombia': bag('#e6c9c3','#3b2a24','#f6e7e1','#c24d5b','COLOMBIA','PINK BOURBON'),
 'beans-kiln': bag('#d8c7a8','#2f4a3f','#f3e9da','#b5532f','KILN','HOUSE BLEND'),
 'beans-decaf': bag('#cfd8d2','#e9e4d8','#ffffff','#5c7d6b','DECAF','SUGARCANE'),
 'merch-bear': bear('#e9d7c0'),
 'merch-mug': mug('#cbb89a'),
 'drink-oat-latte': latte_top('#d9c9b0','#f6efe4','#efe4d2','#f7ecdc','#9b6a45'),
 'drink-sesame-latte': latte_top('#cfcac2','#2b2b2b','#3a3a3a','#e9e2d6','#7d7469'),
 'drink-cortado': cortado('#e3cfb4'),
 'drink-cold-brew': iced('#c9d6d8','#3a2015','#6d4a34'),
 'hero-counter': hero(),
}
for k,v in art.items(): open(f'{k}.svg','w').write(v)
json.dump(list(art),open('list.json','w'))
