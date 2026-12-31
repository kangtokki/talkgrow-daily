from hip import *
from robe import fluff
import math
FACE=base64.b64encode(open('/home/claude/talkgrow-daily/assets/v2/toki1.webp','rb').read()).decode()
GD,GDS,GDL='#F2BE3E','#D0962A','#FBE08F'
def slacks(b,s,sh=('#3A3D48','#22242C'),stripe=''):
    x=shoes(sh[0],sh[1])+shape(JN,b,s,f'<path d="M212,690V800" stroke="{INK}" stroke-opacity=".5" stroke-width="5"/>'+stripe)
    return x+mir(f'<path d="M118,716 Q112,780 120,846" fill="none" stroke="{INK}" stroke-opacity=".35" stroke-width="5"/>')
def stars(c,P):return ''.join(f'<path transform="translate({x},{y}) scale({k})" d="M0,-12 Q2,-2 12,0 Q2,2 0,12 Q-2,2 -12,0 Q-2,-2 0,-12Z" fill="{c}"/>' for x,y,k in P)
# 1 회사원
def office():
    B,BS='#CFE3F5','#AAC8E3'
    x=slacks('#4A4E5C','#363945')
    x+=shape("M112,535 L110,590 C96,630 80,665 70,700 Q212,734 354,700 C344,665 328,630 314,590 L312,535Z",B,BS,stripes('#B9D4EC',4,20)+chinsh())
    x+=f'<path d="M66,690 Q212,724 358,690 L361,714 Q212,748 63,714Z" fill="#2B2D36" {S}/><rect x="193" y="700" width="38" height="30" rx="6" fill="{GD}" {T}/><path d="M203,715h16" {T}/>'
    x+=f'<path d="M212,590V700" {T}/>'+btn(224,640,r=5)+btn(224,676,r=5)
    x+=mir(shape(SL,B,BS,stripes('#B9D4EC',4,20,rot=32),out=SLO)+f'<path d="M12,622 Q42,650 90,656 L74,688 Q26,680 -8,650Z" fill="#E6F1FA" {S}/><path d="M4,640 Q34,664 80,670" fill="none" {T}/>')
    x+=f'<path d="M150,540 L212,598 L274,540Z" fill="#B7CFE4"/>'
    x+=mir(f'<path d="M118,524 C112,548 112,566 116,582 L162,632 Q190,618 208,594 Q168,574 140,530Z" fill="#F1F7FC" {S}/>')
    return outfit(x)
def lanyard():
    st="M128,505 C136,590 170,640 207,670 M296,505 C288,590 254,640 217,670"
    x=f'<path d="{st}" fill="none" stroke="{INK}" stroke-width="19"/><path d="{st}" fill="none" stroke="#C4F075" stroke-width="10"/>'
    c=f'<rect x="205" y="660" width="14" height="22" rx="4" fill="#C9CFDB" {T}/><rect x="160" y="678" width="104" height="122" rx="13" fill="#FF7A2F" {S}/><rect x="198" y="686" width="28" height="7" rx="3.500" fill="{INK}"/><clipPath id="idc"><rect x="169" y="700" width="86" height="91" rx="7"/></clipPath><rect x="169" y="700" width="86" height="91" rx="7" fill="#F7CBD0"/><g clip-path="url(#idc)"><image href="data:image/webp;base64,{FACE}" x="160.500" y="666" width="103" height="128"/></g><rect x="169" y="700" width="86" height="91" rx="7" fill="none" {T}/>'
    return f'<mask id="lm" maskUnits="userSpaceOnUse" x="-120" y="-60" width="720" height="960"><rect x="-120" y="-60" width="720" height="960" fill="#fff"/><path d="{HEADM}" fill="#000"/></mask><g mask="url(#lm)">{x}{c}</g>'
