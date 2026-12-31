import random,math,base64,glob
from playwright.sync_api import sync_playwright
I='#141414';R='/home/claude/talkgrow-daily/assets/v2/'
T1='data:image/webp;base64,'+base64.b64encode(open(R+'toki1.webp','rb').read()).decode()
#        일   밝은  중간  어두운  선      배경      이름
TI={'동':(7,'#FFD3A8','#DB8D52','#94501F','#6B3512','#F7CBD0','동마이크'),
'은':(30,'#FFFFFF','#C3CBD9','#78829A','#4E586E','#A9CBEA','은마이크'),
'금':(100,'#FFF3B0','#F5BF26','#BE7509','#8A5206','#F4E04D','금마이크'),
'다이아':(365,'#FFFFFF','#9FE3F5','#3E9CCB','#1F6E9B','#C4F075','다이아 마이크'),
'레전드':(1000,'#FFFFFF','#F7A9D8','#7C5BD0','#5A3FA6','#CDB9EC','레전드 마이크')}
RB=((0,'#FF8FA8'),(.24,'#FFB765'),(.44,'#FBE96A'),(.62,'#98E58E'),(.8,'#7FCDF5'),(1,'#B797F2'))
N=[0]
S=f'stroke="{I}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"'
def dab(c,n,b,sd,r,op):
    q=random.Random(sd);x0,y0,x1,y1=b
    return f'<g fill="{c}" opacity="{op}">'+''.join(f'<ellipse cx="{q.uniform(x0,x1):.0f}" cy="{q.uniform(y0,y1):.0f}" rx="{q.uniform(*r):.1f}" ry="{q.uniform(*r)*.6:.1f}"/>' for _ in range(n))+'</g>'
