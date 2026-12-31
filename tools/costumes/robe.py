import base64,re
from draw import *
from playwright.sync_api import sync_playwright
import os
M='#FFFDF6'
RC={'화이트':(M,'#DEDACE','#DDD8CB','#EFEBDF'),'네이비':('#3D5280','#2C3E65','#526896','#546B9B'),'블랙':('#41444F','#2E3039','#565A67','#5A5E6B'),'레드':('#CF4A4A','#A93638','#DE6A68','#E07370'),'주황':('#F58B47','#D06C2C','#F9A66F','#FAAF7D'),'핑크':('#F7B3BF','#E28F9E','#F9C9D1','#FBD3DA')}
def tuft(c,x0,y0,x1,y1,n,seed,w=3):
    """보들보들한 털: 짧고 둥근 결"""
    import random;q=random.Random(seed);o='';P=[]
    while len(P)<n:
        x,y=q.uniform(x0,x1),q.uniform(y0,y1)
        if all((x-a)**2+(y-b)**2>17**2 for a,b in P):P.append((x,y))
        else:n-=.02
    for x,y in P:
        s=q.choice((1,-1));o+=f'<path d="M{x-6*s:.0f},{y:.0f}q{4*s},7 {11*s},2"/>'
    return f'<g fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round">{o}</g>'
def bez(a,b,c,d,n):return [tuple((1-u)**3*a[k]+3*(1-u)**2*u*b[k]+3*(1-u)*u*u*c[k]+u**3*d[k] for k in(0,1)) for u in[i/(n-1) for i in range(n)]]
def fluff(P,r,f,sh):
    """몽실몽실한 띠: 겹친 동그라미의 바깥만 선으로"""
    g=lambda k,c:''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*(1+.08*(i%2))+k:.1f}" fill="{c}"/>' for i,(x,y) in enumerate(P))
    m=''.join(f'<path d="M{x-6:.0f},{y+3:.0f}q5,7 12,1"/>' for x,y in P[::2])
    return g(4.8,INK)+g(0,f)+f'<g fill="none" stroke="{sh}" stroke-width="3.2" stroke-linecap="round">{m}</g>'
def bath(c):  # 호텔 가운: 도톰한 숄 깃, 접은 소매, 넓은 끈. 테두리 장식 없음
    R,RS,wf,tr=RC[c];tf=lambda *a:tuft(wf,*a)
    x=shape(torso(796,12),R,RS,tf(70,560,360,800,150,4)+chinsh())
    x+=f'<path d="M236,724 Q242,770 235,804" fill="none" {T}/>'
    x+=mir(f'<path d="M96,752 Q122,760 148,762 L147,774" fill="none" {T}/>')
    x+=f'<path d="M150,535 L212,664 L274,535Z" fill="#FBF8EC" {T}/><path d="M150,545 Q212,610 274,545" fill="none" stroke="#D8D2C2" stroke-width="22"/>'
    x+=mir(shape(SL,R,RS,tf(-10,560,110,690,46,9),out=SLO)+shape("M10,616 Q44,644 94,650 L78,692 Q26,684 -10,650Z",tr,RS,tf(0,620,100,690,16,3),dy=-5))
    # 두툼한 숄 깃
    x+=shape("M306,530 C326,596 282,668 214,722 L172,690 C232,650 262,596 262,530Z",tr,RS,tf(180,560,330,710,26,6))
    x+=shape("M118,530 C98,596 142,668 210,722 L252,690 C192,650 162,596 162,530Z",tr,RS,tf(100,560,250,710,26,7),dx=-8)
    x+=shape("M80,688 Q212,720 344,688 L349,722 Q212,756 75,722Z",tr,RS,dy=-9,dx=0)
    x+=f'<path d="M194,730 L172,790 L202,798 L213,742 L230,792 L258,783 L230,726Z" fill="{tr}" {S}/><rect x="186" y="702" width="52" height="42" rx="14" fill="{tr}" {S}/>'
    return outfit(x)
def dots(c):  # 수건도 같은 결
    return tuft(c,0,10,430,300,190,5,2.8)
def band(c,tr):
    R,RS,wf,_=RC[c]
    return shape("M70,288 C64,262 80,246 102,240 Q212,198 322,240 C344,246 360,262 354,288 C350,306 332,308 318,300 Q212,260 106,300 C92,308 74,306 70,288Z",R,RS,dots(wf)+f'<path d="M66,284 Q212,206 358,284" fill="none" stroke="{tr}" stroke-width="9"/>')
def tA(c):  # 귀마다 돌돌 감싼 수건
    R,RS,wf,tr=RC[c];o=''
    L="M80,290 C26,220 -2,136 0,80 C2,20 28,-15 60,-14 C112,-10 174,96 182,244Z"
    P="M244,244 C248,150 272,62 338,57 C392,62 449,102 449,160 C449,198 424,205 398,199 C386,232 366,262 344,290Z"
    f=f'<path d="M14,146Q80,140 128,62M34,206Q110,196 162,132M62,258Q132,250 178,200M8,86Q56,84 92,20" fill="none" stroke="{tr}" stroke-width="9"/><path d="M14,154Q82,148 133,72M34,214Q112,204 166,142M62,266Q134,258 180,210M8,94Q58,92 98,30" fill="none" {T}/>'
    q=f'<path d="M262,128Q330,150 384,84M250,186Q316,196 376,168M250,238Q312,240 372,214" fill="none" stroke="{tr}" stroke-width="9"/><path d="M260,136Q332,160 392,92M250,194Q318,206 380,178M250,246Q314,250 368,224M388,176Q412,148 446,150" fill="none" {T}/>'
    return shape(L,R,RS,dots(wf)+f)+shape(P,R,RS,dots(wf)+q)+band(c,tr)
