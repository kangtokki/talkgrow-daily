from new5 import *
steam=lambda x,y,k=1:f'<g transform="translate({x},{y}) scale({k})">'+''.join(f'<path d="M{a},0q-12,-14 0,-28q12,-14 0,-28" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>' for c,w in((INK,17),('#fff',7)) for a in(-16,16))+'</g>'
def hotteok():
    # 종이컵에 접어 꽂은 호떡. 한 입 베어 문 자리에서 꿀이 흐른다
    x=steam(-20,560,.9)
    x+=f'<g transform="translate(-14,640) rotate(-8)"><path d="M-66,-8 C-70,-52 -36,-82 4,-80 C14,-80 18,-70 26,-68 C34,-66 34,-54 44,-54 C54,-54 52,-42 60,-38 C70,-26 68,-8 62,8 C50,40 -50,44 -66,-8Z" fill="#E3A552" {S}/><path d="M-50,-16 C-50,-44 -28,-64 0,-64" fill="none" stroke="#F6CE8B" stroke-width="10" stroke-linecap="round"/><g fill="#B8742C"><ellipse cx="-26" cy="-26" rx="13" ry="9" transform="rotate(-20 -26 -26)"/><ellipse cx="6" cy="-36" rx="9" ry="6"/><ellipse cx="-4" cy="-8" rx="11" ry="7"/></g><path d="M6,-79 C14,-80 18,-70 26,-68 C34,-66 34,-54 44,-54 C54,-54 52,-42 60,-38 C50,-34 46,-40 38,-42 C30,-44 30,-54 20,-56 C10,-60 8,-70 6,-79Z" fill="#6B3315" {T}/><path d="M42,-44 Q46,-18 40,-8 Q34,-18 36,-42Z" fill="#8A4519" stroke="{INK}" stroke-width="4"/></g>'
    x+=f'<g transform="translate(-14,712) rotate(-4)"><path d="M-64,-66 L-46,78 Q0,92 46,78 L64,-66 Q0,-44 -64,-66Z" fill="#FFFDF6" {S}/><path d="M-58,-22 Q0,-2 58,-22 L55,4 Q0,24 -55,4Z" fill="#E8505B"/><path d="M-64,-66 L-46,78 Q0,92 46,78 L64,-66 Q0,-44 -64,-66Z" fill="none" {S}/></g>'+tx('호떡',-12,766,33,'#C2452F','style="font-family:\'Black Han Sans\'"')
    return x+f'<g transform="translate(18,6)">{paw()}</g>'
def odeng():
    # 종이컵 국물 + 꼬불꼬불 접어 꽂은 어묵 꼬치
    x=f'<g transform="translate(-30,628) rotate(-10)"><path d="M0,-150 V90" stroke="{INK}" stroke-width="17" stroke-linecap="round"/><path d="M0,-150 V90" stroke="#E2BE82" stroke-width="7" stroke-linecap="round"/><path d="M-32,-112 C-42,-126 -28,-138 -14,-134 H22 C44,-134 46,-104 24,-102 C46,-100 46,-70 24,-68 C46,-66 46,-36 24,-34 C44,-32 44,-4 22,-2 H-24 C-44,-4 -44,-32 -24,-34 C-46,-36 -46,-66 -24,-68 C-44,-70 -44,-98 -32,-112Z" fill="#EFC98C" {S}/><path d="M-26,-102 H24M-24,-68 H26M-26,-34 H24" fill="none" {T}/><path d="M-20,-120 H10M-22,-86 H6M-22,-52 H6M-20,-18 H4" stroke="#FBE6BE" stroke-width="8" stroke-linecap="round"/><g fill="#C98B45"><circle cx="18" cy="-118" r="4"/><circle cx="14" cy="-84" r="4"/><circle cx="20" cy="-50" r="4"/></g></g>'
    x+=steam(34,574,.7)
    x+=f'<g transform="translate(-10,712)"><path d="M-64,-72 L-48,76 Q0,90 48,76 L64,-72Z" fill="#FFFDF6" {S}/><path d="M-60,-34 L-55,10 Q0,24 55,10 L60,-34 Q0,-20 -60,-34Z" fill="#3E78C9"/><path d="M-64,-72 L-48,76 Q0,90 48,76 L64,-72" fill="none" {S}/><ellipse cy="-72" rx="66" ry="19" fill="#FFFDF6" {S}/><ellipse cy="-71" rx="52" ry="11" fill="#D9A04C"/><g fill="#6FAE4E" stroke="{INK}" stroke-width="3"><circle cx="26" cy="-70" r="6"/><circle cx="38" cy="-74" r="5"/></g></g>'
    x+=f'<g transform="translate(-30,628) rotate(-10)"><path d="M-24,-8 H22" stroke="#EFC98C" stroke-width="10"/><path d="M-2,-2 V18" stroke="{INK}" stroke-width="17"/><path d="M-2,-4 V20" stroke="#E2BE82" stroke-width="7"/></g>'
    return x+tx('오뎅',-10,770,34,'#C2452F','style="font-family:\'Black Han Sans\'"')+f'<g transform="translate(20,6)">{paw()}</g>'
