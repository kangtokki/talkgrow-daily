import random,math,base64
from playwright.sync_api import sync_playwright
I='#141414';R='/home/claude/talkgrow-daily/assets/v2/'
T1='data:image/webp;base64,'+base64.b64encode(open(R+'toki1.webp','rb').read()).decode()
#  일  본색  그늘  망선  밝은  배경  이름
TI=[(7,'#D98A55','#B4683A','#A85F33','#F2B98C','#F7CBD0','동 마이크'),
(30,'#D3DAE6','#A9B4C6','#98A4B8','#F6F9FD','#A9CBEA','은 마이크'),
(100,'#F8C931','#DB9C14','#CF9012','#FFEB9A','#BFE0D3','금 마이크'),
(200,'#4FC58C','#2C9A66','#2A9461','#B4F0D0','#FFD9C2','에메랄드 마이크'),
(365,'#F2607C','#C93A5B','#BE3657','#FFB3C0','#FFF0CC','루비 마이크'),
(500,'#A6E6F7','#6CC3E2','#4FA9CC','#EAFBFF','#C4F075','다이아 마이크'),
(800,'#4B3F9E','#322A78','#6A5DC4','#8E7FE6','#F4E04D','은하수 마이크'),
(1000,'#F7A9D8','#7C5BD0','#fff','#FFFFFF','#CDB9EC','레전드 마이크')]
RB=((0,'#FF8FA8'),(.26,'#FFBE6B'),(.46,'#FBE96A'),(.64,'#98E58E'),(.82,'#7FCDF5'),(1,'#B797F2'))
N=[0];w=lambda n:f'stroke="{I}" stroke-width="{n}" stroke-linejoin="round" stroke-linecap="round"'
def spark(x,y,k,f='#fff'):return f'<path transform="translate({x},{y}) scale({k})" d="M0,-30 Q5,-5 30,0 Q5,5 0,30 Q-5,5 -30,0 Q-5,-5 0,-30Z" fill="{f}" stroke="{I}" stroke-width="{7/k:.1f}" stroke-linejoin="round"/>'
def star(x,y,r,f,sw=0):
    p=' '.join(f'{x+r*(1 if i%2==0 else .48)*math.sin(i*math.pi/5):.1f},{y-r*(1 if i%2==0 else .48)*math.cos(i*math.pi/5):.1f}' for i in range(10));return f'<polygon points="{p}" fill="{f}"'+(f' {w(sw)}' if sw else '')+'/>'
