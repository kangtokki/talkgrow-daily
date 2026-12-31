from snack import *
import random
def grad(i,a,b,c,cx=.4,cy=.3):return f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r=".85"><stop offset="0" stop-color="{a}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>'
def lin(i,a,b,c):return f'<linearGradient id="{i}" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="{a}"/><stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient>'
O=f'stroke="{INK}" stroke-width="7.5" stroke-linejoin="round" stroke-linecap="round"'
K=[0]
def clip(d,inner):
    K[0]+=1;k=f'sn{K[0]}';return f'<clipPath id="{k}"><path d="{d}"/></clipPath><g clip-path="url(#{k})">{inner}</g>'
def dab(c,n,x0,y0,x1,y1,sd,r=(5,13),op=.5):  # 물감처럼 번진 자국
    q=random.Random(sd);return f'<g fill="{c}" opacity="{op}">'+''.join(f'<ellipse cx="{q.uniform(x0,x1):.0f}" cy="{q.uniform(y0,y1):.0f}" rx="{q.uniform(*r):.0f}" ry="{q.uniform(*r)*.6:.0f}" transform="rotate({q.randint(-40,40)} {(x0+x1)//2} {(y0+y1)//2})"/>' for _ in range(n))+'</g>'
def hatch(c,x,y,w,h,n=5,op=.5,sw=3):  # 손으로 그은 빗금
    return f'<g stroke="{c}" stroke-width="{sw}" stroke-linecap="round" opacity="{op}">'+''.join(f'<path d="M{x+i*w/n:.0f},{y} l{-h*.35:.0f},{h}"/>' for i in range(n))+'</g>'
def steam2(x,y,k=1):
    P='M-24,0 C-40,-22 -8,-34 -22,-60 C-28,-72 -20,-82 -14,-88M8,4 C-8,-22 26,-38 10,-68 C4,-82 14,-94 20,-102M38,2 C26,-16 50,-30 40,-52'
    return f'<g transform="translate({x},{y}) scale({k})" fill="none" stroke-linecap="round"><path d="{P}" stroke="{INK}" stroke-width="13"/><path d="{P}" stroke="#fff" stroke-width="6.500"/></g>'
def bag(d,fold,c=('#E9CFA0','#D9B981','#BE965A'),ink='#A87F45',extra=''):
    K[0]+=1;g=f'bg{K[0]}'
    return lin(g,*c)+f'<path d="{d}" fill="url(#{g})"/>'+clip(d,extra+dab('#fff',7,-90,640,60,820,K[0],(10,26),.16)+dab(ink,8,-90,660,60,830,K[0]+9,(6,20),.16)+f'<path d="{fold}" fill="none" stroke="{ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')+f'<path d="{d}" fill="none" {S}/>'
def bungeo(x,y,r,k=1,flip=1,up='head'):
    B="M-6,-84 C22,-88 44,-60 46,-22 C48,14 36,46 16,66 C22,76 40,86 44,104 C26,110 8,104 0,92 C-10,104 -28,108 -44,100 C-38,84 -22,76 -14,66 C-38,44 -48,10 -44,-26 C-40,-60 -26,-82 -6,-84Z"
    K[0]+=1;g=f'fs{K[0]}'
    sc=''.join(f'<path d="M{-40+a*20+(b%2)*10},{-12+b*17} q10,13 20,0" fill="none" stroke="#9C5A1F" stroke-width="4" stroke-linecap="round"/>' for b in range(5) for a in range(-1,5))
    inn=f'<path d="{B}" fill="url(#{g})"/>'+dab('#A65E1E',9,-40,-70,40,70,K[0],(5,15),.38)+sc+'<path d="M-46,-22 Q0,2 48,-22" fill="none" stroke="#8A4A17" stroke-width="6"/><path d="M-30,-60 C-20,-74 -6,-78 4,-76" fill="none" stroke="#FFE3A8" stroke-width="8" stroke-linecap="round" opacity=".9"/><path d="M-30,96 L-12,78M-8,98 L-4,80M30,98 L12,78" stroke="#9C5A1F" stroke-width="4" stroke-linecap="round"/>'
    fin='<path d="M42,-10 C62,-12 70,4 64,20 C56,20 46,18 40,12Z" fill="#DD9446" '+O+'/>'
    e=f'<circle cx="-14" cy="-46" r="9.500" fill="#FFF1CF" stroke="{INK}" stroke-width="4.500"/><circle cx="-13" cy="-46" r="3.500" fill="{INK}"/><path d="M4,-66 q12,4 18,12" fill="none" stroke="#8A4A17" stroke-width="4.500" stroke-linecap="round"/>'
    return grad(g,'#FBD07E','#E9A24C','#B96B26')+f'<g transform="translate({x},{y}) rotate({r+(180 if up=="tail" else 0)}) scale({k*flip},{k})">{fin}{clip(B,inn)}{e}<path d="{B}" fill="none" {O}/></g>'
