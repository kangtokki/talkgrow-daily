import base64,sys
from playwright.sync_api import sync_playwright
INK='#141414'
S=f'stroke="{INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"'
T=f'stroke="{INK}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"'
def mir(x):return f'{x}<g transform="translate(424,0) scale(-1,1)">{x}</g>'
SL="M122,540 C66,570 12,618 -5,648 Q28,678 72,686 C88,666 96,640 112,590 Z"
SLO="M122,540 C66,570 12,618 -5,648 Q28,678 72,686 C88,666 96,640 112,590"
SHORT="M122,540 C76,564 38,596 14,628 Q46,654 92,660 L112,590 Z"
SHORTO="M122,540 C76,564 38,596 14,628 Q46,654 92,660 L112,590"
def torso(h=716,w=0):
    return f"M112,535 L110,590 C96,630 {84-w},665 {76-w},{h-6} Q212,{h+26} {348+w},{h-6} C{340+w},665 328,630 314,590 L312,535 Z"
PANT="M74,672 C70,730 74,775 88,818 Q138,832 194,820 L200,794 Q212,784 224,794 L230,820 Q286,832 336,818 C350,775 354,730 350,672 Z"
CHIN="M112,543 Q132,551 150,555 Q212,574 274,555 Q292,551 312,543"
HEADM="M0,470 C40,530 90,546 112,543 Q132,551 150,555 Q212,574 274,555 Q292,551 312,543 C340,546 384,530 424,470 L424,150 L0,150 Z"
n=0
def shape(d,base,shade,pat='',stroke=None,dx=-12,dy=-7,out=None):
    global n;n+=1;i=f'c{n}'
    return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})"><path d="{d}" fill="{shade}"/><path d="{d}" fill="{base}" transform="translate({dx},{dy})"/>{pat}</g><path d="{out or d}" fill="none" {S}/>'
def chinsh():return f'<path d="M112,556 Q212,592 312,556" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="26"/>'
def outfit(x):
    return f'<mask id="hm" maskUnits="userSpaceOnUse" x="-120" y="-120" width="700" height="1100"><rect x="-120" y="-120" width="700" height="1100" fill="#fff"/><path d="{HEADM}" fill="#000"/></mask><g mask="url(#hm)">{x}</g><path d="{CHIN}" fill="none" {S}/>'
def stripes(c,w=9,gap=24,rot=0,x0=-40,x1=480):
    return f'<g transform="rotate({rot} 212 650)">'+''.join(f'<rect x="{x}" y="480" width="{w}" height="420" fill="{c}"/>' for x in range(x0,x1,gap))+'</g>'
def carrot(x,y,s=1,r=0,ink=True):
    k=T if ink else ''
    return f'<g transform="translate({x},{y}) rotate({r}) scale({s})"><path d="M-3,-14 Q-20,-34 -12,-40 Q-4,-38 0,-22 Q2,-46 10,-44 Q16,-34 4,-14Z" fill="#7DB85A" {k}/><path d="M-17,-12 Q0,-24 17,-12 Q16,18 0,42 Q-16,18 -17,-12Z" fill="#FF7A2F" {k}/><path d="M-14,2h10M14,10h-9" fill="none" {k}/></g>'
def paw(x=0):
    # 왼손이 소품을 쥔 모양
    return f'<path d="M2,676 C2,654 22,646 40,652 C58,658 62,676 54,690 C44,704 12,704 2,676Z" fill="#FBF8EC" {S}/><path d="M18,684 Q18,694 22,700M36,686 Q34,695 36,701" fill="none" {T}/>'
def btn(x,y,c='#fff',r=6):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{INK}" stroke-width="4"/>'

