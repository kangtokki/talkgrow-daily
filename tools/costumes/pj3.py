from draw import *
from playwright.sync_api import sync_playwright
M='#FFFDF6'
# 바탕, 그늘, 진한색
P={'파랑':('#CFE3F5','#AFCBE4','#7FA9D3'),'분홍':('#FAD3D9','#EDB0BA','#F08FA0'),'블랙':('#434754','#30333E','#2B2D36'),'화이트':(M,'#E3DED1','#D5D0C2'),'주황':('#FFCDA3','#F2AE7B','#FF7A2F')}
def base(b,s,pat,trim,front):
    x=shape(PANT,b,s,pat)+mir(f'<path d="M80,800 Q138,815 197,803 L194,821 Q138,833 88,819Z" fill="{trim}" {T}/>')
    x+=shape(torso(718,2),b,s,pat+chinsh())+front
    x+=mir(shape(SL,b,s,'' ,out=SLO)) if 0 else shape(SL,b,s,pat,out=SLO)+f'<g transform="translate(424,0) scale(-1,1)">{shape(SL,b,s,pat,out=SLO)}</g>'
    return x+mir(f'<path d="M4,634 Q36,660 82,668 L72,686 Q28,678 -5,648Z" fill="{trim}" {T}/>')
def mini(x,y,r):return f'<g transform="translate({x},{y}) rotate({r}) scale(.5)"><path d="M-3,-14 Q-20,-34 -12,-40 Q-4,-38 0,-22 Q2,-46 10,-44 Q16,-34 4,-14Z" fill="#6DAE55"/><path d="M-17,-12 Q0,-24 17,-12 Q16,18 0,42 Q-16,18 -17,-12Z" fill="#FF7A2F" stroke="#C9500F" stroke-width="5"/><path d="M-12,2h9M12,10h-8" stroke="#C9500F" stroke-width="5"/></g>'
def A(c):
    b,s,d=P[c];tr={'화이트':'#FF9A5C','주황':M,'블랙':'#FF9A5C'}.get(c,M)
    pts=[(x+(26 if j%2 else 0),y,[-20,25,8][(i+j)%3]) for j,y in enumerate(range(566,830,48)) for i,x in enumerate(range(6,430,52))]
    pat=''.join(mini(*p) for p in pts)
    if c=='주황':pat=pat.replace('#FF7A2F',M)
    o=base(b,s,pat,tr,f'<path d="M112,556 Q212,594 312,556" fill="none" stroke="{INK}" stroke-width="29"/><path d="M112,556 Q212,594 312,556" fill="none" stroke="{tr}" stroke-width="15"/>')
    d1="M88,268 C84,196 134,142 212,140 C290,142 340,196 336,268 Q212,222 88,268Z"
    h=f'<path d="M200,146 Q150,120 158,66 Q190,70 206,112 Q196,50 218,22 Q244,54 230,112 Q250,72 282,74 Q284,122 226,146Z" fill="#7DBB74" {S}/>'
    h+=shape(d1,'#FF8A45','#E96A22','<path d="M112,206q22,8 40,2M306,190q-22,8 -40,2M196,172q18,6 32,1" fill="none" stroke="#B8470C" stroke-width="7" stroke-linecap="round"/>')
    h+=f'<path d="M74,282 C70,262 82,250 100,244 Q212,200 324,244 C344,250 354,262 350,282 C346,296 330,298 318,292 Q212,252 106,292 C92,298 78,296 74,282Z" fill="{M}" {S}/>'
    return outfit(o),h
G={'파랑':('#BBD9EF','#97BEDD','#5C8FC4'),'분홍':('#FAC9D1','#EBA5B1','#E77C90'),'블랙':('#5A5F6E','#444855','#2F323C'),'화이트':(M,'#E3DED1','#C9C2B0'),'주황':('#FFC08F','#F0A068','#F07A2E'),'초록':('#C6E38C','#A6C869','#4E9A62')}
def B_(c):
    b,s,d=G[c]
    o=f'<path d="M212,560 C330,560 386,620 384,700 C382,762 330,800 212,800 C94,800 42,762 40,700 C38,620 94,560 212,560Z" fill="{d}" {S}/><path d="M56,700l26,-6M62,744l30,-16M368,700l-26,-6M362,744l-30,-16" {T}/>'
    x=base(b,s,'',b,chr(0)).replace(chr(0),f'<path d="M212,560 C278,566 304,620 306,700 C306,756 270,784 212,784 C154,784 118,756 118,700 C120,620 146,566 212,560Z" fill="#FFF0C2" {S}/><path d="M124,652 Q212,672 300,652M118,706 Q212,728 306,706M132,752 Q212,770 292,752M212,590V784" fill="none" stroke="{INK}" stroke-width="5"/>')
    # 바지와 윗도리 경계선 없이 한 벌로
    x=o+x+mir(f'<path d="M88,712 L117,718" stroke="{b}" stroke-width="15"/>')
    hi="M212,292 C330,288 380,336 386,420 C392,484 326,546 212,552 C98,546 32,484 38,420 C44,336 94,288 212,292Z"
    ho="M212,186 C338,184 424,290 430,400 C436,506 350,590 212,592 C74,590 -12,506 -6,400 C0,290 86,184 212,186Z"
    global n;h=f'<clipPath id="bh{c}"><path clip-rule="evenodd" d="{ho} {hi}"/></clipPath><g clip-path="url(#bh{c})"><path d="{ho}" fill="{s}"/><path d="{ho}" fill="{b}" transform="translate(-13,-12)"/></g><path d="{ho}" fill="none" {S}/><path d="{hi}" fill="none" {S}/>'
    h+=mir(f'<path d="M112,244 Q130,262 152,246" fill="none" {S}/><ellipse cx="98" cy="270" rx="13" ry="8" fill="#F7A9B3"/>')+f'<path d="M196,256 Q212,270 228,256" fill="none" {T}/><path d="M203,226v2M221,226v2" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
    return outfit(x),h