LF="M-4-4C3-5 5-13 11-12 13-20 22-19 24-12 29-17 38-13 38-7 45-9 52-5 53 0 52 5 45 9 38 7 38 13 29 17 24 12 22 19 13 20 11 12 5 13 3 5-4 4z"
leaf=lambda x,y,r,k,f:f'<g transform="translate({x},{y}) rotate({r}) scale({k})"><path d="{LF}" fill="{f}" stroke="{I}" stroke-width="{8/k:.1f}" stroke-linejoin="round"/><path d="M4 0h34" stroke="{I}" stroke-width="{4/k:.1f}" stroke-linecap="round"/></g>'
CX,CY,RR=186,314,116
def eye(x):return f'<circle cx="{x}" cy="318" r="29" fill="#fff" {w(6)}/><path d="M{x-29},313 a29,29 0 0 1 58,0Z" fill="#FBF8EC" {w(6)}/><path d="M{x-16},316 a16,16 0 0 0 32,0Z" fill="{I}"/><circle cx="{x-7}" cy="321" r="4.500" fill="#fff"/><path d="M{x-35},313 H{x+35}" {w(8)}/>'
def mic(t,small=0,face=1):
    N[0]+=1;n=N[0];d,a,s,m,h,_,_=t;L=d==1000
    stops=''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in RB)
    F=f'url(#r{n})' if L else a
    x=f'<defs><clipPath id="c{n}"><circle cx="{CX}" cy="{CY}" r="{RR}"/></clipPath><linearGradient id="r{n}" x1="0" y1="0" x2="1" y2="1">{stops}</linearGradient><clipPath id="k{n}"><path d="M128,462 C122,540 150,634 166,664 H206 C222,634 250,540 244,462Z"/></clipPath></defs>'
    # 귀: 앱 토키 귀 그대로
    o=f'<g fill="#FBF8EC" {w(10)}><path d="M88,262 C50,196 16,118 30,54 C38,18 62,6 84,24 C122,56 142,140 146,226Z"/><path d="M220,226 C222,164 232,112 258,86 C290,60 342,92 360,134 C368,158 352,170 332,162 L318,154 C310,190 298,222 280,254Z"/></g>'
    o+=f'<g fill="#F4A6AE" {w(6)}><path d="M98,234 C66,176 44,122 50,78 C56,46 78,54 92,88 C112,132 120,180 122,220Z"/><path d="M240,226 C242,180 250,136 264,112 C280,132 296,146 312,154 C304,184 290,212 272,236Z"/></g><path d="M264,112 C288,140 312,152 336,162" fill="none" {w(8)}/>'
    # 당근 손잡이
    B="M128,462 C122,540 150,634 166,664 H206 C222,634 250,540 244,462Z"
    o+=f'<path d="{B}" fill="#FF7A2F"/><g clip-path="url(#k{n})"><path d="M214,450 C222,540 204,620 184,670 H260 V450Z" fill="#E85F17"/><path d="M147,506 C149,548 158,584 166,606" fill="none" stroke="#FFB887" stroke-width="12" stroke-linecap="round"/><g fill="none" {w(6)}><path d="M246,532 C234,538 222,538 212,532M136,566 C146,572 156,572 164,566M236,594 C226,600 216,600 208,594M150,624 C158,629 166,629 172,624"/></g></g><path d="{B}" fill="none" {w(10)}/>'
    o+=f'<path d="M160,652 H212 L208,688 Q186,698 164,688Z" fill="{a if not L else "#F8C931"}" {w(9)}/>'
    o+=f'<rect x="171" y="520" width="30" height="44" rx="15" fill="#FFFDF6" {w(7)}/><circle cx="186" cy="534" r="8" fill="{a if not L else "#F7A9D8"}" {w(4)}/>'
    # 당근 잎 목깃
    o+=leaf(146,440,158,1.35,'#3E9B4F')+leaf(226,440,22,1.35,'#3E9B4F')+leaf(150,446,128,1.2,'#63BE68')+leaf(222,446,52,1.2,'#63BE68')
    # 머리
    o+=f'<g clip-path="url(#c{n})"><rect x="60" y="190" width="260" height="260" fill="{F}"/>'
    if d==500:
        P=[(186,198),(110,226),(262,226),(70,300),(302,300),(186,262),(94,392),(278,392),(186,430)]
        for u,v,q,f in((0,1,5,'#fff'),(0,2,5,'#D3F4FC'),(1,3,5,'#C6F0FB'),(2,4,5,'#8AD6EE'),(3,6,5,'#8AD6EE'),(4,7,5,'#6CC3E2'),(6,8,5,'#C6F0FB'),(7,8,5,'#8AD6EE')):o+=f'<path d="M{P[u][0]},{P[u][1]} L{P[v][0]},{P[v][1]} L{P[q][0]},{P[q][1]}Z" fill="{f}" stroke="{m}" stroke-width="5" stroke-linejoin="round"/>'
        o+=f'<path d="M60,190H320V450H60Z" fill="none"/>'
    else:
        g=''.join(f'<path d="M{k},180 L{k+270},450M{k+270},180 L{k},450"/>' for k in range(-190,320,42))
        if not face:g=''.join(f'<ellipse cx="{CX}" cy="{CY}" rx="{r}" ry="{RR}"/>' for r in(26,60,92))+''.join(f'<path d="M60,{CY+y} Q{CX},{CY+y+q} 312,{CY+y}"/>' for y,q in((-78,-26),(-40,-14),(0,0),(40,14),(78,26)));g=f'<g transform="rotate(32 {CX} {CY})">{g}</g>'
        o+=f'<g fill="none" stroke="{m}" stroke-width="{5 if face else 7}" opacity="{(.55 if face else .85) if L else (.75 if face else 1)}">{g}</g>'
    if d==800:
        q=random.Random(5);o+='<path d="M60,392 C130,330 220,360 320,236 V296 C240,400 150,380 60,440Z" fill="#B78BF0" opacity=".55"/>'+''.join(f'<circle cx="{q.randint(80,294)}" cy="{q.randint(206,426)}" r="{q.choice((2.5,3.5,5))}" fill="{q.choice(("#fff","#F4E04D","#F7CBD0"))}"/>' for _ in range(34))+star(112,262,15,'#F4E04D')+star(262,384,13,'#F7CBD0')
    o+=f'<path d="M290,226 C300,330 220,402 96,392 L110,450 H330 V226Z" fill="{s}" opacity="{.38 if L or d==500 else .6}"/>'
    o+=f'<path d="M96,278 C102,250 120,230 144,220" fill="none" stroke="{h}" stroke-width="15" stroke-linecap="round"/><circle cx="90" cy="304" r="7.500" fill="{h}"/></g><circle cx="{CX}" cy="{CY}" r="{RR}" fill="none" {w(10)}/>'
    # 토키 얼굴
    ink=I if d!=800 else '#fff'
    if face:o+=eye(142)+eye(230)+f'<g fill="none" stroke="{ink}" stroke-width="8" stroke-linecap="round"><path d="M124,274 Q138,264 152,270M220,270 Q234,264 248,274"/></g><path d="M168,348 Q186,341 204,348 Q198,364 186,366 Q174,364 168,348Z" fill="#F4A6AE" {w(5.5)}/><path d="M160,380 Q172,392 186,378 Q200,392 212,380M186,366V378" fill="none" stroke="{ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
    # 목 고리
    o+=f'<path d="M116,416 Q186,452 256,416 L250,462 Q186,494 122,462Z" fill="{F if not L else "#F8C931"}" {w(10)}/><path d="M136,440 Q160,452 184,453" fill="none" stroke="{h}" stroke-width="8" stroke-linecap="round"/>'
    if d==200:o+=f'<path d="M172,436 H200 L214,448 V472 L200,486 H172 L158,472 V448Z" fill="#fff" {w(7)}/><path d="M176,448 H196 L202,454 V467 L196,474 H176 L170,467 V454Z" fill="#8FE3B8" {w(4)}/>'
    if d==365:o+=f'<path d="M186,486 C158,466 158,444 172,442 Q182,441 186,452 Q190,441 200,442 C214,444 214,466 186,486Z" fill="#fff" {w(7)}/>'
    if d==500:o+=f'<path d="M168,440 H204 L216,456 L186,490 L156,456Z" fill="#fff" {w(7)}/><path d="M156,456 H216M176,456 L186,488 L196,456" fill="none" {w(4)}/>'
    if d==800:o+=star(186,462,25,'#F4E04D',7)
    if d==100:o+=f'<g transform="translate(186,462)"><circle r="22" fill="#FFFDF6" {w(7)}/><path d="M-9,-6 Q0,-12 9,-6 Q8,6 0,15 Q-8,6 -9,-6Z" fill="#FF7A2F" {w(3)}/><path d="M0,-9 L-5,-16M0,-9 L5,-16" stroke="#3E9B4F" stroke-width="5" stroke-linecap="round"/></g>'
    if L:o+=f'<g transform="translate(186,206) rotate(-2)"><path d="M-48,14 L-58,-46 L-26,-16 L0,-62 L26,-16 L58,-46 L48,14 Q0,28 -48,14Z" fill="#F8C931" {w(10)}/><path d="M-38,3 Q0,14 38,3" fill="none" stroke="#FFEB9A" stroke-width="8" stroke-linecap="round"/><circle cy="-14" r="10" fill="#F2607C" {w(5)}/></g>'+star(186,462,23,'#fff',7)
    x+=f'<g transform="rotate(12 186 350)">{o}</g>'
    if small:return x
    if d>=100:x+=spark(28,250,1)+spark(330,520,.85)
    if d>=365:x+=spark(24,340,.5)+spark(300,600,.5)
    if d==365:x+=''.join(f'<path transform="translate({u},{v}) rotate({r}) scale({k})" d="M0,16 C-26,-4 -20,-22 -8,-20 Q-1,-19 0,-10 Q1,-19 8,-20 C20,-22 26,-4 0,16Z" fill="#F2607C" {w(6)}/>' for u,v,r,k in((30,500,-15,1.1),(356,420,15,.9)))
    if d==800:x+=star(28,500,22,'#fff',7)+star(362,420,17,'#fff',7)
    if L:x+=''.join(f'<rect x="{u}" y="{v}" width="30" height="17" rx="4" transform="rotate({r} {u} {v})" fill="{f}" {w(6)}/>' for u,v,r,f in((16,440,30,'#FF8FA8'),(40,560,-20,'#98E58E'),(358,400,50,'#7FCDF5'),(20,140,15,'#FFBE6B'),(366,250,-20,'#FBE96A')))
    return x