C={}
# 1 잠옷
B,BS,BL='#CFE3F5','#AFCBE4','#7FA9D3'
pj_t=shape(torso(718,2),B,BS,stripes(BL)+chinsh())
pj=shape(PANT,B,BS,stripes(BL)+'<path d="M212,690V800" stroke="#000" stroke-opacity=".12" stroke-width="14"/>')
pj+=mir(f'<path d="M80,800 Q138,815 197,803 L194,821 Q138,833 88,819Z" fill="#FFFDF6" {T}/>')
pj+=pj_t+f'<path d="M212,575V732" {T}/>'+btn(224,640)+btn(224,680)+btn(224,716)
pj+=mir(shape(SL,B,BS,stripes(BL,rot=32),out=SLO)+f'<path d="M4,634 Q36,660 82,668 L72,686 Q28,678 -5,648Z" fill="#FFFDF6" {T}/>')
pj+=mir(f'<path d="M122,540 L212,592 L160,628 L114,574Z" fill="#FFFDF6" {S}/>')
pj+=f'<path d="M262,652h42v28q-21,14 -42,0Z" fill="#FFFDF6" {T}/>'+carrot(283,668,.42,20,False)
cap_d="M92,262 C120,170 170,96 236,92 C310,90 372,130 392,214 C396,232 384,240 374,230 C350,190 330,176 312,180 C326,210 332,236 334,262 Q212,210 92,262Z"
pjh=shape(cap_d,B,BS,f'<g fill="none" stroke="{BL}" stroke-width="11"><path d="M130,270Q160,170 236,84M176,260Q196,170 262,84M222,260Q232,180 300,90M268,260Q270,200 350,110M318,176Q340,170 390,150"/></g>')
pjh+=f'<path d="M312,180 Q296,168 276,170" fill="none" {T}/><path d="M74,282 C70,262 82,250 100,244 Q212,200 324,244 C344,250 354,262 350,282 C346,296 330,298 318,292 Q212,252 106,292 C92,298 78,296 74,282Z" fill="#FFFDF6" {S}/><circle cx="384" cy="238" r="25" fill="#F7A9B3" {S}/><path d="M374,230q8,-8 18,-3" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
bear=f'''<g transform="translate(24,720)"><g fill="#C98B55" {S}><ellipse cx="-34" cy="84" rx="20" ry="17"/><ellipse cx="34" cy="84" rx="20" ry="17"/><path d="M-38,18 Q-66,40 -54,56 Q-40,60 -28,40Z"/><path d="M38,18 Q66,40 54,56 Q40,60 28,40Z"/><ellipse cx="0" cy="54" rx="40" ry="38"/><circle cx="-36" cy="-50" r="17"/><circle cx="36" cy="-50" r="17"/><ellipse cx="0" cy="-18" rx="50" ry="42"/></g><ellipse cx="0" cy="60" rx="22" ry="22" fill="#EBC79B"/><ellipse cx="0" cy="-6" rx="20" ry="15" fill="#EBC79B" {T}/><path d="M-7,-12h14l-7,8Z" fill="{INK}" {T}/><path d="M-32,-25h16M16,-25h16" {T}/><path d="M-18,22l18,8l-18,10ZM18,22l-18,8l18,10Z" fill="#F7A9B3" {T}/></g>'''
bear=f'<g transform="translate(0,-14)">{bear}</g>'
turtle=f'''<g transform="translate(2,742)"><path d="M58,30 Q86,34 88,46 Q72,54 52,46Z" fill="#CBE58F" {S}/><g fill="#CBE58F" {S}><path d="M-46,34 Q-56,66 -46,76 Q-28,82 -16,74 L-12,38Z"/><path d="M22,38 L26,74 Q40,82 54,75 Q62,62 52,32Z"/><path d="M-44,30 Q-62,20 -64,-2 C-60,-14 -60,-18 -62,-22 C-66,-58 -122,-62 -128,-20 C-130,12 -104,26 -84,24 Q-70,46 -42,46Z"/></g><path d="M-58,36 C-58,-24 -34,-58 6,-58 C46,-58 70,-22 70,36 Q6,56 -58,36Z" fill="#4E9A62" {S}/><path d="M-46,8 C-42,-26 -24,-48 6,-49 C24,-49 38,-42 48,-28 C30,-36 -20,-38 -46,8Z" fill="#fff" opacity=".18"/><path d="M-14,-26 L22,-26 L36,2 L20,28 H-12 L-28,2Z" fill="#7DBB74" {T}/><path d="M-14,-26L-24,-42M22,-26L34,-42M36,2H66M-28,2H-54M20,28L24,42M-12,28L-16,42" fill="none" {T}/><path d="M-62,30 Q6,56 74,30 L72,46 Q6,70 -60,46Z" fill="#FFE7A8" {S}/><path d="M-114,-20 Q-105,-12 -96,-20" fill="none" {T}/><path d="M-122,4 Q-112,14 -98,8" fill="none" {T}/><ellipse cx="-86" cy="-2" rx="8" ry="5" fill="#F7A9B3"/></g>'''
turtle+=f'<g transform="translate(-6,-4)">{paw()}</g>'
C['pajama']=('잠옷',[('hat','수면 모자',pjh),('outfit','줄무늬 파자마',outfit(pj)),('prop','거북이 인형',turtle)])