HAND=lambda x=18,y=6:f'<g transform="translate({x},{y})">{paw()}</g>'
def zig(x0,x1,y,n,a):return ' '.join(f'L{x0+(x1-x0)*i/n:.0f},{y+(a if i%2 else 0)+(i%3)*2}' for i in range(n+1))
def fish2():
    x=steam2(-40,500,.72)
    x+=bungeo(-84,618,-26,.78,1)+bungeo(26,612,22,.78,-1)+bungeo(-46,606,-6,.84,1,'tail')+bungeo(-10,590,8,.86,-1)+bungeo(-56,632,-16,.84,1)+bungeo(14,644,14,.8,-1)
    d='M-104,662 '+zig(-104,50,660,9,-17)+' L36,824 Q-28,842 -88,826Z'
    x+=bag(d,'M-84,690 L-72,814M22,690 L14,812M-62,828 L-40,790 L-10,800M-96,720 L-70,738 L-88,764')
    x+=f'<g transform="translate(-30,756)"><path d="M-30,0 C-20,-18 8,-18 20,-2 C26,-10 34,-14 40,-14 C36,-4 36,6 40,14 C32,14 26,8 20,2 C8,18 -20,18 -30,0Z" fill="none" stroke="#C2452F" stroke-width="6" stroke-linejoin="round"/><circle cx="-14" cy="-3" r="3.500" fill="#C2452F"/></g>'
    return x+HAND(24,8)
def cake(x,y,r,k=1,bite=0):
    K[0]+=1;g=f'hk{K[0]};'.strip(';')
    A="M-62,4 C-66,-36 -36,-62 0,-62 C38,-62 66,-34 62,4 C60,42 34,62 0,62 C-36,62 -60,40 -62,4Z"
    B="M-62,4 C-66,-36 -36,-62 -4,-62 C-2,-50 10,-50 14,-42 C24,-44 32,-36 32,-28 C44,-28 48,-16 60,-12 C66,38 34,62 0,62 C-36,62 -60,40 -62,4Z"
    d=B if bite else A
    inn=f'<path d="{d}" fill="url(#{g})"/>'+dab('#6F8433',10,-46,-44,46,46,K[0],(7,17),.5)+dab('#C99A44',5,-44,-40,44,44,K[0]+3,(6,13),.55)+'<path d="M-46,-14 C-42,-34 -26,-46 -10,-48" fill="none" stroke="#EAF4BE" stroke-width="9" stroke-linecap="round" opacity=".95"/><path d="M-50,26 C-36,48 -10,54 14,52" fill="none" stroke="#7D9440" stroke-width="6" stroke-linecap="round" opacity=".7"/>'
    o=grad(g,'#D3E493','#ACC662','#7F9A3D')+f'<g transform="translate({x},{y}) rotate({r}) scale({k})">{clip(d,inn)}'
    if bite:o+=f'<path d="M-4,-62 C-2,-50 10,-50 14,-42 C24,-44 32,-36 32,-28 C44,-28 48,-16 60,-12 C56,-2 44,-4 40,-12 C28,-10 22,-20 20,-26 C10,-26 2,-34 2,-42 C-6,-46 -8,-56 -4,-62Z" fill="#6A3413"/><path d="M14,-32 C12,-14 22,-12 20,6 C19,16 8,16 8,6 C8,-6 4,-18 6,-34Z" fill="#8F4A17"/><path d="M38,-14 C40,0 48,2 45,14 C42,22 34,18 35,10 C36,2 32,-6 32,-16Z" fill="#8F4A17"/><path d="M12,-6 q3,6 1,10" stroke="#E0A15C" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#E8C98E" stroke="{INK}" stroke-width="2.500"><ellipse cx="8" cy="-44" rx="6" ry="4"/><ellipse cx="27" cy="-29" rx="6" ry="4" transform="rotate(30 27 -29)"/><ellipse cx="46" cy="-14" rx="6" ry="4"/></g>'
    return o+f'<path d="{d}" fill="none" {O}/></g>'
