import re
from draw import *
from playwright.sync_api import sync_playwright
import base64
M='#FFFDF6'
HC={'회색':('#B9BDC4','#989DA6'),'블랙':('#434754','#30333E'),'분홍':('#F9C6CF','#EBA5B1'),'파랑':('#A9CBEA','#83ACD3'),'화이트':(M,'#DDD8CA')}
DC=('#5B86BE','#44699B')
def ofit(c):
    g,gs=HC[c];s=outfit(hd).replace(G,g).replace(GS,gs)
    if c=='블랙':s=s.replace('stroke-opacity=".12"','stroke-opacity=".3"')
    return s
def glasses():
    lens='<path d="M94,372 Q104,352 124,346M90,392q0,-6 1,-9" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>'
    r=f'<circle cx="123" cy="396" r="63" fill="#fff" fill-opacity=".12"/><circle cx="123" cy="396" r="63" fill="none" stroke="{INK}" stroke-width="19"/><circle cx="123" cy="396" r="63" fill="none" stroke="#B5533C" stroke-width="8"/>'
    L=r+r.replace('cx="123"','cx="301"')
    arm=f'<path d="M62,384 L28,374M362,384 L396,374M185,386 Q212,366 239,386" fill="none" stroke="{INK}" stroke-width="19" stroke-linecap="round"/><path d="M62,384 L30,375M362,384 L394,375M185,386 Q212,366 239,386" fill="none" stroke="#B5533C" stroke-width="8" stroke-linecap="round"/>'
    return arm+L
def book():
    f='font-family="Lexend" font-weight="800" text-anchor="middle"'
    b=f'<g transform="translate(-22,694) rotate(-9)"><path d="M-58,-92 H62 Q72,-92 72,-82 V84 Q72,94 62,94 H-58Z" fill="{M}" {S}/><path d="M-50,82H66M-50,72H66" stroke="#B9B1A1" stroke-width="4"/><path d="M-66,-98 H52 Q62,-98 62,-88 V72 H-58 Q-74,72 -74,86 V-88 Q-74,-98 -66,-98Z" fill="#3E78C9" {S}/><path d="M-54,-96V72" stroke="{INK}" stroke-width="5"/><path d="M-74,86 Q-74,94 -62,94H-50" fill="none" {S}/><rect x="-42" y="-80" width="92" height="42" rx="7" fill="#F4E04D" {T}/><text x="4" y="-60" {f} font-size="17" fill="{INK}">ENGLISH</text><text x="4" y="-44" {f} font-size="13" fill="{INK}">OUT LOUD</text></g>'
    return b+f'<g transform="translate(-26,694) rotate(-9)">{carrot(4,14,1.15,8)}</g>'
hand=f'<g transform="translate(6,2)">{paw()}</g>'
bk=book()+hand
b64=base64.b64encode(open('/home/claude/talkgrow-daily/assets/v2/full1.webp','rb').read()).decode();N=[0]
def fig(*l):
    N[0]+=1;k=f'z{N[0]}';g=''.join(l);g=re.sub(r'(id="|url\(#)([a-z]+\w*)',lambda m:m[1]+k+m[2],g)
    return f'<svg viewBox="-150 -20 736 900"><image href="data:image/webp;base64,{b64}" width="436" height="854"/>{g}</svg>'
F='/home/claude/npm/node_modules/@fontsource/lexend/files/lexend-latin-800-normal.woff2'
if __name__=='__main__':
    dots=lambda on:'<div class="d">'+''.join(f'<i class="{"on" if c==on else ""}" style="background:{HC[c][0]}"></i>' for c in HC)+'</div>'
    h=f'<section class="a">{dots("회색")}<div class="big">{fig(ofit("회색"),glasses(),bk)}</div></section><section class="b"><h2>공부하는 토키</h2><p>안경 + 후드집업·청바지 + 영어책</p><div class="r">'+''.join(f'<div class="s">{fig(x)}<b>{n}</b></div>' for n,x in(('동그란 안경',glasses()),('후드집업 + 청바지',ofit('회색')),('영어책',bk)))+'</div><h3>후드 색 5가지</h3><div class="r c">'+''.join(f'<div class="s">{fig(ofit(c),glasses(),bk)}<b>{c}</b></div>' for c in HC)+'</div></section>'
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}*{box-sizing:border-box;margin:0}body{width:1400px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:560px 1fr;gap:28px;align-items:center}.a{border:3px solid #111827;border-radius:36px;overflow:hidden;background:linear-gradient(#F4E04D 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px));padding-top:24px}.big svg{width:100%;height:640px;display:block}.d{display:flex;gap:18px;justify-content:center}.d i{width:42px;height:42px;border-radius:50%;border:3px solid #111827}.d .on{box-shadow:0 0 0 4px #FFFDF6,0 0 0 8px #111827}h2{font-size:40px;font-weight:900}p{font-size:21px;margin:4px 0 18px}h3{font-size:24px;margin:22px 0 10px}.r{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.r.c{grid-template-columns:repeat(5,1fr);gap:8px}.s{background:#fff;border:2px solid #111827;border-radius:20px;padding:10px 4px 12px;text-align:center;font-size:18px}.s svg{width:100%;height:236px;display:block}.c .s{font-size:16px}.c .s svg{height:176px}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1400,'height':300},device_scale_factor=1.4);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(500);g.screenshot(path='study-toki.png',full_page=True);b.close()