# 2 샤워가운
R,RS='#FFFDF6','#DDD9CB'
import random
random.seed(3)
waf='<g stroke="#D9D4C4" stroke-width="2.6" fill="none">'+''.join(f'<path d="M{x},520V840"/>' for x in range(-20,460,17))+''.join(f'<path d="M-20,{y}H460"/>' for y in range(530,840,17))+'</g>'
rb=shape(torso(788,10),R,RS,waf+chinsh())
rb+=f'<path d="M232,690 Q238,750 228,808" fill="none" {T}/>'
rb+=f'<path d="M150,535 L212,668 L274,535Z" fill="#FBF8EC" {T}/><path d="M150,545 Q212,610 274,545" fill="none" stroke="#D8D2C2" stroke-width="22"/>'
rb+=f'<path d="M312,535 C318,590 270,650 206,706 L180,680 C240,640 268,590 268,535Z" fill="#F7CBD0" {S}/><path d="M112,535 C106,590 160,650 236,712 L252,686 C190,640 156,590 156,535Z" fill="#F7CBD0" {S}/>'
rb+=mir(shape(SL,R,RS,waf,out=SLO)+f'<path d="M8,628 Q40,654 86,660 L72,686 Q28,678 -5,648Z" fill="#F7CBD0" {T}/>')
rb+=f'<path d="M83,684 Q212,716 341,684 L345,708 Q212,742 79,708Z" fill="#F7CBD0" {S}/><path d="M196,722 L178,776 L200,782 L212,730 L228,778 L250,772 L228,718Z" fill="#F7CBD0" {S}/><rect x="190" y="700" width="44" height="34" rx="10" fill="#F7CBD0" {S}/><path d="M106,738h44M274,738" {T} fill="none"/>'
tw="M84,284 C70,240 96,196 142,176 C150,120 196,92 244,104 C296,112 316,146 306,184 C340,204 354,246 340,284 Q212,236 84,284Z"
towel=shape(tw,'#F7CBD0','#EBA9B3','<g stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-dasharray="1 13" stroke-linecap="round" fill="none"><path d="M110,262Q150,190 230,130M150,246Q200,180 280,140M200,240Q250,190 300,186M250,244Q290,210 326,220"/></g>')
towel+=f'<path d="M142,176 Q182,196 214,250M306,184 Q262,196 214,250M176,186 Q190,140 244,130 Q286,130 288,160M214,250 Q200,226 206,190" fill="none" {T}/>'
towel+=f'<path d="M84,284 Q212,236 340,284 Q340,262 332,250 Q212,206 92,250 Q84,266 84,284Z" fill="#FFFDF6" {S}/>'
duck=f'<g transform="translate(10,668)"><path d="M-62,2 Q-70,-28 -44,-22 Q-30,-14 -14,-18 Q-34,-36 -26,-62 Q-14,-90 16,-86 Q46,-80 46,-50 Q46,-32 34,-20 Q58,-6 50,22 Q40,46 -6,46 Q-54,44 -62,2Z" fill="#FFD23F" {S}/><path d="M42,-62 Q66,-66 70,-54 Q66,-40 42,-42Z" fill="#FF7A2F" {T}/><path d="M12,-58h16" {T}/><path d="M-32,12 Q-14,32 12,8" fill="none" {T}/></g>'
duck=f'<g transform="translate(-6,-10)">{duck}</g>'
C['bathrobe']=('샤워가운',[('hat','머리 수건',towel),('outfit','샤워가운',outfit(rb)),('prop','오리 장난감',duck+paw())])