def carrot(x,y,k):return f'<g transform="translate({x},{y}) rotate(-24) scale({k})"><path d="M-3,-14 Q-20,-34 -12,-40 Q-4,-38 0,-22 Q2,-46 10,-44 Q16,-34 4,-14Z" fill="#6FAE4E" stroke="{I}" stroke-width="6" stroke-linejoin="round"/><path d="M-17,-12 Q0,-24 17,-12 Q16,18 0,42 Q-16,18 -17,-12Z" fill="#FF7A2F" stroke="{I}" stroke-width="6" stroke-linejoin="round"/></g>'
def spark(x,y,k,f='#fff'):return f'<path transform="translate({x},{y}) scale({k})" d="M0,-15 Q2.500,-2.500 15,0 Q2.500,2.500 0,15 Q-2.500,2.500 -15,0 Q-2.500,-2.500 0,-15Z" fill="{f}" stroke="{I}" stroke-width="{3.6/k:.1f}" stroke-linejoin="round"/>'
def mic(k,small=0):
    N[0]+=1;n=N[0];d,a,b,c,l,_,_=TI[k];L=k=='레전드'
    rb=''.join(f'<stop offset="{o}" stop-color="{h}"/>' for o,h in RB)
    x=f'<radialGradient id="h{n}" cx=".34" cy=".28" r=".82"><stop offset="0" stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient><linearGradient id="b{n}" x1="0" x2="1"><stop offset="0" stop-color="{a if not L else "#FF8FA8"}"/><stop offset=".45" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient>'
    if L:x+=f'<linearGradient id="r{n}" x1="0" y1="0" x2="1" y2="1">{rb}</linearGradient><linearGradient id="q{n}" x1="0" y1="0" x2=".3" y2="1">{rb}</linearGradient>'
    HF=f'url(#{"r" if L else "h"}{n})';BF=f'url(#{"q" if L else "b"}{n})'
    BD="M-23,22 C-23,50 -17,86 -13,104 Q0,113 13,104 C17,86 23,50 23,22Z"
    x+=f'<clipPath id="ch{n}"><circle cy="-34" r="50"/></clipPath><clipPath id="cb{n}"><path d="{BD}"/></clipPath>'
    o=''
    if not small:o+=f'<path d="M0,108 C2,130 -26,124 -34,136 C-42,150 -20,158 -14,146" fill="none" stroke="{I}" stroke-width="12" stroke-linecap="round"/><path d="M0,108 C2,130 -26,124 -34,136 C-42,150 -20,158 -14,146" fill="none" stroke="#5B5E68" stroke-width="4.500" stroke-linecap="round"/>'
    # 토키 귀
    ef='#FBF8EC'
    o+=f'<g {S}><path d="M-34,-70 C-54,-100 -56,-140 -38,-148 C-20,-154 -8,-116 -10,-80Z" fill="{ef}"/><path d="M12,-80 C10,-112 24,-140 44,-138 C66,-134 74,-112 66,-102 C60,-96 50,-104 44,-110 C44,-96 40,-84 34,-70Z" fill="{ef}"/></g><path d="M-30,-84 C-42,-104 -44,-130 -36,-134 C-28,-136 -20,-110 -20,-88Z" fill="#F4A6AE"/><path d="M21,-86 C22,-102 28,-114 37,-116 C36,-102 34,-92 30,-82Z" fill="#F4A6AE"/><path d="M44,-110 C42,-116 42,-120 46,-126" fill="none" stroke="{I}" stroke-width="4.500" stroke-linecap="round"/>'
    # 손잡이
    o+=f'<g clip-path="url(#cb{n})"><path d="{BD}" fill="{BF}"/><path d="M8,20 C10,60 8,90 4,112 H30 V20Z" fill="{c}" opacity=".45"/>'+dab(l,7,(-20,28,20,104),n,(3,8),.2)+f'<g stroke="{l}" stroke-width="2.600" stroke-linecap="round" opacity=".6"><path d="M11,40l8,-8M10,52l10,-10M9,64l10,-10M8,76l9,-9M7,88l8,-8"/></g><path d="M-14,30 C-13,58 -10,80 -8,96" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/></g><path d="{BD}" fill="none" {S}/>'
    o+=f'<circle cx="1" cy="62" r="14.500" fill="#FFFDF6" stroke="{I}" stroke-width="4.500"/>'+carrot(1,62,.3)
    # 머리: 둥근 망
    o+=f'<g clip-path="url(#ch{n})"><circle cy="-34" r="50" fill="{HF}"/>'
    if k=='다이아':
        P=[(0,-84),(-30,-66),(30,-66),(-49,-36),(49,-36),(0,-40),(-32,-4),(32,-4),(0,16)]
        T=((0,1,5,.55),(0,2,5,.1),(1,3,5,.05),(2,4,5,0),(3,6,5,.38),(4,7,5,0),(6,8,5,.12),(7,8,5,0))
        o+=''.join(f'<path d="M{P[u][0]},{P[u][1]} L{P[v][0]},{P[v][1]} L{P[w][0]},{P[w][1]}Z" fill="#fff" opacity="{op}"/>' for u,v,w,op in T if op)+f'<path d="M44,-70 C60,-20 30,20 -20,20 L10,30 L70,20 L70,-60Z" fill="{l}" opacity=".25"/><g fill="none" stroke="{l}" stroke-width="3.200" stroke-linejoin="round">'+''.join(f'<path d="M{P[u][0]},{P[u][1]} L{P[v][0]},{P[v][1]} L{P[w][0]},{P[w][1]}Z"/>' for u,v,w,_ in T)+'</g>'
    else:
        m=''.join(f'<ellipse cy="-34" rx="{r}" ry="50"/>' for r in(12,26,39))+'<path d="M0,-84V16"/>'+''.join(f'<path d="M-52,{y} Q0,{y+q} 52,{y}"/>' for y,q in((-66,-12),(-51,-7),(-34,0),(-17,7),(-2,12)))
        o+=f'<g fill="none" stroke="{l}" stroke-width="3" opacity=".8" transform="rotate(40 0 -34)">{m}</g>'+f'<path d="M30,-76 C56,-40 36,4 -14,8 L-10,22 L60,22 L60,-70Z" fill="{l}" opacity=".3"/>'+dab('#fff',6,(-36,-74,6,-34),n+4,(2,4),.5)
    o+=f'<path d="M-34,-50 C-30,-64 -20,-73 -7,-75" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="-37" cy="-36" r="4.500" fill="#fff"/></g><circle cy="-34" r="50" fill="none" {S}/>'
    # 목 고리
    o+=f'<path d="M-34,8 Q0,24 34,8 L31,28 Q0,42 -31,28Z" fill="{BF}" {S}/><path d="M-25,17 Q-10,24 4,24" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" opacity=".85"/><circle cx="18" cy="25" r="3.500" fill="{l}"/>'
    if k=='금' :
        lf=''.join(f'<path transform="translate({u},{v}) rotate({r})" d="M0,0 C8,-9 20,-8 24,0 C18,8 8,8 0,0Z" fill="#7DB85A" stroke="{I}" stroke-width="4" stroke-linejoin="round"/>' for u,v,r in((30,22,-8),(29,30,24),(26,36,58)))
        o+=lf+f'<g transform="scale(-1,1)">{lf}</g>'
    if L:o+=f'<g transform="translate(1,-92) rotate(-3)"><path d="M-24,12 L-29,-18 L-12,-4 L0,-26 L12,-4 L29,-18 L24,12 Q0,20 -24,12Z" fill="#F5BF26" {S}/><path d="M-20,5 Q0,12 20,5" fill="none" stroke="#FFF3B0" stroke-width="4" stroke-linecap="round"/><circle cy="-1" r="5" fill="#F2545B"/></g>'
    x+=f'<g transform="translate(128,134) rotate(24) scale(.86)">{o}</g>'
    if small:return x
    if k in('금','다이아','레전드'):x+=spark(38,92,1.15)+spark(62,58,.62)+spark(212,168,.85)
    if L:x+=''.join(f'<rect x="{u}" y="{v}" width="13" height="8" rx="2" transform="rotate({r} {u} {v})" fill="{f}" stroke="{I}" stroke-width="2.500"/>' for u,v,r,f in((34,140,30,'#FF8FA8'),(48,186,-20,'#98E58E'),(222,112,50,'#7FCDF5'),(190,212,15,'#FFB765')))
    return x