def hotteok2():
    x=steam2(-34,508,.72)+cake(-72,606,-10,.86)+cake(18,600,12,.86)+cake(-28,602,-6,1,1)
    d='M-108,640 '+zig(-108,54,636,8,14)+' L36,824 Q-28,842 -88,826Z'
    st=''.join(f'<path d="M{a},620 L{a+8},840" stroke="#5E9A4E" stroke-width="11" opacity=".85"/>' for a in range(-112,70,30))
    x+=bag(d,'M-88,672 L-74,816M26,670 L16,812M-92,710 L-66,730 L-84,758',('#FFF8E6','#F1E4C6','#D6C196'),'#B09A6C',st)
    x+=f'<ellipse cx="-28" cy="742" rx="42" ry="34" fill="#FFFDF6" {O}/><g transform="translate(-28,742)"><path d="M0,20 C-22,14 -24,-10 0,-22 C24,-10 22,14 0,20Z" fill="#7FB05A" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0,16 V-12M0,2 L-9,-6M0,6 L9,-2" stroke="{INK}" stroke-width="4" stroke-linecap="round"/></g>'
    return x+HAND(26,8)
def skew(x,y,r,kind,k=1):
    st=f'<path d="M0,-128 V130" stroke="{INK}" stroke-width="15" stroke-linecap="round"/><path d="M0,-128 V130" stroke="#E6C48A" stroke-width="7" stroke-linecap="round"/>'
    K[0]+=1;g=f'od{K[0]}'
    if kind=='fold':
        d="M-28,-98 C-42,-110 -30,-124 -14,-120 H20 C42,-120 44,-92 24,-90 C46,-88 46,-60 24,-58 C46,-56 46,-28 24,-26 C46,-24 46,4 24,6 C44,8 42,34 22,36 H-22 C-44,34 -44,8 -24,6 C-46,4 -46,-26 -24,-28 C-46,-30 -46,-58 -24,-60 C-44,-62 -42,-88 -28,-98Z"
        inn=f'<path d="{d}" fill="url(#{g})"/>'+dab('#C58A43',12,-34,-112,34,30,K[0],(4,11),.45)+'<path d="M-22,-108 H8M-24,-76 H6M-24,-44 H6M-24,-11 H6M-24,22 H6" stroke="#FFF0CB" stroke-width="7" stroke-linecap="round"/>'+f'<path d="M-30,-90 H26M-26,-59 H28M-28,-27 H28M-26,6 H28" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>'
        b=grad(g,'#FBE2AE','#EFC583','#CF9448')+clip(d,inn)+f'<path d="{d}" fill="none" {O}/>'
    else:
        b=grad(g,'#FFF6E2','#F6DDB2','#D7A664')
        for yy in(-86,-30,26):
            d=f"M-30,{yy} C-30,{yy-38} 30,{yy-38} 30,{yy} C30,{yy+38} -30,{yy+38} -30,{yy}Z"
            b+=clip(d,f'<path d="{d}" fill="url(#{g})"/>'+dab('#C9883F',5,-24,yy-18,24,yy+20,K[0]+yy,(4,11),.45)+f'<path d="M-18,{yy-6} Q-14,{yy-18} -2,{yy-20}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')+f'<path d="{d}" fill="none" {O}/>'
    return f'<g transform="translate({x},{y}) rotate({r}) scale({k})">{st}{b}</g>'
def odeng2():
    x=skew(-84,602,-20,'fold',.86)+skew(26,600,17,'fold',.86)+skew(-30,584,-2,'ball',.95)
    x+=steam2(-32,448,.5)
    cup="M-104,664 L-84,820 Q-30,842 30,820 L48,664Z"
    K[0]+=1;g=f'cp{K[0]}'
    # 국물은 꼬치 앞쪽 테두리만
    x+=f'<ellipse cx="-28" cy="664" rx="77" ry="21" fill="#FFFDF6" {S}/><ellipse cx="-28" cy="665" rx="62" ry="13" fill="#D79A45"/><path d="M-74,663 Q-52,655 -30,657" stroke="#F4CB85" stroke-width="5" fill="none" stroke-linecap="round"/>'
    for a,c in((-66,'#EFC583'),(-28,'#F6DDB2'),(8,'#EFC583')):x+=f'<path d="M{a-19},648 V666 Q{a},674 {a+19},666 V648Z" fill="{c}"/><path d="M{a-20},646 V666 Q{a},675 {a+20},666 V646" fill="none" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
    x+=f'<g fill="#7DB35A" stroke="{INK}" stroke-width="3"><circle cx="30" cy="664" r="6"/><circle cx="-48" cy="676" r="5"/><circle cx="-6" cy="676" r="5"/></g>'
    front="M-104,664 L-84,820 Q-30,842 30,820 L48,664 Q46,686 -28,686 Q-102,686 -104,664Z"
    x+=lin(g,'#FFFFFF','#FBF3E0','#DCCFB2')+f'<path d="{front}" fill="url(#{g})"/>'+clip(front,'<path d="M-110,716 Q-28,746 60,716 L56,764 Q-28,792 -104,764Z" fill="#D9493A"/><path d="M-110,726 Q-28,756 60,726" stroke="#F08A78" stroke-width="5" fill="none"/>'+hatch('#B9A985',10,690,40,140,5,.45))+f'<path d="{front}" fill="none" {S}/>'
    x+=f'<g transform="translate(-34,756)"><path d="M-20,-16 H12 Q22,-12 12,-6 H-14 Q-24,0 -14,6 H12 Q22,10 12,16 H-20" fill="none" stroke="#FFFDF6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>'
    return x+HAND(26,8)