# 3 한복
JG,JS='#FFFDF6','#E2DDCD'
hb=shape("M70,672 C60,730 62,775 84,812 Q138,830 196,814 L202,796 Q212,788 222,796 L228,814 Q286,830 340,812 C362,775 364,730 354,672 Z",'#F7A9B3','#E58995','<path d="M130,690Q124,760 134,820M294,690Q300,760 290,820M212,690V800" stroke="#C96A78" stroke-width="5" fill="none"/>')
hb+=mir(f'<path d="M92,800 Q138,814 194,802 L192,820 Q138,834 98,818Z" fill="#FFFDF6" {T}/>')
hb+=shape(torso(712,4),JG,JS,chinsh())
sd=['#E8505B','#FFD23F','#3E78C9','#FFFDF6','#5AA66B','#F7A9B3']
band=''.join(f'<path d="M{118-i*17},{520+i*19} L{170-i*17},{700+i*19}" stroke="{c}" stroke-width="27"/>' for i,c in enumerate(sd))
# 소매 색동: 팔 방향에 수직인 띠
band='<g transform="translate(112,556) rotate(38)">'+''.join(f'<rect x="-120" y="{-6+i*20}" width="240" height="21" fill="{c}"/>' for i,c in enumerate(['#FFFDF6','#E8505B','#FFD23F','#3E78C9','#FFFDF6','#5AA66B','#F7A9B3']))+'</g>'
hs="M122,540 C62,566 4,612 -16,646 Q14,688 66,700 C92,686 98,640 112,590 Z";hso=hs[:-2]
hb+=mir(shape(hs,JG,JS,band+'<path d="M112,590C98,640 92,686 66,700" stroke="#000" stroke-opacity=".14" stroke-width="26" fill="none"/>',out=hso)+f'<path d="M-3,630 Q30,668 80,680 L66,700 Q14,688 -16,646Z" fill="#FFFDF6" {T}/>')
hb+=f'<path d="M296,535 L246,640 L222,628 L268,535Z" fill="#FFFDF6" {S}/><path d="M124,535 L232,662 L256,640 L160,535Z" fill="#3E78C9" {S}/><path d="M134,535 L240,652" stroke="#fff" stroke-width="7" transform="translate(14,-6)"/>'
hb+=f'<path d="M240,650 L216,776 L246,782 L256,660Z" fill="#E8505B" {S}/><path d="M246,652 L276,756 L300,744 L264,646Z" fill="#E8505B" {S}/><path d="M250,650 Q296,618 312,640 Q312,664 252,662Z" fill="#E8505B" {S}/><circle cx="250" cy="654" r="11" fill="#E8505B" {T}/>'
gat=f'<path d="M-34,262 C-34,232 90,214 212,214 C334,214 458,232 458,262 C458,280 334,268 212,268 C90,268 -34,280 -34,262Z" fill="#26262B" {S}/><g stroke="#5A5A66" stroke-width="3" fill="none"><path d="M0,258Q212,222 424,258M60,262Q212,240 364,262"/></g><path d="M146,236 L160,112 Q212,98 264,112 L278,236 Q212,252 146,236Z" fill="#34343C" {S}/><g stroke="#666673" stroke-width="3" fill="none"><path d="M174,116L164,236M192,110L186,240M212,108V244M232,110L238,240M250,116L260,236"/></g><path d="M149,214 Q212,230 275,214 L278,236 Q212,252 146,236Z" fill="#17171A" {T}/>'
gat+=mir(f'<path d="M40,268 C14,330 0,400 6,470" fill="none" stroke="{INK}" stroke-width="5"/><g stroke="{INK}" stroke-width="4"><circle cx="22" cy="318" r="9" fill="#FF7A2F"/><circle cx="14" cy="340" r="9" fill="#FFD23F"/><circle cx="9" cy="363" r="9" fill="#FF7A2F"/><circle cx="5" cy="386" r="9" fill="#FFD23F"/><circle cx="4" cy="409" r="9" fill="#FF7A2F"/></g><path d="M4,420l-9,34h20Z" fill="#E8505B" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'.replace("M40,268 C14,330 0,400 6,470","M40,268 C22,310 6,360 4,416"))
pouch=f'<path d="M30,690 Q20,712 28,724" fill="none" stroke="#FFD23F" stroke-width="8"/><path d="M4,730 Q-46,770 -30,812 Q-10,838 28,838 Q66,838 86,812 Q102,770 52,730Z" fill="#E8505B" {S}/><path d="M-6,722 Q-14,700 6,708 Q16,696 28,708 Q42,696 52,708 Q70,700 62,722 L52,734 H4Z" fill="#E8505B" {S}/><path d="M2,732H54" stroke="#FFD23F" stroke-width="10" stroke-linecap="round"/><path d="M8,734L-4,762M48,734L60,762" stroke="#FFD23F" stroke-width="6" stroke-linecap="round"/>'+carrot(28,790,.75,12)
C['hanbok']=('한복',[('hat','갓',gat),('outfit','색동 한복',outfit(hb)),('prop','복주머니',pouch+paw())])

