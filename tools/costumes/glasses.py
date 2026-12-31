import re
from draw import *
from playwright.sync_api import sync_playwright
import base64
M='#FFFDF6'
HC={'회색':('#B9BDC4','#989DA6'),'검정':('#3A3D48','#292B34'),'남색':('#364B78','#283A60')}
DC=('#5B86BE','#44699B')
def ofit(c):
    g,gs=HC[c];dark=c!='회색';z='#E3E7EE'
    # 청바지 (draw.py와 같은 바지)
    x=shape(PANT,D,DS,'<path d="M212,690V800" stroke="#33527E" stroke-width="6"/><g stroke="#F3C77A" stroke-width="3" stroke-dasharray="7 6" fill="none"><path d="M92,700Q88,770 106,812M332,700Q336,770 318,812M200,690V790"/></g><ellipse cx="146" cy="766" rx="20" ry="22" fill="#fff" opacity=".2"/><ellipse cx="280" cy="766" rx="20" ry="22" fill="#fff" opacity=".2"/>')
    x+=mir(f'<path d="M78,792 Q138,808 199,796 L194,822 Q138,836 86,820Z" fill="#A9C4E6" {S}/>')
    # 끝까지 잠근 몸판
    x+=shape(torso(716,3),g,gs,chinsh())
    x+=f'<path d="M80,694 Q212,730 344,694 L348,712 Q212,748 76,712Z" fill="{gs}" {T}/>'
    x+=mir(f'<path d="M108,692 L128,644 Q160,652 192,652 L192,708" fill="none" {T}/>')
    x+=mir(shape(SL,g,gs,'',out=SLO)+f'<path d="M6,631 Q38,657 84,664 L72,686 Q28,678 -5,648Z" fill="{gs}" {T}/>')
    # 지퍼: 은색 이와 손잡이
    x+=f'<path d="M212,590V738" stroke="{INK}" stroke-width="15"/><path d="M212,590V734" stroke="{z}" stroke-width="7"/><path d="M212,596V734" stroke="{INK}" stroke-width="7" stroke-dasharray="2.5 5.500"/>'
    # 후드: 목 앞에서 만난다
    x+=mir(f'<path d="M96,520 C66,552 92,600 150,618 Q186,630 212,626 L212,560Z" fill="{g}" {S}/><path d="M104,558 Q128,596 186,606" fill="none" {T}/>')
    x+=f'<path d="M212,560V624" stroke="{INK}" stroke-width="9"/><rect x="203" y="614" width="18" height="26" rx="6" fill="{z}" {T}/>'
    x+=''.join(f'<path d="M{a},610 Q{a+b},640 {a},672" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M{a},610 Q{a+b},640 {a},672" fill="none" stroke="{M}" stroke-width="6.500" stroke-linecap="round"/><path d="M{a},668v9" stroke="{INK}" stroke-width="13" stroke-linecap="round"/>' for a,b in((174,-6),(250,6)))
    return outfit(x)
GC={'블랙':('#2B2D36','#111827',.08),'실버':('#E3E7EE','#fff',.1),'골드':('#E2B23C','#fff',.08),'투명':('','#CFE6F0',.12)}
def glasses(c='블랙'):
    col,tint,op=GC[c]
    if c=='투명':  # 비치는 아세테이트: 안팎 얇은 선 사이로 얼굴이 보인다
        def cl(x,r):
            f=lambda rx,ry,s:f'<ellipse cx="{x}" cy="403" rx="{rx}" ry="{ry}" transform="rotate({r} {x} 403)" {s}/>'
            return f(71,47,'fill="#CFE6F0" fill-opacity=".12"')+f(71,47,'fill="none" stroke="#D3EAF4" stroke-width="16" stroke-opacity=".72"')+f(79,55,f'fill="none" stroke="{INK}" stroke-width="4.5"')+f(62,38,f'fill="none" stroke="{INK}" stroke-width="4.5"')+f(71,47,'fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="46 400" stroke-dashoffset="-196"')
        ln='M44,396 L22,383M380,396 L402,383M196,394 Q212,381 228,394'
        return f'<path d="{ln}" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round"/><path d="{ln}" fill="none" stroke="#E4F2F8" stroke-width="9" stroke-linecap="round"/>'+cl(121,4)+cl(303,-4)
    # 요즘 오벌: 옆으로 길고 납작한 얇은 테, 코 쪽으로 살짝 내려 쓴다
    def eye(x,r):
        e=f'<ellipse cx="{x}" cy="403" rx="71" ry="47" transform="rotate({r} {x} 403)"'
        return e+f' fill="{tint}" fill-opacity="{op}"/>'+e+f' fill="none" stroke="{INK}" stroke-width="18"/>'+e+f' fill="none" stroke="{col}" stroke-width="8"/>'
    ln='M54,398 L24,384M370,398 L400,384M190,398 Q212,380 234,398'
    arm=f'<path d="{ln}" fill="none" stroke="{INK}" stroke-width="18" stroke-linecap="round"/><path d="{ln}" fill="none" stroke="{col}" stroke-width="8" stroke-linecap="round"/>'
    return arm+eye(121,4)+eye(303,-4)
