from playwright.sync_api import sync_playwright
import base64,math
R='/home/claude/talkgrow-daily/assets/v2/';b64=lambda f:'data:image/webp;base64,'+base64.b64encode(open(R+f,'rb').read()).decode()
T4=b64('toki4.webp');T1=b64('toki1.webp');I='#111827'
def scal(r,n,d,f,sw=5):  # 물결 테두리
    P=[(100+(r+(d if k%2 else 0))*math.sin(math.pi*k/n),100-(r+(d if k%2 else 0))*math.cos(math.pi*k/n)) for k in range(2*n)]
    q='M'+' '.join(('' if k==0 else 'L')+f'{x:.1f},{y:.1f}' for k,(x,y) in enumerate(P))+'Z'
    return f'<path d="{q}" fill="{f}" stroke="{I}" stroke-width="{sw}" stroke-linejoin="round"/>'
G='<linearGradient id="g{0}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE78A"/><stop offset=".5" stop-color="#F4C22F"/><stop offset="1" stop-color="#D9921C"/></linearGradient>'
N=[0]
TI={'동':(7,'#F2B98A','#C97B45','#8E4E25','#5E3115','#F7CBD0'),'은':(30,'#FFFFFF','#C9D0DC','#8B94A6','#5B6475','#A9CBEA'),'금':(100,'#FFF0A8','#F4C22F','#C98614','#8A5A0C','#F4E04D'),'다이아':(365,'#FFFFFF','#A6E6F2','#5FB7DC','#2F7FA8','#C4F075'),'레전드':(1000,'#FFFFFF','#fff','#fff','#7A5BC4','#CDB9EC')}
def mic(k,num=1):
    N[0]+=1;n=N[0];d,a,b,c,l,_=TI[k];g=f'm{n}'
    st=f'<stop offset="0" stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/>' if k!='레전드' else ''.join(f'<stop offset="{o}" stop-color="{h}"/>' for o,h in((0,'#FF9DB4'),(.25,'#FFC36B'),(.45,'#F7EE7A'),(.62,'#A8EE9A'),(.8,'#8FD8F7'),(1,'#C4A6F5')))
    x=f'<linearGradient id="{g}" x1="0" y1="0" x2="1" y2="1">{st}</linearGradient><clipPath id="c{g}"><circle cy="-46" r="45"/></clipPath>'
    x+=f'<g transform="translate(116,96) rotate(32)"><path d="M-19,10 L-12,92 Q0,102 12,92 L19,10Z" fill="url(#{g})" stroke="{I}" stroke-width="7" stroke-linejoin="round"/><path d="M-8,24 L-4,82" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/><rect x="-28" y="-10" width="56" height="24" rx="8" fill="{I}" stroke="{I}" stroke-width="6"/><rect x="-22" y="-4" width="44" height="11" rx="4" fill="{b if k!='레전드' else '#F7EE7A'}"/><circle cy="-46" r="48" fill="url(#{g})" stroke="{I}" stroke-width="7"/>'
    if k=='다이아':x+=f'<g clip-path="url(#c{g})" stroke="{l}" stroke-width="3.500" fill="none" stroke-linejoin="round"><path d="M0,-95 L-28,-70 L0,-46 L28,-70Z M-28,-70 L-50,-40 M28,-70 L50,-40 M0,-46 L-34,-18 M0,-46 L34,-18 M0,-46 V4 M-28,-70 L-34,-18 L0,4 L34,-18 L28,-70"/><path d="M0,-95 L-28,-70 L0,-46Z" fill="#fff" opacity=".6" stroke="none"/></g>'
    else:x+=f'<g clip-path="url(#c{g})" stroke="{l}" stroke-width="3.200" opacity=".75">'+''.join(f'<path d="M{-90+q*17},-100 L{-10+q*17},6M{90-q*17},-100 L{10-q*17},6"/>' for q in range(9))+'</g>'
    x+=f'<path d="M-46,-46 H46" stroke="{I}" stroke-width="7"/><path d="M-29,-64 Q-20,-80 -4,-82" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g>'
    if k in('금','다이아','레전드'):x+=''.join(f'<path transform="translate({u},{v}) scale({w})" d="M0,-14 Q2,-2 14,0 Q2,2 0,14 Q-2,2 -14,0 Q-2,-2 0,-14Z" fill="#fff" stroke="{I}" stroke-width="3"/>' for u,v,w in((36,50,1.2),(58,20,.75),(178,132,.9)))
    return x