# 4 후드집업
G,GS='#B9BDC4','#989DA6'
D,DS='#5B86BE','#44699B'
hd=shape(PANT,D,DS,'<path d="M212,690V800" stroke="#33527E" stroke-width="6"/><g stroke="#F3C77A" stroke-width="3" stroke-dasharray="7 6" fill="none"><path d="M92,700Q88,770 106,812M332,700Q336,770 318,812M200,690V790"/></g><ellipse cx="146" cy="762" rx="22" ry="26" fill="#fff" opacity=".2"/><ellipse cx="280" cy="762" rx="22" ry="26" fill="#fff" opacity=".2"/>')
hd+=mir(f'<path d="M78,792 Q138,808 199,796 L194,822 Q138,836 86,820Z" fill="#A9C4E6" {S}/>')
hd+=shape(torso(712),'#FFFDF6','#E2DDCD',chinsh())
ov="M112,535 L110,590 C96,630 82,665 74,712 Q120,730 178,734 L186,535Z"
hd+=mir(shape(ov,G,GS,'<path d="M112,600Q92,660 92,720" stroke="#000" stroke-opacity=".12" stroke-width="22" fill="none"/>')+f'<path d="M78,690 Q122,706 180,711 L178,734 Q120,730 74,712Z" fill="{GS}" {T}/><path d="M108,684 L126,640 Q150,646 172,644 L172,692" fill="none" {T}/>')
hd+=mir(shape(SL,G,GS,'',out=SLO)+f'<path d="M6,631 Q38,657 84,664 L72,686 Q28,678 -5,648Z" fill="{GS}" {T}/>')
hd+=mir(f'<path d="M96,520 C70,548 92,590 140,612 Q176,622 192,640 Q204,600 180,556Z" fill="{G}" {S}/><path d="M104,556 Q124,592 176,604" fill="none" {T}/>')
hd+=f'<path d="M174,612 V668M250,612 V656" stroke="#FFFDF6" stroke-width="8" stroke-linecap="round"/><path d="M174,612 V668M250,612 V656" stroke="{INK}" stroke-width="2.5" transform="translate(5,0)"/><path d="M170,668h9M246,656h9" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
hp=f'<path d="M24,392 C30,292 104,226 212,222 C320,226 394,292 400,392" fill="none" stroke="{INK}" stroke-width="34"/><path d="M24,392 C30,292 104,226 212,222 C320,226 394,292 400,392" fill="none" stroke="#FF7A2F" stroke-width="17"/>'
hp+=mir(f'<rect x="-28" y="356" width="52" height="106" rx="25" fill="#FFFDF6" {S}/><rect x="-40" y="374" width="28" height="70" rx="14" fill="#FF7A2F" {S}/>')
sk=f'<g transform="translate(14,712) rotate(-8)"><g fill="#FFFDF6" {S}><circle cx="-38" cy="-70" r="14"/><circle cx="-38" cy="80" r="14"/></g><rect x="-32" y="-140" width="66" height="288" rx="33" fill="#F7A9B3" {S}/><path d="M-32,-92h66M-32,104h66" {T}/><g fill="#fff"><circle cx="-14" cy="-104" r="4"/><circle cx="14" cy="-104" r="4"/></g></g>'+f'<g transform="translate(16,750)">{carrot(0,0,1.1,10)}</g>'
C['hoodie']=('후드집업',[('hat','헤드폰',hp),('outfit','회색 후드집업 + 청바지',outfit(hd)),('prop','스케이트보드',sk+paw())])