def goguma():
    # 반으로 벌어진 군고구마 + 신문지
    x=steam(-14,560,1)
    x+=f'<g transform="translate(-16,652) rotate(-10)"><path d="M-44,96 C-74,40 -66,-44 -24,-78 C-8,-92 14,-92 28,-76 C66,-40 70,42 42,96Z" fill="#8E3F5B" {S}/><path d="M-30,96 C-54,40 -46,-34 -16,-62 C-4,-72 12,-72 22,-60 C50,-30 52,42 28,96Z" fill="#FFC83D" {T}/><path d="M-20,90 C-36,40 -30,-20 -10,-44" fill="none" stroke="#FFE595" stroke-width="13" stroke-linecap="round"/><path d="M14,-34 Q24,-4 20,30M-2,4 Q4,24 0,50" fill="none" stroke="#E59A1C" stroke-width="6" stroke-linecap="round"/><path d="M-58,-16 q8,6 6,16M56,-22 q-8,6 -6,16" fill="none" stroke="#6A2B42" stroke-width="6" stroke-linecap="round"/></g>'
    p="M-84,672 L-50,694 L-16,676 L20,698 L58,674 L44,788 Q-14,808 -66,790Z"
    x+=shape(p,'#E9E3D2','#CFC7B2',''.join(f'<path d="M{a},{b} h{w}" stroke="#8E8878" stroke-width="5" stroke-linecap="round"/>' for a,b,w in((-66,720,30),(-26,720,34),(18,720,24),(-64,772,40),(-14,776,44))),dx=-7,dy=-5)
    return x+tx('군고구마',-14,756,27,'#C2452F','style="font-family:\'Black Han Sans\'"')+f'<g transform="translate(18,8)">{paw()}</g>'
