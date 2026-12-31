from glasses import *
import re
FL='/home/claude/npm/node_modules/@fontsource/'
BAG="M212,520 C330,520 392,548 396,620 C402,700 398,752 372,776 Q212,800 52,776 C26,752 22,700 28,620 C32,548 94,520 212,520Z"
SLB="M126,532 C54,556 -12,612 -24,656 Q8,700 72,706 C98,680 104,640 112,590 Z";SLBO=SLB[:-2]
JN="M66,680 C50,740 42,796 44,834 Q120,856 203,842 L206,792 Q212,784 218,792 L221,842 Q304,856 380,834 C382,796 374,740 358,680Z"
def shoes(c1='#FFFDF6',c2='#DDE1E8',st='#111827'):
    return mir(f'<path d="M50,834 C34,846 34,872 62,874 H176 C204,874 208,852 200,836Z" fill="{c1}" {S}/><path d="M40,860H203" stroke="{INK}" stroke-width="5"/><path d="M42,862 Q46,872 62,872 H176 Q196,872 202,862Z" fill="{c2}"/><path d="M96,848l10,-8M116,850l10,-8M136,850l10,-8" {T}/>')
def jeans(b,s,w,stitch,extra=''):
    p=f'<g fill="{w}" opacity=".5"><ellipse cx="124" cy="762" rx="24" ry="40"/><ellipse cx="300" cy="762" rx="24" ry="40"/></g><path d="M212,690V800" stroke="{INK}" stroke-opacity=".5" stroke-width="5"/><g stroke="{stitch}" stroke-width="3" stroke-dasharray="7 6" fill="none"><path d="M82,700Q62,770 62,836M342,700Q362,770 362,836M202,700V780"/></g>'+extra
    f=mir(f'<path d="M50,796 Q92,814 150,804M200,806 Q170,820 120,818M47,820 Q90,836 128,832" fill="none" {T}/>')
    return shoes()+shape(JN,b,s,p)+f
def hoodie(g,gs,rib,front,zipc=None,slv='',str_='#FFFDF6',pocket=True):
    x=shape("M108,530 L108,590 C84,630 62,680 58,722 Q212,756 366,722 C362,680 340,630 316,590 L316,530Z",g,gs,front+chinsh())
    x+=f'<path d="M62,702 Q212,736 362,702 L364,728 Q212,762 60,728Z" fill="{rib}" {S}/>'+''.join(f'<path d="M{a},{714+12*(1-((a-212)/150)**2):.0f}v14" stroke="{INK}" stroke-opacity=".35" stroke-width="3.500"/>' for a in range(80,350,15))
    if pocket:x+=mir(f'<path d="M106,706 L132,650 Q166,658 {200 if zipc else 212},658 {"L200,716" if zipc else ""}" fill="none" {T}/>')
    x+=mir(shape(SLB,g,gs,slv,out=SLBO)+f'<path d="M-10,632 Q24,672 84,680 L70,707 Q8,700 -25,656Z" fill="{rib}" {S}/><path d="M44,590 Q58,604 80,606M24,614 Q46,632 74,632" fill="none" {T}/>')
    if zipc:x+=f'<path d="M212,600V744" stroke="{INK}" stroke-width="15"/><path d="M212,600V740" stroke="{zipc}" stroke-width="7"/><path d="M212,606V740" stroke="{INK}" stroke-width="7" stroke-dasharray="2.500 5.500"/>'
    x+=mir(f'<path d="M92,514 C54,552 84,606 146,626 Q184,638 212,632 L212,560Z" fill="{g}" {S}/><path d="M100,556 Q126,600 188,612" fill="none" {T}/>')
    if zipc:x+=f'<path d="M212,560V630" stroke="{INK}" stroke-width="9"/><rect x="203" y="620" width="18" height="26" rx="6" fill="{zipc}" {T}/>'
    else:x+=f'<path d="M190,600 Q212,632 236,628" fill="none" {T}/>'
    x+=''.join(f'<path d="M{a},616 Q{a+q},650 {a+q/2},{z}" fill="none" stroke="{INK}" stroke-width="14" stroke-linecap="round"/><path d="M{a},616 Q{a+q},650 {a+q/2},{z}" fill="none" stroke="{str_}" stroke-width="7" stroke-linecap="round"/>' for a,q,z in((172,-8,658),(252,8,666)))
    return x
tx=lambda t,x,y,s,f,e='':f'<text x="{x}" y="{y}" font-family="Lexend" font-weight="800" text-anchor="middle" font-size="{s}" fill="{f}" {e}>{t}</text>'
def spl(c,n,sd):  # 워싱
    import random;q=random.Random(sd);return f'<g fill="{c}" opacity=".35">'+''.join(f'<ellipse cx="{q.randint(40,390)}" cy="{q.randint(560,730)}" rx="{q.randint(10,26)}" ry="{q.randint(5,12)}" transform="rotate({q.randint(-30,30)} 212 640)"/>' for _ in range(n))+'</g>'
def look1():  # 워시드 차콜 박시 집업 + 연청 배기
    return outfit(jeans('#A9C3DD','#86A5C6','#E3EEF8','#F3C77A')+hoodie('#5B5E68','#454852','#4C4F59',spl('#8A8E99',16,2),'#E3E7EE')+f'<g transform="translate(270,676)"><rect x="-21" y="-10" width="44" height="20" rx="4" fill="#C4F075" {T}/>{tx("TALKY",1,5,11.5,INK)}</g>')