# 5 우주비행사
W,WS='#F6F7FA','#CDD3DF'
O='#FF7A2F'
fold='<g stroke="#A9B2C4" stroke-width="5" fill="none"><path d="M80,756q26,12 56,8M344,756q-26,12 -56,8M84,778q20,10 40,8M340,778q-20,10 -40,8"/></g>'
sp=shape("M66,672 C60,730 62,775 76,806 Q138,824 198,808 L204,792 Q212,784 220,792 L226,808 Q286,824 348,806 C362,775 364,730 358,672 Z",W,WS,fold+'<path d="M212,690V800" stroke="#A9B2C4" stroke-width="6"/>')
sp+=mir(f'<path d="M78,798 C62,820 62,860 92,864 H176 C200,860 202,826 198,802 Q138,818 78,798Z" fill="#8F9BB3" {S}/><path d="M68,842H198" {T}/><path d="M76,784 Q138,802 200,790 L198,808 Q138,822 76,804Z" fill="{O}" {T}/>')
sp+=shape(torso(708,8),W,WS,chinsh())
sp+=mir(shape("M124,536 C60,562 2,608 -14,640 Q22,680 78,690 C94,668 98,640 112,590 Z",W,WS,'<path d="M30,590Q56,622 100,630" stroke="#A9B2C4" stroke-width="5" fill="none"/>',out="M124,536 C60,562 2,608 -14,640 Q22,680 78,690 C94,668 98,640 112,590")+f'<path d="M-2,622 Q36,656 90,664 L78,690 Q22,680 -14,640Z" fill="{O}" {T}/>')
sp+=f'<path d="M100,560 Q212,622 324,560 L320,586 Q212,642 104,586Z" fill="#8F9BB3" {S}/><path d="M74,690 Q212,722 350,690 L352,712 Q212,746 72,712Z" fill="{O}" {S}/>'
sp+=f'<rect x="156" y="628" width="112" height="66" rx="12" fill="#DDE2EC" {S}/><rect x="168" y="640" width="44" height="26" rx="5" fill="#BFE0D3" {T}/><path d="M174,656l8,-8 8,8 8,-8 8,6" fill="none" stroke="{INK}" stroke-width="3.5"/>'+btn(230,650,'#FF7A2F',7)+btn(252,650,'#FFD23F',7)+f'<path d="M170,680h84" {T}/>'
hm_o="M212,222 C330,222 432,300 436,410 C438,506 350,592 212,594 C74,592 -14,506 -12,410 C-8,300 94,222 212,222Z"
hm_i="M212,272 C312,272 392,326 396,410 C398,486 326,548 212,552 C98,548 26,486 28,410 C32,326 112,272 212,272Z"
hm=f'<path d="{hm_i}" fill="#BFE3F5" opacity=".1"/><path fill-rule="evenodd" d="{hm_o} {hm_i}" fill="{WS}"/><clipPath id="hc"><path clip-rule="evenodd" d="{hm_o} {hm_i}"/></clipPath><g clip-path="url(#hc)"><path d="{hm_o}" fill="{W}" transform="translate(-14,-14)"/><path d="M182,215 H242 V285 H182Z" fill="{O}"/><path d="M182,215V285M242,215V285" stroke="{INK}" stroke-width="6"/></g><path d="{hm_o}" fill="none" {S}/><path d="{hm_i}" fill="none" {S}/><path d="M330,312 Q366,336 376,374M306,300l8,4" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/>'
hm+=mir(f'<rect x="-32" y="372" width="34" height="80" rx="15" fill="{O}" {S}/>')
flag=f'<path d="M14,850 L34,470" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M14,850 L34,470" stroke="#C9CFDB" stroke-width="7" stroke-linecap="round"/>'
flag=f'<path d="M26,852 L26,560" stroke="{INK}" stroke-width="20" stroke-linecap="round"/><path d="M26,852 L26,560" stroke="#C9CFDB" stroke-width="7" stroke-linecap="round"/><path d="M22,566 Q-24,548 -62,566 Q-84,576 -106,564 L-106,646 Q-84,658 -62,648 Q-24,630 22,648Z" fill="#C4F075" {S}/>'+carrot(-42,606,.72,14)
C['astronaut']=('우주비행사',[('hat','헬멧',hm),('outfit','우주복',outfit(sp)),('prop','당근 깃발',flag+paw())])