def ice():
    cupd="M-60,-92 L-46,86 Q-44,96 -34,98 Q0,104 34,98 Q44,96 46,86 L60,-92Z"
    cube=lambda x,y,r,k=1:f'<g transform="translate({x},{y}) rotate({r}) scale({k})"><rect x="-19" y="-18" width="38" height="36" rx="8" fill="#fff" fill-opacity=".62" stroke="#fff" stroke-width="4"/><path d="M-10,-8 L4,-8" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>'
    x=f'<g transform="translate(-14,662) rotate(-4)"><path d="M12,-96 L30,-186" stroke="{INK}" stroke-width="23" stroke-linecap="round"/><path d="M12,-96 L30,-186" stroke="#FF7A2F" stroke-width="12" stroke-linecap="round"/><path d="M12,-100 L29,-182" stroke="#FFB48A" stroke-width="4" stroke-linecap="round" transform="translate(-2,0)"/>'
    x+=f'<clipPath id="cupc"><path d="{cupd}"/></clipPath><g clip-path="url(#cupc)"><path d="{cupd}" fill="#EDF6FA"/><path d="M-70,-64 Q0,-54 70,-64 V110 H-70Z" fill="#7A4A2C"/><path d="M-70,-20 Q-30,-34 0,-18 Q34,-2 70,-20 V110 H-70Z" fill="#57321D"/><path d="M-70,50 Q0,30 70,50 V110 H-70Z" fill="#432414"/>'
    x+=cube(-29,-48,-12)+cube(14,-54,10)+cube(42,-22,24,.86)+cube(-8,-14,-20,.9)+cube(-38,4,14,.72)
    x+='<path d="M-47,-74 L-36,74" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".55"/></g>'
    x+=f'<circle cx="0" cy="42" r="31" fill="#FFFDF6" {T}/><path d="{cupd}" fill="none" {S}/>'
    x+=f'<path d="M-68,-94 Q-68,-106 -56,-106 H56 Q68,-106 68,-94 Q68,-82 56,-82 H-56 Q-68,-82 -68,-94Z" fill="#fff" {S}/><path d="M-48,-106 Q-46,-122 -32,-122 H-2 M26,-122 H34 Q46,-122 48,-106" fill="none" {S}/><path d="M-48,-106 Q-46,-120 -32,-120 H32 Q46,-120 48,-106Z" fill="#fff"/><path d="M-48,-106 Q-46,-122 -32,-122 H32 Q46,-122 48,-106" fill="none" {S}/><path d="M17,-122 L30,-186" stroke="{INK}" stroke-width="23"/><path d="M15,-114 L30,-186" stroke="#FF7A2F" stroke-width="12" stroke-linecap="round"/></g>'
    x+=f'<g transform="translate(-12,704)">{carrot(1,0,.6,10)}</g>'
    x+=''.join(f'<path transform="translate({a},{b}) scale({k})" d="M0,-9 Q8,2 0,7 Q-8,2 0,-9Z" fill="#fff" stroke="#8FC1DD" stroke-width="3"/>' for a,b,k in((-58,700,1),(-49,730,.8),(24,728,.9)))
    return x+f'<g transform="translate(16,6)">{paw()}</g>'