sv=lambda t,H,sm=0,f=1:f'<svg viewBox="{"0 0 400 710" if sm else "-22 -10 420 730"}" style="height:{H}px;width:{H*(400/710 if sm else 420/730):.0f}px;overflow:visible;flex:none">{mic(t,sm,f)}</svg>'
if __name__=='__main__':
    F='/home/claude/npm/node_modules/@fontsource/'
    def part(k,title,f):
        c=lambda t:f'<section><div class="big" style="--c:{t[5]}">{sv(t,300,0,f)}</div><h2>{t[0]:,}일</h2><p>{t[6]}</p></section>'
        row=lambda n,q,d:f'<div class="feed"><span class="av" style="background:{TI[q][5]}"><img src="{T1}"></span><b>{n}{sv(TI[q],54,1,f)}</b><u>{d:,}일</u></div>'
        return f'<h1><i>{k}</i>{title}</h1><div class="g">'+''.join(map(c,TI))+'<div class="my"><b class="t">이름 옆에 붙은 모습</b>'+row('Junini',0,12)+row('Jun',1,34)+row('EJ',2,102)+row('Tei',4,520)+'</div></div>'
    h=part('A','귀만 있는 마이크',0)+part('B','토키 얼굴 마이크',1)
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+'lexend/files/lexend-latin-800-normal.woff2)}*{box-sizing:border-box;margin:0}body{width:1160px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR"}h1{font-size:36px;font-weight:900;display:flex;gap:14px;align-items:center;margin:0 0 16px}i{font:800 30px Lexend;background:#F4E04D;border:3px solid #111827;border-radius:14px;padding:2px 16px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:44px}.big{border:3px solid #111827;border-radius:28px;background:var(--c);height:336px;display:grid;place-items:center}h2{font-size:32px;font-weight:900;margin-top:8px;line-height:1.3}p{font-size:21px;font-weight:700}.my{border:3px solid #111827;border-radius:28px;background:#fff;padding:18px 14px;height:336px}.t{font-size:20px;font-weight:900;display:block;margin-bottom:8px}.feed{display:flex;gap:9px;align-items:center;height:65px;border-top:2px solid #E6DFCE}.av{width:44px;height:44px;border:2px solid #111827;border-radius:13px;overflow:hidden;display:grid;place-items:end center;flex:none}.av img{width:35px}.feed b{display:flex;gap:7px;align-items:center;font-size:18px}.feed u{text-decoration:none;font:800 16px Lexend,"Noto Sans CJK KR";margin-left:auto}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1160,'height':300},device_scale_factor=1.6);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='mic-levels-v2.png',full_page=True);b.close()