SAT={'파랑':('#5E8FCB','#4170AB',M),'분홍':('#F4A3B0','#DC7F8F',M),'블랙':('#3A3D4A','#262831','#F7CBD0'),'화이트':(M,'#E3DED1','#FF7A2F'),'주황':('#FF9650','#E57429',M)}
def C_(c):
    b,s,t=SAT[c];gl='#fff' if c!='화이트' else '#E9E3D4'
    pat=f'<g stroke="{gl}" stroke-opacity="{.8 if c=="화이트" else .28}" stroke-width="12" stroke-linecap="round" fill="none"><path d="M120,630Q108,670 106,700M146,650Q138,680 138,700M104,740Q104,775 112,792M306,738Q310,770 304,792M290,650Q300,676 302,700M56,606Q38,624 28,642"/></g>'
    pipe=lambda d:f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="{d}" fill="none" stroke="{t}" stroke-width="5.5" stroke-linecap="round"/>'
    fr=pipe("M212,664V730")+btn(230,684,t)+btn(230,712,t)+f'<path d="M262,664h46v32q-23,12 -46,0Z" fill="{b}" {T}/>'+f'<path d="M262,668h46" stroke="{t}" stroke-width="6"/><path d="M290,680a10,10 0 1 0 4,14a9,9 0 0 1 -4,-14Z" fill="#FFD23F"/>'
    x=base(b,s,pat,t,fr)
    x+=f'<path d="M150,535 L212,664 L274,535Z" fill="#FBF8EC" {T}/><path d="M156,552 Q212,604 268,552" fill="none" stroke="#D8D2C2" stroke-width="20"/>'
    lap="M116,535 C112,566 120,590 134,606 L158,600 L156,622 L212,668 C200,620 172,580 158,535Z"
    x+=mir(f'<path d="{lap}" fill="{b}" {S}/><path d="M132,594L150,590 M168,622L198,646" stroke="{t}" stroke-width="5" stroke-linecap="round"/>')
    st=f'<path d="M82,284 Q212,232 342,284" fill="none" stroke="{INK}" stroke-width="25"/><path d="M82,284 Q212,232 342,284" fill="none" stroke="{t}" stroke-width="9"/>'
    h=f'<g transform="translate(0,-2)">{st}'+shape("M212,240 C262,226 330,232 334,268 C336,300 292,308 262,300 C240,294 230,284 212,284 C194,284 184,294 162,300 C132,308 88,300 90,268 C94,232 162,226 212,240Z",b,s)
    lash=M if c in('블랙','파랑') else INK
    h+=mir(f'<path d="M116,264 Q140,284 168,264M120,274l-6,9M141,279v11M163,273l6,8" fill="none" stroke="{lash}" stroke-width="6" stroke-linecap="round"/>')+'</g>'
    return outfit(x),h
D=[('A','당근 파자마','당근 꼭지 모자',A,'화이트','#BFE0D3',P),('B','거북이 동물잠옷','거북이 후드',B_,'초록','#F7CBD0',G),('C','새틴 파자마','졸린 안대',C_,'블랙','#F6E7B8',SAT)]
def full(f,c,prop=True):
    o,h=f(c);return svg(['outfit','hat','prop'],[('outfit','',o),('hat','',h)]+([('prop','',turtle)] if prop else []),vb=(-150,-20,730,900))
import re
def uniq(s,k):  # 한 장에 여러 벌: id 겹침 막기
    return re.sub(r'(id="|url\(#)([a-z]+\w*)',lambda m:m[1]+k+m[2],s)
cells=''
for k,nm,hn,f,c,bg,pal in D:
    order=[c]+[x for x in ('파랑','분홍','블랙','화이트','주황') if x!=c]
    cells+=f'<section style="background:{bg}"><h2><i>{k}</i>{nm}</h2><small>{hn} · 거북이 인형</small><div class="big">{uniq(full(f,c),k+"x")}</div><div class="row">'+''.join(f'<div class="b">{uniq(full(f,x,0),k+str(i))}<b>{x}</b></div>' for i,x in enumerate(order[1:]))+'</div></section>'
css='''*{box-sizing:border-box;margin:0}body{width:1500px;padding:34px;background:#FFFDF6;font-family:Pretendard,"Noto Sans CJK KR",sans-serif;color:#111827;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}section{border-radius:28px;padding:22px}h2{font-size:32px;font-weight:900;display:flex;align-items:center;gap:12px}h2 i{font-style:normal;width:46px;height:46px;border-radius:50%;background:#111827;color:#FFFDF6;display:grid;place-items:center;font-size:25px}small{display:block;font-size:19px;margin:6px 0 4px}.big svg{width:100%;height:560px;display:block}.row{display:flex;gap:7px}.b{flex:1;background:#FFFDF6;border-radius:14px;padding:6px 0 8px;text-align:center;font-size:15px;overflow:hidden}.b svg{display:block;width:150%;margin-left:-25%;height:122px}'''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1500,'height':400},device_scale_factor=1.3);g.set_content(f'<meta charset=utf-8><style>{css}</style>{cells}');g.wait_for_timeout(300);g.screenshot(path='pajama-3-designs.png',full_page=True);b.close()