def tB(c):  # 찜질방 양머리: 귀를 돌돌 말았다
    R,RS,wf,tr=RC[c]
    cap=shape("M66,292 C62,232 120,186 212,184 C304,186 362,232 358,292 Q212,236 66,292Z",R,RS,dots(wf)+f'<path d="M66,262 Q212,192 358,262" fill="none" stroke="{tr}" stroke-width="11"/>')
    cap+=f'<path d="M212,186 Q206,214 212,250" fill="none" {T}/>'
    bun=shape("M46,196 C88,190 112,222 108,262 C104,304 70,322 34,314 C-4,306 -22,274 -14,238 C-6,208 18,198 46,196Z",R,RS,dots(wf))+f'<path d="M92,240 C84,216 54,208 28,220 C0,234 0,278 30,290 C58,300 84,280 80,256 C76,236 48,232 38,248 C32,260 42,270 52,266" fill="none" stroke="{tr}" stroke-width="13" stroke-linecap="round"/><path d="M98,246 C90,216 56,202 26,214 C-6,230 -4,282 28,296 C62,306 92,282 86,254 C80,230 46,226 34,246 C28,262 42,276 56,268" fill="none" {T}/>'
    return cap+mir(bun)
def tC(c):  # 귀를 안에 넣고 올려 감은 터번
    R,RS,wf,tr=RC[c]
    d="M64,290 C34,210 70,140 128,120 C132,60 178,24 232,30 C292,36 318,74 306,118 C368,142 392,214 360,290 Q212,234 64,290Z"
    f=f'<path d="M70,250 C120,230 190,180 214,96 M354,250 C300,232 246,196 214,150" fill="none" stroke="{tr}" stroke-width="10"/>'
    x=shape(d,R,RS,dots(wf)+f)
    x+=f'<path d="M128,120 C176,128 214,178 224,246M306,118 C262,122 228,150 212,196M128,120 C150,96 196,92 228,112M176,86 C182,54 236,44 258,72 C272,96 246,112 226,102" fill="none" {T}/><path d="M72,240 C116,232 158,234 190,248M352,240 C318,230 270,232 236,246" fill="none" {T}/>'
    return x+band(c,tr)
b64=base64.b64encode(open('../../assets/v2/full1.webp','rb').read()).decode();N=[0]
def fig(*l,cut=0,vb='-150 -30 736 910'):
    N[0]+=1;k=f'z{N[0]}';g=re.sub(r'(id="|url\(#)([a-z]+\w*)',lambda m:m[1]+k+m[2],''.join(l))
    cl=f'<clipPath id="{k}ear"><path d="M-10,860V292H60L104,262L170,240H254L320,262L364,292H450V860Z"/></clipPath>' if cut else ''
    im=f'<image href="data:image/webp;base64,{b64}" width="436" height="854"/>'
    return f'<svg viewBox="{vb}">{cl}<g{f""" clip-path="url(#{k}ear)" """ if cut else ""}>{im}</g>{g}</svg>'
dk=duck+paw()
if __name__=='__main__':
    O=[('A','귀마다 돌돌','귀 모양이 그대로 보여',tA,0,'#BFE0D3'),('B','찜질방 양머리','귀를 양쪽으로 말았어',tB,1,'#F7A9B3'),('C','큰 터번','귀를 안에 쏙 넣었어',tC,1,'#F4E04D')]
    h=''
    for k,n,d,f,cut,bg in O:
        c='화이트'
        h+=f'<section><div class="big" style="--c:{bg}">{fig(bath(c),f(c),dk,cut=cut)}</div><h2><i>{k}</i>{n}</h2><p>{d}</p><div class="r">'+''.join(f'<div class="s">{fig(bath(x),f(x),dk,cut=cut)}<b>{x}</b></div>' for x in RC)+'</div></section>'
    css='*{box-sizing:border-box;margin:0}body{width:1400px;padding:28px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.big{border:3px solid #111827;border-radius:32px;overflow:hidden;background:linear-gradient(var(--c) 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.big svg{width:100%;height:520px;display:block}h2{font-size:29px;font-weight:900;margin-top:16px;display:flex;gap:11px;align-items:center}h2 i{font-style:normal;background:#111827;color:#fff;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px}p{font-size:19px;margin:4px 0 14px}.r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.s{background:#fff;border:2px solid #111827;border-radius:18px;padding:8px 2px 10px;text-align:center;font-size:16px}.s svg{width:100%;height:160px;display:block}'
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1400,'height':300},device_scale_factor=1.4);g.set_content(f'<meta charset=utf-8><style>{css}</style>{h}');g.wait_for_timeout(500);g.screenshot(path='bathrobe-toki.png',full_page=True);b.close()