# 숏패딩 두 느낌 (상표나 특정 제품의 배색은 쓰지 않는다)
def outdoor():
    b,s,l='#3F7A5C','#2C5C44','#6BA585';k,ks,kl='#F3E7C9','#D8C9A2','#FFFDF0'
    x=slacks('#4A4E5C','#363945',('#C98B55','#8A5A33'))
    body="M106,530 C78,560 70,590 68,612 C50,626 46,660 56,676 C40,690 40,716 52,732 Q212,770 372,732 C384,716 384,690 368,676 C378,660 374,626 356,612 C354,590 346,560 318,530Z"
    x+=shape(body,b,s,f'<path d="M20,664 Q212,722 404,664 V790 H20Z" fill="{k}"/><path d="M40,560 Q212,616 384,560M44,628 Q212,682 380,628" fill="none" stroke="{l}" stroke-width="14"/><path d="M50,712 Q212,756 374,712" fill="none" stroke="{ks}" stroke-width="12"/>'+chinsh())
    x+=f'<path d="M66,610 Q212,656 358,610M54,674 Q212,722 370,674" fill="none" {T}/>'
    x+=f'<path d="M212,560V752" stroke="{INK}" stroke-width="17"/><path d="M212,560V748" stroke="#FF7A2F" stroke-width="8"/><path d="M212,566V748" stroke="{INK}" stroke-width="8" stroke-dasharray="2.500 5.500"/>'
    x+=f'<path d="M262,634 L322,622" stroke="{INK}" stroke-width="15" stroke-linecap="round"/><path d="M262,634 L322,622" stroke="#FF7A2F" stroke-width="6" stroke-linecap="round"/><path d="M322,622 l7,22" stroke="#FF7A2F" stroke-width="9" stroke-linecap="round"/>'
    slv="M126,532 C78,546 50,564 38,580 C14,590 0,612 -2,626 C-24,636 -38,656 -32,668 Q6,710 72,712 C100,700 102,674 100,662 C114,646 112,612 112,590Z"
    x+=mir(shape(slv,b,s,f'<path d="M-60,610 L110,664 L90,730 L-60,700Z" fill="{k}"/><path d="M50,590 Q82,618 112,622" fill="none" stroke="{l}" stroke-width="13" stroke-linecap="round"/>',out=slv[:-1])+f'<path d="M38,580 Q70,612 112,616M-2,626 Q40,658 100,664" fill="none" {T}/>')
    x+=shape("M80,518 C58,560 90,622 150,634 Q212,646 274,634 C334,622 366,560 344,518Z",k,ks,f'<path d="M98,582 Q212,636 326,582" fill="none" stroke="{kl}" stroke-width="11"/>')
    x+=mir(f'<path d="M168,612 q-10,22 -4,44" fill="none" stroke="{INK}" stroke-width="13" stroke-linecap="round"/><path d="M168,612 q-10,22 -4,44" fill="none" stroke="#FF7A2F" stroke-width="5" stroke-linecap="round"/><circle cx="164" cy="660" r="8" fill="{INK}"/>')
    x+=f'<path d="M212,560V644" stroke="{INK}" stroke-width="9"/><rect x="202" y="630" width="20" height="30" rx="7" fill="#E3E7EE" {T}/>'
    return outfit(x)