# 6 바리스타
A,AS='#A65E3A','#854628'
bs=shape(PANT,'#3C3F4A','#2B2D36','<path d="M212,690V800" stroke="#1d1e25" stroke-width="6"/>')
bs+=shape(torso(712),'#FFFDF6','#E2DDCD',chinsh())
bs+=mir(shape(SHORT,'#FFFDF6','#E2DDCD',out=SHORTO)+f'<path d="M26,612 Q58,638 98,644 L92,662 Q46,656 12,630Z" fill="#FFFDF6" {S}/>')
bs+=shape("M146,604 Q212,620 278,604 L290,662 Q336,668 346,690 L340,776 Q212,806 84,776 L78,690 Q88,668 134,662Z",A,AS,'')
bs+=mir(f'<path d="M146,606 L134,548 L152,548 L164,608Z" fill="{A}" {T}/>')+btn(156,618,'#FFD23F',6)+btn(268,618,'#FFD23F',6)
bs+=f'<path d="M80,676 Q110,690 150,694M344,676 Q314,690 274,694" fill="none" {T}/><path d="M150,706 Q212,716 274,706 L270,760 Q212,776 154,760Z" fill="{AS}" {S}/><path d="M212,712V768" {T}/><path d="M236,706 L240,682 M250,704 L256,676" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'+carrot(212,650,.62,0)
bs+=mir(f'<path d="M126,540 L204,584 L166,612 L120,570Z" fill="#FFFDF6" {S}/>')+f'<path d="M212,588 L182,574 V604ZM212,588 L242,574 V604Z" fill="{INK}" {T}/><circle cx="212" cy="589" r="7" fill="#FF7A2F" stroke="{INK}" stroke-width="4"/>'
bt=shape("M84,262 C52,216 88,150 176,132 C268,112 366,150 364,214 C364,240 350,256 336,264 Q212,220 84,262Z",A,AS,'<path d="M206,128Q150,170 140,250M206,128Q214,180 212,240M206,128Q290,160 304,250" stroke="#6E3820" stroke-width="5" fill="none"/>')
bt+=f'<ellipse cx="206" cy="128" rx="13" ry="8" fill="{A}" {T}/><path d="M80,276 Q84,254 104,248 Q212,212 320,248 Q340,254 344,276 Q212,232 80,276Z" fill="{AS}" {S}/>'
cup=f'<g transform="translate(6,646)"><path d="M-22,-88q-14,-16 0,-32q14,-16 0,-32M14,-88q-14,-16 0,-32q14,-16 0,-32" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M-22,-88q-14,-16 0,-32q14,-16 0,-32M14,-88q-14,-16 0,-32q14,-16 0,-32" fill="none" {T}/><path d="M-60,-44 Q-98,-46 -94,-12 Q-90,16 -48,12" fill="none" stroke="{INK}" stroke-width="25"/><path d="M-60,-44 Q-98,-46 -94,-12 Q-90,16 -48,12" fill="none" stroke="#FFFDF6" stroke-width="8"/><path d="M-66,-60 Q-66,30 -28,44 H22 Q60,30 60,-60Z" fill="#FFFDF6" {S}/><ellipse cx="-3" cy="-60" rx="63" ry="20" fill="#FFFDF6" {S}/><ellipse cx="-3" cy="-59" rx="50" ry="12" fill="#C98B55"/><path d="M-26,-59q22,-12 46,0q-24,10 -46,0" fill="#FFF3DC"/></g>'+f'<g transform="translate(2,634)">{carrot(0,0,.62,12)}</g>'
C['barista']=('바리스타',[('hat','빵모자',bt),('outfit','셔츠 + 앞치마',outfit(bs)),('prop','당근 라테',cup+f'<g transform="translate(0,14)">{paw()}</g>')])