sv=lambda k,w,sm=0:f'<svg viewBox="{"30 0 180 240" if sm else "0 0 250 250"}" style="height:{w}px;width:{w*.75 if sm else w}px;overflow:visible;flex:none">{mic(k,sm)}</svg>'
if __name__=='__main__':
    F='/home/claude/npm/node_modules/@fontsource/'
    h=''.join(f'<section><div class="big" style="--c:{v[5]}">{sv(k,268)}</div><h2>{v[0]:,}일</h2><p>{v[6]}</p></section>' for k,v in TI.items())
    row=lambda n,k,st,d:f'<div class="feed"><span class="av" style="background:{TI[k][5]}"><img src="{T1}"></span><b>{n} {sv(k,46,1)}{f"<em>★{st}</em>" if st else ""}</b><u>{d:,}일</u></div>'
    h+='<div class="my"><div class="t"><b>이름 옆에 붙은 모습</b><span>1년부터 해마다 별 하나</span></div><div class="rows">'+row('Junini','동',0,12)+row('Jun','은',0,34)+row('EJ','금',0,102)+row('Tei','다이아',2,735)+row('Heewoo','레전드',3,1100)+row('Toki','레전드',10,3655)+'</div></div>'
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+'lexend/files/lexend-latin-800-normal.woff2)}*{box-sizing:border-box;margin:0}body{width:1500px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(5,1fr);gap:26px 18px}.big{border:3px solid #111827;border-radius:30px;background:var(--c);height:310px;display:grid;place-items:center}h2{font-size:33px;font-weight:900;margin-top:12px}p{font-size:20px;font-weight:600}.feed{background:#fff;border:2px solid #111827;border-radius:18px;padding:10px 14px;display:flex;gap:11px;align-items:center;margin-top:12px}.av{width:50px;height:50px;border:2px solid #111827;border-radius:13px;overflow:hidden;display:grid;place-items:end center;flex:none}.av img{width:40px}.feed b{display:flex;gap:8px;align-items:center;font-size:19px}.feed u{text-decoration:none;font:800 16px Lexend,"Noto Sans CJK KR";margin-left:auto}.my{grid-column:1/-1;border:3px solid #111827;border-radius:28px;background:#fff;padding:22px 26px}.t{display:flex;justify-content:space-between;align-items:center}.t b{font-size:25px;font-weight:900}.t span{font-size:18px;font-weight:700;background:#C4F075;border:2px solid #111827;border-radius:99px;padding:4px 16px}.rows{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 16px}em{font:800 16px Lexend;background:#F4E04D;border:2px solid #111827;border-radius:99px;padding:1px 9px}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1500,'height':300},device_scale_factor=1.3);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='mic-levels.png',full_page=True);b.close()