GC2={'네이비':('#33364A','#1D1F2C','#8C93B8',0),'블랙':('#26272D','#0F1014','#80838F',0),'버건디':('#8E2438','#5F1423','#D9798B',0),'실버':('#BCC3D0','#8D95A6','#EEF1F6',1),'크림':('#F3EAD6','#D3C6A8','#FFFFFF',1),'핑크':('#F08FA3','#C9607A','#FFD0DA',1)}
def glossy(c='네이비'):
    b,s,l,dk=GC2[c]
    x=slacks('#4A4E5C','#363945',('#FFFDF6','#DDE1E8')) if dk else slacks('#D9CBB2','#B9A98C',('#FFFDF6','#DDE1E8'))
    body="M110,530 C92,548 86,566 86,574 C70,582 68,598 74,608 C58,616 56,634 64,644 C48,654 48,674 58,684 C44,696 46,716 58,724 Q212,760 366,724 C378,716 380,696 366,684 C376,674 376,654 360,644 C368,634 366,616 350,608 C356,598 354,582 338,574 C338,566 332,548 314,530Z"
    ys=(574,609,645,685)
    gl=''.join(f'<path d="M{a},{y+13} Q{a+36},{y+27} {a+74},{y+32}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".92"/><path d="M{a+176},{y+31} Q{a+214},{y+26} {a+246},{y+14}" fill="none" stroke="{l}" stroke-width="8" stroke-linecap="round"/>' for a,y in((96,574),(86,609),(78,645),(72,685)))
    x+=shape(body,b,s,gl+chinsh())
    x+=''.join(f'<path d="M{a},{y} Q212,{y+36} {424-a},{y}" fill="none" {T}/>' for a,y in zip((86,74,64,58),ys))
    x+=f'<path d="M212,560V742" stroke="{INK}" stroke-width="17"/><path d="M212,560V738" stroke="#F2BE3E" stroke-width="8"/><path d="M212,566V738" stroke="{INK}" stroke-width="8" stroke-dasharray="2.500 5.500"/>'
    slv="M128,532 C96,538 76,550 66,562 C46,566 32,580 30,592 C10,598 -4,614 -6,626 C-24,634 -36,652 -30,664 Q8,702 72,706 C92,698 98,684 96,672 C106,660 108,646 106,636 C114,622 112,606 112,590Z"
    x+=mir(shape(slv,b,s,'<path d="M66,574 Q84,592 104,598M30,604 Q56,630 88,638M-4,638 Q34,668 74,674" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".88"/>',out=slv[:-1])+f'<path d="M66,562 Q88,586 112,592M30,592 Q62,626 106,634M-6,626 Q36,664 96,672" fill="none" {T}/>')
    x+=shape("M88,516 C70,552 92,606 146,620 Q212,634 278,620 C332,606 354,552 336,516Z",b,s,f'<path d="M108,566 Q134,592 172,602" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".92"/><path d="M250,602 Q288,594 316,568" fill="none" stroke="{l}" stroke-width="9" stroke-linecap="round"/>')
    x+=f'<path d="M212,560V628" stroke="{INK}" stroke-width="9"/><rect x="202" y="616" width="20" height="30" rx="7" fill="#F2BE3E" {T}/>'
    x+=f'<circle cx="292" cy="664" r="23" fill="{"#FFFDF6" if c in("핑크","버건디") else "#F7A9B3"}" {T}/>'+carrot(292,664,.42,10)
    return outfit(x)
if __name__=='__main__':
    P=[('A','아웃도어 느낌','도톰한 칸, 투톤 배색, 주황 지퍼','#F4E04D',outdoor()),('B','유광 명품 느낌','얇고 촘촘한 칸, 번쩍이는 광택, 금색 지퍼','#A9CBEA',glossy())]
    Q=[('붕어빵',12,fish(),'#F7A9B3'),('호떡',10,hotteok(),'#BFE0D3'),('오뎅',12,odeng(),'#F4E04D'),('군고구마',10,goguma(),'#C4F075')]
    h=''.join(f'<section class="w"><div class="big" style="--c:{c}">{fig(muffs(),g)}</div><h2><i>{k}</i>{n}</h2><p>{d}</p></section>' for k,n,d,c,g in P)
    h+=''.join(f'<section class="q"><div class="big" style="--c:{c}">{fig(g)}</div><h2>{n}<em>당근 {p}</em></h2></section>' for n,p,g,c in Q)
    KO="@font-face{font-family:'Black Han Sans';src:url(file://%s)}"%__import__('glob').glob('/home/claude/npm/node_modules/@fontsource/black-han-sans/files/*korean-400-normal.woff2')[0]
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}'+KO+'*{box-sizing:border-box;margin:0}body{width:1440px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(4,1fr);gap:30px 20px}.w{grid-column:span 2}.big{border:3px solid #111827;border-radius:30px;overflow:hidden;background:linear-gradient(var(--c) 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.w svg{width:100%;height:640px;display:block}.q svg{width:100%;height:410px;display:block}h2{font-size:30px;font-weight:900;margin-top:14px;display:flex;gap:11px;align-items:center}.q h2{font-size:25px}h2 i{font-style:normal;background:#111827;color:#fff;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px}h2 em{margin-left:auto;font-style:normal;font-size:17px;font-weight:800;border:2px solid #111827;border-radius:99px;padding:3px 12px;background:#F4E04D}p{font-size:19px;margin-top:4px}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.35);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='winter-puffer-snacks.png',full_page=True);b.close()