# 2 겨울 패딩
def puffer(c=('#FF7A2F','#D95C17','#FFA266')):
    b,s,l=c
    x=slacks('#4A4E5C','#363945',('#C98B55','#8A5A33'))
    body="M106,530 C80,560 74,590 72,606 C52,620 50,648 58,662 C42,676 40,712 54,730 Q212,768 370,730 C384,712 382,676 366,662 C374,648 372,620 352,606 C350,590 344,560 318,530Z"
    q=''.join(f'<path d="M40,{y-14} Q212,{y+26} 384,{y-14}" fill="none" stroke="{l}" stroke-width="13" stroke-linecap="round" transform="translate(0,17)" opacity=".75"/>' for y in(560,612,668))
    x+=shape(body,b,s,q+chinsh())
    x+=''.join(f'<path d="M{a},{y} Q212,{y+38} {424-a},{y}" fill="none" {T}/>' for a,y in((74,604),(58,660)))
    x+=f'<path d="M212,560V746" stroke="{INK}" stroke-width="17"/><path d="M212,560V742" stroke="#E3E7EE" stroke-width="8"/><path d="M212,566V742" stroke="{INK}" stroke-width="8" stroke-dasharray="2.500 5.500"/>'
    x+=mir(f'<path d="M96,690 L126,716" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
    slv="M126,532 C84,544 58,560 46,574 C22,582 6,602 4,616 C-18,626 -34,650 -28,664 Q8,704 72,708 C98,696 100,672 98,660 C112,646 112,612 112,590Z"
    x+=mir(shape(slv,b,s,f'<path d="M58,582 Q84,612 112,616M16,624 Q48,656 96,662" fill="none" stroke="{l}" stroke-width="12" stroke-linecap="round" opacity=".75"/>',out=slv[:-1])+f'<path d="M46,574 Q74,606 112,610M4,616 Q40,652 98,660" fill="none" {T}/>')
    # 높은 목깃 두 단
    x+=shape("M84,520 C62,560 92,618 150,630 Q212,642 274,630 C332,618 362,560 340,520Z",b,s,f'<path d="M100,578 Q212,632 324,578" fill="none" stroke="{l}" stroke-width="11" opacity=".8"/>')
    x+=f'<path d="M212,560V640" stroke="{INK}" stroke-width="9"/><rect x="202" y="626" width="20" height="30" rx="7" fill="#E3E7EE" {T}/>'
    x+=f'<g transform="translate(288,694)"><rect x="-26" y="-11" width="52" height="23" rx="5" fill="#FFFDF6" {T}/>{tx("TALKY",0,6,13,INK)}</g>'
    return outfit(x)
def muffs():
    d="M20,392 C26,290 104,226 212,222 C320,226 398,290 404,392"
    x=f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="31"/><path d="{d}" fill="none" stroke="#FFFDF6" stroke-width="14"/>'
    def one(cx):
        P=[(cx+34*math.cos(i*math.pi/6),412+42*math.sin(i*math.pi/6)) for i in range(12)]
        g=lambda k,c:''.join(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="{17+k}" fill="{c}"/>' for a,b in P)+f'<ellipse cx="{cx}" cy="412" rx="{38+k}" ry="{46+k}" fill="{c}"/>'
        return g(8,INK)+g(0,'#F7A9B3')+f'<g fill="none" stroke="#E07F8D" stroke-width="4.500" stroke-linecap="round"><path d="M{cx-20},388q8,8 16,0M{cx+4},404q8,8 16,0M{cx-24},424q8,8 16,0M{cx},442q8,8 16,0"/></g>'
    return x+one(2)+one(422)
def fish():
    F,L='#DD9A50','#9A5B22'
    # 하나는 꼬리가 위로, 하나는 옆얼굴이 위로
    tail=f'<g transform="translate(-44,590) rotate(-14)"><path d="M-30,70 C-40,34 -26,6 -12,-8 C-30,-20 -44,-44 -40,-62 Q-18,-62 0,-42 Q18,-62 40,-62 C44,-44 30,-20 12,-8 C26,6 40,34 30,70Z" fill="{F}" {S}/><path d="M-24,-46 L-8,-22M24,-46 L8,-22M0,-34V-18" fill="none" stroke="{L}" stroke-width="5" stroke-linecap="round"/><path d="M-20,18 Q-10,30 0,18 Q10,30 20,18M-28,42 Q-14,54 0,42 Q14,54 28,42" fill="none" stroke="{L}" stroke-width="5" stroke-linecap="round"/></g>'
    head=f'<g transform="translate(22,590) rotate(14)"><path d="M34,2 Q58,10 56,36 Q42,38 30,30Z" fill="{F}" {S}/><path d="M-34,74 C-42,30 -36,-20 -14,-52 Q-10,-66 2,-60 Q8,-72 18,-58 C40,-28 42,30 34,74Z" fill="{F}" {S}/><circle cx="-8" cy="-22" r="10" fill="#FFF3DC" {T}/><circle cx="-8" cy="-22" r="4"/><path d="M-32,6 Q0,24 34,2" fill="none" {T}/><path d="M-26,32 Q-13,44 0,32 Q13,44 26,32" fill="none" stroke="{L}" stroke-width="5" stroke-linecap="round"/></g>'
    return tail+head+f'<path d="M-76,644 L-60,628 L-44,644 L-28,628 L-12,644 L4,628 L20,644 L36,628 L56,644 L42,792 Q-10,806 -62,792Z" fill="#F1E3C4" {S}/><path d="M-60,660 L-50,780" stroke="#CDB98F" stroke-width="6" stroke-linecap="round"/>'+tx('붕어빵',-12,746,30,'#C2452F','style="font-family:\'Black Han Sans\'"')+f'<g transform="translate(18,6)">{paw()}</g>'
# 3 골든 스피커
def gold():
    x=slacks('#33353F','#22242C',('#2B2D36','#111827'),mir(f'<path d="M66,690 Q42,780 52,840" fill="none" stroke="{GD}" stroke-width="10"/>'))
    x+=shape(torso(712),'#FFFDF6','#E2DDCD',chinsh())+f'<path d="M212,600V726" {T}/>'+''.join(btn(212,y,INK,4) for y in(642,676))
    ov="M108,530 L108,590 C84,634 66,684 58,744 Q120,772 196,756 L200,690 L150,560Z"
    sp=stars('#FFF6D2',((90,650,1.5),(130,700,1.1),(84,720,1),(150,734,1.2),(112,612,1),(168,712,.8)))
    x+=mir(shape(ov,GD,GDS,sp)+f'<path d="M84,704 L134,712" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
    x+=mir(shape(SLB,GD,GDS,stars('#FFF6D2',((40,624,1.3),(70,656,1.1),(88,590,1),(14,656,.9))),out=SLBO)+f'<path d="M-14,636 Q24,676 82,684 L72,706 Q8,700 -24,656Z" fill="#2B2D36" {S}/>')
    x+=mir(f'<path d="M116,532 L150,556 L200,692 L150,664 L158,640 L122,632 Q104,580 116,532Z" fill="#2B2D36" {S}/>')
    x+=f'<path d="M212,598 L164,574 Q158,600 164,628ZM212,598 L260,574 Q266,600 260,628Z" fill="#E8505B" {S}/><rect x="198" y="584" width="28" height="30" rx="9" fill="#E8505B" {S}/>'
    x+=f'<g transform="translate(306,668)"><circle r="19" fill="#FFFDF6" {T}/>{tx("30",0,7,20,INK)}</g>'
    return outfit(x)
def shades():
    st=lambda cx,r:'M'+' L'.join(f'{cx+(56 if i%2==0 else 29)*math.sin(i*math.pi/5+r):.1f},{290-(56 if i%2==0 else 29)*math.cos(i*math.pi/5+r):.1f}' for i in range(10))+'Z'
    x=f'<path d="M184,284 Q212,268 240,284" fill="none" stroke="{INK}" stroke-width="24"/><path d="M184,284 Q212,268 240,284" fill="none" stroke="{GD}" stroke-width="9"/>'
    for cx,r in((140,-.12),(284,.12)):x+=f'<path d="{st(cx,r)}" fill="#2B2D36" stroke="{INK}" stroke-width="27" stroke-linejoin="round"/><path d="{st(cx,r)}" fill="#3C3F4A" stroke="{GD}" stroke-width="11" stroke-linejoin="round"/><path d="M{cx-14},300 L{cx+8},272" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>'
    return x
def mic():
    return f'<g transform="translate(14,690) rotate(-14)"><path d="M-17,-60 H17 L11,92 Q0,100 -11,92Z" fill="{GD}" {S}/><path d="M-6,-44 L-3,76" stroke="{GDL}" stroke-width="7" stroke-linecap="round"/><rect x="-25" y="-78" width="50" height="24" rx="8" fill="#2B2D36" {S}/><circle cy="-116" r="46" fill="{GD}" {S}/><clipPath id="mc"><circle cy="-116" r="42"/></clipPath><g clip-path="url(#mc)" stroke="{GDS}" stroke-width="4" fill="none">'+''.join(f'<path d="M{-90+i*16},-166 L{-10+i*16},-66M{90-i*16},-166 L{10-i*16},-66"/>' for i in range(0,9))+f'</g><path d="M-50,-116H50" stroke="{INK}" stroke-width="8"/><path d="M-26,-138 Q-16,-152 0,-154" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/></g>'+paw()
# 4 당근 임금님
def capeback():
    return shape("M112,540 C20,600 -40,730 -58,826 Q212,884 482,826 C464,730 404,600 312,540Z",'#C93B44','#9E2A35',mir('<path d="M60,620 Q10,720 6,840" fill="none" stroke="#8E2230" stroke-width="6"/>'))+f'<path d="M-56,812 Q212,868 480,812" fill="none" stroke="{INK}" stroke-width="42" stroke-linecap="round"/><path d="M-56,812 Q212,868 480,812" fill="none" stroke="#FFFDF6" stroke-width="26" stroke-linecap="round"/>'+''.join(f'<path d="M{a},{828+14*(1-((a-212)/270)**2):.0f}v8" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>' for a in(-30,10,48,376,414,454))
BM='<mask id="km" maskUnits="userSpaceOnUse" x="-150" y="-60" width="780" height="960"><rect x="-150" y="-60" width="780" height="960" fill="#fff"/><filter id="kk"><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><image href="data:image/webp;base64,'+b64+'" width="436" height="854" filter="url(#kk)"/></mask>'
def royal():
    x=slacks('#FFFDF6','#E2DDCD',('#C98B55','#8A5A33'))
    x+=shape(torso(726,4),'#3E6FB5','#2F568F',chinsh())+f'<path d="M212,600V744" stroke="{GD}" stroke-width="14"/><path d="M203,600V744M221,600V744" {T}/>'
    x+=''.join(f'<path d="M168,{y} H256" stroke="{INK}" stroke-width="17" stroke-linecap="round"/><path d="M168,{y} H256" stroke="{GD}" stroke-width="7" stroke-linecap="round"/>' for y in(672,708))
    x+=mir(shape(SL,'#3E6FB5','#2F568F','',out=SLO)+f'<path d="M6,631 Q38,657 84,664 L72,686 Q28,678 -5,648Z" fill="{GD}" {T}/>')
    P=[(x0,574+58*(1-((x0-212)/136)**2)) for x0 in range(84,341,32)]
    x+=fluff(P,30,'#FFFDF6','#CFC8B6')+''.join(f'<path d="M{a},{b}v10" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>' for a,b in((118,612),(160,634),(264,634),(306,612)))
    x+=f'<circle cx="212" cy="636" r="19" fill="{GD}" {S}/><circle cx="212" cy="636" r="8" fill="#E8505B" {T}/>'
    return BM+f'<g mask="url(#km)">{capeback()}</g>'+outfit(x)
def crown():
    x=shape("M92,274 L74,138 L146,190 L212,104 L278,190 L350,138 L332,274 Q212,232 92,274Z",GD,GDS,f'<path d="M104,240 Q212,198 320,240" fill="none" stroke="{GDL}" stroke-width="9"/>')
    x+=''.join(f'<circle cx="{a}" cy="{b}" r="15" fill="{c}" {S}/>' for a,b,c in((74,134,'#F7A9B3'),(350,134,'#F7A9B3')))+carrot(212,104,.95,0)
    return x+f'<path d="M88,288 L84,252 Q212,206 340,252 L336,288 Q212,244 88,288Z" fill="#C93B44" {S}/>'+''.join(f'<circle cx="{a}" cy="{b}" r="8" fill="#FFFDF6" {T}/>' for a,b in((124,256),(168,243),(212,239),(256,243),(300,256)))
def scepter():
    return f'<path d="M30,846 L18,566" stroke="{INK}" stroke-width="27" stroke-linecap="round"/><path d="M30,846 L18,566" stroke="{GD}" stroke-width="12" stroke-linecap="round"/><circle cx="17" cy="568" r="19" fill="#C93B44" {S}/>'+carrot(14,514,1.35,180).replace('rotate(180)','rotate(0)')+paw()
# 5 30일 챔피언
def champ():
    B,BS='#FFFDF6','#DEDACE'
    x=slacks('#364B78','#283A60',('#FFFDF6','#DDE1E8'),mir('<path d="M74,690 Q52,780 60,840" fill="none" stroke="#FFFDF6" stroke-width="6"/><path d="M88,690 Q66,780 74,840" fill="none" stroke="#FFFDF6" stroke-width="6"/>'))
    x+=shape("M108,530 L108,590 C84,630 66,680 62,730 Q212,764 362,730 C358,680 340,630 316,590 L316,530Z",'#364B78','#283A60',chinsh())
    x+=f'<path d="M212,560V700" stroke="{INK}" stroke-width="15"/><path d="M212,560V700" stroke="#C4F075" stroke-width="6"/>'
    x+=mir(shape(SL,B,BS,'<g stroke="#364B78" stroke-width="9" fill="none"><path d="M118,546 Q44,592 4,640M128,566 Q58,606 22,654"/></g>',out=SLO)+f'<path d="M6,631 Q38,657 84,664 L72,686 Q28,678 -5,648Z" fill="#364B78" {T}/>')
    x+=mir(f'<path d="M96,522 C78,556 98,592 150,606 L212,616 V560Z" fill="{B}" {S}/><path d="M112,570 Q150,592 208,598" fill="none" stroke="#364B78" stroke-width="7"/>')
    x+=f'<path d="M54,672 Q212,712 370,672 L374,732 Q212,772 50,732Z" fill="#2B2D36" {S}/>'+mir(f'<path d="M70,688 L132,702 L130,748 L68,736Z" fill="{GD}" {S}/><circle cx="100" cy="718" r="9" fill="#E8505B" {T}/>')
    x+=f'<path d="M212,646 Q236,664 266,662 Q290,690 280,724 Q262,762 212,782 Q162,762 144,724 Q134,690 158,662 Q188,664 212,646Z" fill="{GD}" {S}/><circle cx="212" cy="712" r="45" fill="{GDL}" {T}/>'+tx('30',212,724,46,INK)+tx('DAYS',212,743,14,INK)
    return outfit(x)
def hband():
    return shape("M58,318 Q56,282 74,268 Q212,212 350,268 Q368,282 366,318 Q212,254 58,318Z",'#C4F075','#9CCB4C',f'<path d="M60,302 Q212,238 364,302" fill="none" stroke="#fff" stroke-width="8" opacity=".9"/>')+f'<g transform="translate(212,262)">{tx("30",0,8,27,INK)}</g>'
def cup():
    return f'<g transform="translate(-16,672)">{"".join(carrot(a,b,.95,r) for a,b,r in((-30,-92,-24),(30,-92,24),(0,-106,0)))}'+mir('').replace('424','0')+f'<path d="M-54,-60 Q-104,-62 -96,-20 Q-88,14 -40,14M54,-60 Q104,-62 96,-20 Q88,14 40,14" fill="none" stroke="{INK}" stroke-width="29"/><path d="M-54,-60 Q-104,-62 -96,-20 Q-88,14 -40,14M54,-60 Q104,-62 96,-20 Q88,14 40,14" fill="none" stroke="{GD}" stroke-width="12"/><path d="M-64,-84 H64 Q64,10 16,34 L18,74 H-18 L-16,34 Q-64,10 -64,-84Z" fill="{GD}" {S}/><path d="M-42,-66 Q-42,-20 -24,4" fill="none" stroke="{GDL}" stroke-width="11" stroke-linecap="round"/><rect x="-46" y="70" width="92" height="38" rx="7" fill="#2B2D36" {S}/>'+tx('1 min',0,96,20,'#C4F075')+'</g>'+f'<g transform="translate(18,10)">{paw()}</g>'
L=[('1','회사원 토키','샵','셔츠, 사원증, 아이스 아메리카노','#BFE0D3',[('셔츠 + 슬랙스',office()),('사원증',lanyard()),('아아',ice())]),
('2','겨울 패딩','샵','숏패딩, 귀마개, 붕어빵','#A9CBEA',[('귀마개',muffs()),('숏패딩',puffer()),('붕어빵',fish())]),
('A','골든 스피커','30일 보상','금빛 재킷, 별 선글라스, 금마이크','#F7A9B3',[('별 선글라스',shades()),('금빛 재킷',gold()),('금마이크',mic())]),
('B','당근 임금님','30일 보상','당근 왕관, 망토, 당근 지팡이','#C4F075',[('당근 왕관',crown()),('망토',royal()),('지팡이',scepter())]),
('C','30일 챔피언','30일 보상','챔피언 벨트, 머리띠, 당근 트로피','#F4E04D',[('머리띠',hband()),('챔피언 벨트',champ()),('트로피',cup())])]
if __name__=='__main__':
    order=lambda ps:''.join(g for _,g in ps)
    h=''.join(f'<section class="{"w" if i<2 else ""}"><div class="big" style="--c:{c}"><em class="{"g" if t!="샵" else ""}">{t}</em>{fig(order(ps))}</div><h2><i>{k}</i>{n}</h2><p>{d}</p><div class="r">'+''.join(f'<div class="s">{fig(g)}<b>{m}</b></div>' for m,g in ps)+'</div></section>' for i,(k,n,t,d,c,ps) in enumerate(L))
    fk="@font-face{font-family:'Black Han Sans';src:url(file:///home/claude/npm/node_modules/@fontsource/black-han-sans/files/%s)}"
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}*{box-sizing:border-box;margin:0}body{width:1440px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(6,1fr);gap:34px 24px}section{grid-column:span 2}.w{grid-column:span 3}.big{position:relative;border:3px solid #111827;border-radius:32px;overflow:hidden;background:linear-gradient(var(--c) 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.big svg{width:100%;height:540px;display:block}.w .big svg{height:620px}.big em{position:absolute;right:16px;top:14px;font-style:normal;font-weight:800;font-size:19px;background:#fff;border:2.500px solid #111827;border-radius:99px;padding:3px 15px;z-index:2}.big .g{background:#111827;color:#F4E04D}h2{font-size:30px;font-weight:900;margin-top:16px;display:flex;gap:11px;align-items:center}h2 i{font-style:normal;background:#111827;color:#fff;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px}p{font-size:19px;margin:4px 0 14px}.r{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.s{background:#fff;border:2px solid #111827;border-radius:18px;padding:8px 2px 10px;text-align:center;font-size:16px}.s svg{width:100%;height:170px;display:block}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.35);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='new-costumes.png',full_page=True);b.close()