VB=(-125,-20,700,900)
b64=base64.b64encode(open('../../assets/v2/full1.webp','rb').read()).decode()
def svg(kinds,parts,vb=VB,base=True,w=None):
    order=['outfit','hat','prop'];g=''
    for k in order:
        for p in parts:
            if p[0]==k and k in kinds:g+=p[2]
    b=f'<image href="data:image/webp;base64,{b64}" width="436" height="854"/>' if base else ''
    # hoop: 헬멧 등은 옷 위
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}">{b}{g}</svg>'
if __name__=='__main__':
    import os
    cells=''
    for k,(nm,ps) in C.items():
        singles=''.join(f'<div class="s"><div class="b">{svg([p[0]],ps,vb=(-125,40,690,840)) if 0 else svg([p[0]],ps)}</div><b>{p[1]}</b></div>' for p in ps)
        cells+=f'<section class="{k}"><h2>{nm}</h2><div class="big">{svg(["hat","outfit","prop"],ps)}</div><div class="row">{singles}</div></section>'
    html=f'''<meta charset=utf-8><style>@font-face{{font-family:P;src:local("Noto Sans CJK KR")}}*{{box-sizing:border-box;margin:0}}body{{width:1500px;padding:36px;background:#FFFDF6;font-family:Pretendard,"Noto Sans CJK KR",sans-serif;color:#111827;display:grid;grid-template-columns:repeat(var(--n,3),1fr);gap:28px}}section{{border-radius:28px;padding:24px;background:var(--c)}}h2{{font-size:36px;font-weight:900}}.big svg{{display:block;width:100%;height:520px}}.row{{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}}.s{{text-align:center;font-size:19px}}.b{{background:#FFFDF6;border-radius:16px;padding:6px 0;margin-bottom:8px}}.b svg{{display:block;width:100%;height:178px}}
.pajama{{--c:#F7CBD0}}.bathrobe{{--c:#BFE0D3}}.hanbok{{--c:#F6E7B8}}.hoodie{{--c:#C4F075}}.astronaut{{--c:#CBD5F2}}.barista{{--c:#F3D9C4}}</style>{cells}'''
    with sync_playwright() as p:
        br=p.chromium.launch()
        def shot(h,o,w=1500):
            pg=br.new_page(viewport={'width':w,'height':900},device_scale_factor=1.3);pg.set_content(h);pg.wait_for_timeout(300);pg.screenshot(path=o,full_page=True);pg.close()
        shot(html,'costumes-sheet.png')
        mix=[('버무려 입기 1',[C['pajama'][1][0],C['hoodie'][1][1],C['barista'][1][2]]),('2',[C['barista'][1][0],C['hanbok'][1][1],C['bathrobe'][1][2]]),('3',[C['hoodie'][1][0],C['pajama'][1][1],C['hoodie'][1][2]]),('4',[C['bathrobe'][1][0],C['barista'][1][1],C['pajama'][1][2]])]
        cols=['#BFE0D3','#F7CBD0','#C4F075','#F6E7B8']
        shot('<style>*{margin:0;box-sizing:border-box}html{height:520px}body{width:1500px;padding:30px;background:#FFFDF6;display:grid;align-items:start;grid-template-columns:repeat(4,1fr);gap:20px}div{border-radius:24px;padding:14px}svg{display:block;width:100%;height:460px}</style>'+''.join(f'<div style="background:{cols[i]}">{svg(["hat","outfit","prop"],m[1])}</div>' for i,m in enumerate(mix)),'costumes-mix.png')
        br.close()
