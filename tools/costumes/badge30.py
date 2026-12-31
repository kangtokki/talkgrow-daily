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
def num(y,z,f='#fff',bg=I):return f'<rect x="{100-z*1.05}" y="{y}" width="{z*2.1}" height="{z*1.32}" rx="{z*.66}" fill="{bg}" stroke="{I}" stroke-width="5"/><text x="100" y="{y+z*1.04}" text-anchor="middle" font-family="Lexend" font-weight="800" font-size="{z}" fill="{f}">30</text>'
def A():
    N[0]+=1;k=N[0]
    m=f'<g transform="translate(100,88) rotate(28)"><path d="M-10,8 L-6,62 Q0,68 6,62 L10,8Z" fill="#33353F" stroke="{I}" stroke-width="5" stroke-linejoin="round"/><rect x="-17" y="-4" width="34" height="14" rx="5" fill="#FFFDF6" stroke="{I}" stroke-width="5"/><circle cy="-30" r="28" fill="url(#g{k})" stroke="{I}" stroke-width="5"/><path d="M-24,-40 L14,-6M-14,-52 L24,-18M-26,-22 L-2,-2M2,-57 L27,-34M24,-42 L-12,-6M12,-55 L-24,-20M27,-24 L4,-3" stroke="#A86C10" stroke-width="2.600"/><path d="M-15,-43 Q-9,-51 1,-52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>'
    return G.format(k)+scal(84,16,8,f'url(#g{k})')+f'<circle cx="100" cy="100" r="68" fill="#F7A9B3" stroke="{I}" stroke-width="5"/>'+m+num(143,34)
def B():
    N[0]+=1;k=N[0]
    return G.format(k)+f'<path d="M52,120 L40,192 L70,176 L88,196 L100,140Z M148,120 L160,192 L130,176 L112,196 L100,140Z" fill="#E8505B" stroke="{I}" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="84" r="78" fill="url(#g{k})" stroke="{I}" stroke-width="5"/><circle cx="100" cy="84" r="61" fill="{I}"/><path d="M100,30 C106,50 132,60 132,90 C132,110 118,122 100,122 C82,122 68,110 68,90 C68,76 76,70 80,58 C86,64 88,68 90,72 C98,62 100,46 100,30Z" fill="#FF5A2A"/><path d="M100,62 C104,74 118,80 118,97 C118,109 110,116 100,116 C90,116 82,109 82,98 C82,88 90,84 92,78 C96,74 99,70 100,62Z" fill="#FFD23F"/>'+num(124,34,I,'#fff')
def C():
    N[0]+=1;k=N[0]
    return G.format(k)+f'<circle cx="100" cy="104" r="86" fill="url(#g{k})" stroke="{I}" stroke-width="5"/><clipPath id="t{k}"><path d="M28,-10 H172 V104 A72,72 0 0 1 28,104Z"/></clipPath><circle cx="100" cy="104" r="69" fill="#C4F075" stroke="{I}" stroke-width="5"/><g clip-path="url(#t{k})"><image href="{T4}" x="38" y="8" width="124" height="154"/></g><path d="M31,104 A69,69 0 0 0 169,104" fill="none" stroke="{I}" stroke-width="5"/>'+num(148,34)
s=lambda f,w:f'<svg viewBox="0 0 200 204" style="width:{w}px;height:{w}px;overflow:visible;flex:none">{f()}</svg>'
O=[('A','금마이크','말하는 앱이라서 금마이크',A,'#F4E04D'),('B','불꽃 메달','30일 지킨 불꽃',B,'#BFE0D3'),('C','토키 메달','윙크하는 토키',C,'#F7CBD0')]
fl='<svg viewBox="0 0 24 24" style="width:20px;height:20px"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-6.500C10 8.500 10.500 9.500 11 10c1-2 1.200-5 1-8Z" fill="#FF5A2A"/><path d="M12 11c.8 2 3 2.800 3 5.200a3 3 0 0 1-6 0c0-1.800 1.300-2.300 1.700-3.500.6.300 1 .3 1.300-1.700Z" fill="#FFD23F"/></svg>'
h=''.join(f'''<section><div class="big" style="--c:{c}">{s(f,250)}</div><h2><i>{k}</i>{n}</h2><p>{d}</p>
<div class="lab">피드, 스터디에서 이름 옆</div><div class="feed"><span class="av" style="background:{c}"><img src="{T1}"></span><div><b>EJ {s(f,30)}<u>{fl}34</u></b><small>방금 · 멤버들과 나눴어</small></div></div>
<div class="lab">마이 페이지</div><div class="my">{s(f,74)}<div><b>30일 말하기</b><small>2026.12.31 받음</small></div></div></section>''' for k,n,d,f,c in O)
pop=lambda f:f'<div class="pop"><small>30일 연속 달성</small><div class="ray">{s(f,170)}</div><b>30일 동안 매일 말했어!</b><p>이 배지는 불꽃이 꺼져도<br>계속 네 거야</p><button>내 이름 옆에 달기</button></div>'
F='/home/claude/npm/node_modules/@fontsource/'
import glob
KO=glob.glob(F+'black-han-sans/files/*korean-400-normal.woff2')[0]
css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+'lexend/files/lexend-latin-800-normal.woff2)}@font-face{font-family:BH;src:url(file://'+KO+')}*{box-sizing:border-box;margin:0}body{width:1500px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(3,1fr) 380px;gap:24px;align-items:start}.big{border:3px solid #111827;border-radius:30px;background:var(--c);height:320px;display:grid;place-items:center}h2{font-size:29px;font-weight:900;margin-top:14px;display:flex;gap:10px;align-items:center}h2 i{font-style:normal;background:#111827;color:#fff;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:21px}p{font-size:18px;margin-top:3px}.lab{font-size:15px;font-weight:700;margin:16px 0 6px}.feed,.my{background:#fff;border:2px solid #111827;border-radius:18px;padding:13px 15px;display:flex;gap:12px;align-items:center}.av{width:52px;height:52px;border:2px solid #111827;border-radius:14px;overflow:hidden;display:grid;place-items:end center;flex:none}.av img{width:42px}.feed b{display:flex;gap:6px;align-items:center;font-size:19px}.feed u{text-decoration:none;display:flex;align-items:center;gap:2px;font-size:17px;font-family:Lexend}small{display:block;font-size:14.500px;color:#4B5563}.my b{font-size:19px}.pop{border:3px solid #111827;border-radius:30px;background:#F7CBD0;padding:26px 20px 22px;text-align:center}.pop small{font-size:16px;font-weight:800;color:#111827}.ray{margin:16px 0;display:grid;place-items:center;height:230px;border-radius:24px;background:repeating-conic-gradient(#F4E04D 0 12deg,#FBEE8E 12deg 24deg);border:2px solid #111827}.pop b{font:400 28px/1.25 BH}.pop p{font-size:17px;margin:8px 0 16px;line-height:1.5}.pop button{width:100%;height:58px;border:0;border-radius:16px;background:#111827;color:#fff;font:800 18px "Noto Sans CJK KR"}.cap{font-size:19px;font-weight:900;margin-bottom:10px}'
h+=f'<section><div class="cap">30일 되는 날 뜨는 화면</div>{pop(A)}</section>'
open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1500,'height':300},device_scale_factor=1.3);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='badge-30days.png',full_page=True);b.close()