WC={'블랙':('#5B5E68','#454852','#4C4F59','#8A8E99'),'회색':('#C2C6CD','#A1A6AF','#ADB2BB','#E6E9EE'),'남색':('#4A5F8C','#364871','#3D5079','#7E92BD')}
def study(c):  # 앱에 넣는 A: 물 빠진 박시 집업 + 연청 배기
    g,gs,r,w=WC[c]
    return outfit(jeans('#A9C3DD','#86A5C6','#E3EEF8','#F3C77A')+hoodie(g,gs,r,spl(w,16,2),'#E3E7EE')+f'<g transform="translate(270,676)"><rect x="-21" y="-10" width="44" height="20" rx="4" fill="#C4F075" {T}/>{tx("TALKY",1,5,11.5,INK)}</g>')
def strapl():
    return f'<mask id="sm" maskUnits="userSpaceOnUse" x="-120" y="-60" width="720" height="960"><rect x="-120" y="-60" width="720" height="960" fill="#fff"/><path d="{HEADM}" fill="#000"/></mask><g mask="url(#sm)">{straps()}</g>'
def look2():  # 크림 후드 + 큰 아치 글자 + 블랙 데님
    a=''
    for k,ch in enumerate('TALKY'):  # 가슴의 아치 글자
        u=k-2;a+=f'<g transform="translate({212+u*32},{704+abs(u)**1.7*3:.0f}) rotate({u*6})">{tx(ch,0,0,39,"#CF4A4A",f'stroke="{INK}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"')}</g>'
    return outfit(jeans('#3E414C','#2C2E37','#6A6E7B','#FFFDF6')+hoodie('#F2EAD6','#D6CBB1','#E3D9C0','',None,pocket=False,str_='#CF4A4A')+a)
def look3():  # 올리브 바람막이 집업 + 회청 더블니
    k=mir('<path d="M78,740 L176,744 L178,806 L66,802Z" fill="#8FA0AE" stroke="#111827" stroke-width="5"/>')
    return outfit(jeans('#A8B6C2','#8797A5','#A8B6C2','#111827',k)+hoodie('#7C8A5C','#626E46','#4C5637',mir('<path d="M100,560 L212,628 L212,560Z" fill="#4C5637"/>')+f'<path d="M80,650 Q212,684 344,650" fill="none" {T}/>','#FF7A2F',str_='#FF7A2F'))
def bagb(c='#2B2D36',s='#1C1D24'):
    m=re.sub('x','x','')
    b=shape(BAG,c,s,f'<path d="M40,690 Q212,720 384,690" fill="none" stroke="#6A6E7B" stroke-width="5"/>')
    # 몸 밖으로 보이는 부분만
    return f'<mask id="bm" maskUnits="userSpaceOnUse" x="-120" y="-60" width="720" height="960"><rect x="-120" y="-60" width="720" height="960" fill="#fff"/><filter id="bk"><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><image href="data:image/webp;base64,{b64}" width="436" height="854" filter="url(#bk)"/></mask><g mask="url(#bm)">{b}</g>'+f'<path d="M392,700 q16,14 8,30" fill="none" stroke="{INK}" stroke-width="5"/>'+f'<g transform="translate(402,752)">{carrot(0,0,.62,8)}</g>'
def straps(c='#2B2D36'):
    st="M128,556 C108,590 102,626 104,672"
    return mir(f'<path d="{st}" fill="none" stroke="{INK}" stroke-width="31"/><path d="{st}" fill="none" stroke="{c}" stroke-width="21"/><path d="{st}" fill="none" stroke="#6A6E7B" stroke-width="3" stroke-dasharray="6 6"/><rect x="88" y="634" width="32" height="18" rx="5" fill="#C9CFDB" {T}/>')
def dress(lk,g='블랙',bag=1,bk_=1):
    return (bagb() if bag else '')+lk+(f'<mask id="sm" maskUnits="userSpaceOnUse" x="-120" y="-60" width="720" height="960"><rect x="-120" y="-60" width="720" height="960" fill="#fff"/><path d="{HEADM}" fill="#000"/></mask><g mask="url(#sm)">{straps()}</g>' if bag else '')+glasses(g)+(bk if bk_ else '')
if __name__=='__main__':
    L=[('A','워시드 집업','물 빠진 차콜 후드 + 연청 배기',look1,'실버','#F4E04D'),('B','아치 로고 후드','크림 후드 + 블랙 와이드',look2,'블랙','#BFE0D3'),('C','고프코어','올리브 집업 + 더블니 데님',look3,'투명','#F7A9B3')]
    h=''.join(f'<section><div class="big" style="--c:{c}">{fig(dress(f(),g))}</div><h2><i>{k}</i>{n}</h2><p>{d}</p><div class="r"><div class="s">{fig(f())}<b>옷만</b></div><div class="s">{fig(bagb(),straps())}<b>백팩</b></div></div></section>' for k,n,d,f,g,c in L)
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}*{box-sizing:border-box;margin:0}body{width:1440px;padding:28px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.big{border:3px solid #111827;border-radius:32px;overflow:hidden;background:linear-gradient(var(--c) 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.big svg{width:100%;height:560px;display:block}h2{font-size:30px;font-weight:900;margin-top:16px;display:flex;gap:11px;align-items:center}h2 i{font-style:normal;background:#111827;color:#fff;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px}p{font-size:20px;margin:4px 0 14px}.r{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.s{background:#fff;border:2px solid #111827;border-radius:18px;padding:8px 2px 10px;text-align:center;font-size:17px}.s svg{width:100%;height:230px;display:block}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.35);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(500);g.screenshot(path='seongsu-toki.png',full_page=True);b.close()