def spud(x,y,r,k=1,cut=0):
    d="M-6,-96 C24,-92 46,-52 46,-4 C46,44 28,84 2,94 C-28,86 -48,42 -46,-6 C-44,-54 -30,-90 -6,-96Z"
    K[0]+=1;g=f'sp{K[0]}'
    inn=f'<path d="{d}" fill="url(#{g})"/>'+dab('#5E2238',12,-40,-80,40,80,K[0],(5,15),.45)+dab('#D8879C',5,-34,-80,10,30,K[0]+5,(5,12),.4)+'<path d="M-38,-30 q14,6 24,0M10,-58 q12,6 22,2M14,34 q12,6 24,0M-36,34 q10,6 18,2" fill="none" stroke="#5E2238" stroke-width="4.500" stroke-linecap="round"/>'
    o=grad(g,'#C2647F','#9C405E','#6B2540')+f'<g transform="translate({x},{y}) rotate({r}) scale({k})">{clip(d,inn)}'
    if cut:
        K[0]+=1;h=f'yl{K[0]}';c="M-4,-78 C18,-74 32,-40 32,-2 C32,36 18,66 0,74 C-20,66 -34,34 -32,-4 C-30,-42 -20,-74 -4,-78Z"
        o+=grad(h,'#FFE98F','#FFC636','#EE9A1B')+clip(c,f'<path d="{c}" fill="url(#{h})"/>'+dab('#FFF3B8',7,-24,-60,20,50,K[0],(4,12),.8)+'<path d="M-10,-52 C-18,-20 -8,4 -14,40M10,-44 C18,-12 6,10 14,42" fill="none" stroke="#DE8A12" stroke-width="4.500" stroke-linecap="round" opacity=".8"/>')+f'<path d="{c}" fill="none" stroke="{INK}" stroke-width="5.500" stroke-linejoin="round"/>'
    return o+f'<path d="{d}" fill="none" {O}/></g>'
def goguma2():
    x=steam2(-26,494,.74)+spud(-82,612,-24,.86)+spud(24,612,20,.86)+spud(-30,594,-3,1.02,1)
    d='M-108,654 '+zig(-108,54,650,9,-16)+' L38,824 Q-28,842 -88,826Z'
    x+=bag(d,'M-90,684 L-76,816M28,682 L18,812M-60,828 L-38,796 L-6,804M-96,716 L-70,734 L-88,762',extra='<path d="M-120,706 Q-28,734 66,706 L62,730 Q-28,758 -116,730Z" fill="#5E9A4E"/><path d="M-116,742 Q-28,770 62,742 L61,750 Q-28,778 -115,750Z" fill="#5E9A4E"/>')
    x+=f'<g transform="translate(-28,794) rotate(74) scale(.3)"><path d="M-6,-96 C24,-92 46,-52 46,-4 C46,44 28,84 2,94 C-28,86 -48,42 -46,-6 C-44,-54 -30,-90 -6,-96Z" fill="#9C405E" stroke="{INK}" stroke-width="17"/></g>'
    return x+HAND(24,8)
NEW=[('붕어빵',12,fish2,'#F7A9B3'),('호떡',10,hotteok2,'#F4E04D'),('오뎅',12,odeng2,'#BFE0D3'),('군고구마',10,goguma2,'#A9CBEA')]
if __name__=='__main__':
    h=''
    for n,p,f,c in NEW:
        g=f();h+=f'<section><div class="big" style="--c:{c}">{fig(g)}</div><div class="z" style="--c:{c}">{fig(g).replace("-150 -20 736 900","-135 410 250 440")}</div><h2>{n}<em>당근 {p}</em></h2></section>'
    css='*{box-sizing:border-box;margin:0}body{width:1440px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.big,.z{border:3px solid #111827;border-radius:28px;overflow:hidden;background:linear-gradient(var(--c) 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.z{background:#fff;margin-top:12px}.big svg{width:100%;height:410px;display:block}.z svg{width:100%;height:470px;display:block}h2{font-size:26px;font-weight:900;margin-top:12px;display:flex;align-items:center}h2 em{margin-left:auto;font-style:normal;font-size:17px;font-weight:800;border:2px solid #111827;border-radius:99px;padding:3px 12px;background:#F4E04D}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.35);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='winter-snacks.png',full_page=True);b.close()