def book():
    f='font-family="Lexend" font-weight="800" text-anchor="middle"'
    b=f'<g transform="translate(-22,694) rotate(-9)"><path d="M-58,-92 H62 Q72,-92 72,-82 V84 Q72,94 62,94 H-58Z" fill="{M}" {S}/><path d="M-50,82H66M-50,72H66" stroke="#B9B1A1" stroke-width="4"/><path d="M-66,-98 H52 Q62,-98 62,-88 V72 H-58 Q-74,72 -74,86 V-88 Q-74,-98 -66,-98Z" fill="#3E78C9" {S}/><path d="M-54,-96V72" stroke="{INK}" stroke-width="5"/><path d="M-74,86 Q-74,94 -62,94H-50" fill="none" {S}/><rect x="-42" y="-80" width="92" height="42" rx="7" fill="#F4E04D" {T}/><text x="4" y="-60" {f} font-size="17" fill="{INK}">ENGLISH</text><text x="4" y="-44" {f} font-size="13" fill="{INK}">OUT LOUD</text></g>'
    return b+f'<g transform="translate(-26,694) rotate(-9)">{carrot(4,14,1.15,8)}</g>'
hand=f'<g transform="translate(6,2)">{paw()}</g>'
bk=book()+hand
b64=base64.b64encode(open('../../assets/v2/full1.webp','rb').read()).decode();N=[0]
def fig(*l):
    N[0]+=1;k=f'z{N[0]}';g=''.join(l);g=re.sub(r'(id="|url\(#)([a-z]+\w*)',lambda m:m[1]+k+m[2],g)
    return f'<svg viewBox="-150 -20 736 900"><image href="data:image/webp;base64,{b64}" width="436" height="854"/>{g}</svg>'
F='/home/claude/npm/node_modules/@fontsource/lexend/files/lexend-latin-800-normal.woff2'
if __name__=='__main__':
    dots=lambda on:'<div class="d">'+''.join(f'<i class="{"on" if c==on else ""}" style="background:{HC[c][0]}"></i>' for c in HC)+'</div>'
    h=f'<section class="a">{dots("회색")}<div class="big">{fig(ofit("회색"),glasses(),bk)}</div></section><section class="b"><h2>공부하는 토키</h2><p>안경 + 후드집업·청바지 + 영어책</p><div class="r">'+''.join(f'<div class="s">{fig(x)}<b>{n}</b></div>' for n,x in(('오벌 안경',glasses()),('후드집업 + 청바지',ofit('회색')),('영어책',bk)))+'</div><h3>후드 색 3가지</h3><div class="r c">'+''.join(f'<div class="s">{fig(ofit(c),glasses(),bk)}<b>{c}</b></div>' for c in HC)+'</div><h3>안경테 4가지</h3><div class="r c f">'+''.join(f'<div class="s">{fig(ofit("회색"),glasses(c)).replace("-150 -20 736 900","-10 205 450 330")}<b>{c}</b></div>' for c in GC)+'</div></section>'
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}*{box-sizing:border-box;margin:0}body{width:1400px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:560px 1fr;gap:28px;align-items:center}.a{border:3px solid #111827;border-radius:36px;overflow:hidden;background:linear-gradient(#F4E04D 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px));padding-top:24px}.big svg{width:100%;height:640px;display:block}.d{display:flex;gap:18px;justify-content:center}.d i{width:42px;height:42px;border-radius:50%;border:3px solid #111827}.d .on{box-shadow:0 0 0 4px #FFFDF6,0 0 0 8px #111827}h2{font-size:40px;font-weight:900}p{font-size:21px;margin:4px 0 18px}h3{font-size:24px;margin:22px 0 10px}.r{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.r.c{grid-template-columns:repeat(3,1fr);gap:8px}.s{background:#fff;border:2px solid #111827;border-radius:20px;padding:10px 4px 12px;text-align:center;font-size:18px}.s svg{width:100%;height:236px;display:block}.c .s{font-size:16px}.c .s svg{height:200px}.r.f{grid-template-columns:repeat(4,1fr)}.f .s svg{height:120px}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1400,'height':300},device_scale_factor=1.4);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(500);g.screenshot(path='study-toki.png',full_page=True);b.close()