s=lambda k,w:f'<svg viewBox="0 0 200 200" style="width:{w}px;height:{w}px;overflow:visible;flex:none">{mic(k)}</svg>'
import glob
F='/home/claude/npm/node_modules/@fontsource/'
fl='<svg viewBox="0 0 24 24" style="width:20px;height:20px"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10 8.500 10.500 9.500 11 10c1-2 1.200-5 1-8Z" fill="#FF5A2A"/><path d="M12 11c.8 2 3 2.800 3 5.200a3 3 0 0 1-6 0c0-1.800 1.300-2.300 1.700-3.500.6.300 1 .3 1.300-1.700Z" fill="#FFD23F"/></svg>'
nm={'동':'동마이크','은':'은마이크','금':'금마이크','다이아':'다이아 마이크','레전드':'레전드 마이크'};pp={'동':'Junini','은':'Jun','금':'EJ','다이아':'Tei','레전드':'Heewoo'};q0={'동':12,'은':34,'금':102,'다이아':370,'레전드':1004}
star=lambda n,z=19:f'<em style="font-size:{z}px">★{n}</em>'
h=''.join(f'<section><div class="big" style="--c:{v[5]}">{s(k,185)}</div><h2>{v[0]:,}일</h2><p>{nm[k]}</p></section>' for k,v in TI.items())
row=lambda n,k,st,d:f'<div class="feed"><span class="av" style="background:{TI[k][5] if k!="레전드" else "#CDB9EC"}"><img src="{T1}"></span><b>{n} {s(k,34)}{star(st) if st else ""}</b><u>{d:,}일</u></div>'
h+='<div class="my"><div class="t"><b>1년부터는 해마다 별이 하나씩</b><span>끝이 없어</span></div><div class="rows">'+row('Tei','다이아',1,370)+row('Jun','다이아',2,735)+row('Heewoo','레전드',2,1004)+row('Junini','레전드',3,1100)+row('EJ','레전드',5,1830)+row('Toki','레전드',10,3655)+'</div></div>'
KO=glob.glob(F+'black-han-sans/files/*korean-400-normal.woff2')[0]
css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+'lexend/files/lexend-latin-800-normal.woff2)}*{box-sizing:border-box;margin:0}body{width:1400px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(5,1fr);gap:26px 18px}.big{border:3px solid #111827;border-radius:30px;background:var(--c);height:235px;display:grid;place-items:center}h2{font-size:33px;font-weight:900;margin-top:12px}p{font-size:20px;font-weight:600}.feed{background:#fff;border:2px solid #111827;border-radius:18px;padding:12px 14px;display:flex;gap:11px;align-items:center;margin-top:14px}.av{width:48px;height:48px;border:2px solid #111827;border-radius:13px;overflow:hidden;display:grid;place-items:end center;flex:none}.av img{width:39px}.feed b{display:flex;gap:6px;align-items:center;font-size:18px}.feed u{text-decoration:none;display:flex;align-items:center;gap:2px;font-size:16px;font-family:Lexend}.rows{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 16px}.feed>u{margin-left:auto}em{font-style:normal;color:#111827;background:#F4E04D;border:2px solid #111827;border-radius:99px;padding:0 9px;font-family:Lexend;font-size:16px!important}.my{grid-column:1/-1;border:3px solid #111827;border-radius:28px;background:#fff;padding:22px 28px}.t{display:flex;justify-content:space-between;align-items:center}.t b{font-size:25px;font-weight:900}.t span{font-size:18px;font-weight:700;background:#C4F075;border:2px solid #111827;border-radius:99px;padding:4px 16px}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,1fr);margin-top:16px;position:relative}ul::before{content:"";position:absolute;left:12%;right:12%;top:46px;height:8px;border-radius:9px;background:linear-gradient(90deg,#FF7A2F 34%,#E6DFCE 34%)}li{position:relative;display:grid;justify-items:center;gap:8px}li svg{background:#FFFDF6;border:2.500px solid #111827;border-radius:50%;padding:12px;width:98px!important;height:98px!important;overflow:hidden!important}li b{font-size:19px}.no svg{filter:grayscale(1);opacity:1}.no svg g,.no svg path{opacity:.35}'
open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1400,'height':300},device_scale_factor=1.3);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='mic-levels.png',full_page=True);b.close()
