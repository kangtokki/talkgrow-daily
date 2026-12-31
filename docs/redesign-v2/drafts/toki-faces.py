import base64,io,random
from PIL import Image,ImageDraw,ImageFilter,ImageOps
from playwright.sync_api import sync_playwright
R='/home/claude/talkgrow-daily/assets/v2/'
im=Image.open(R+'toki4.webp').convert('RGBA')
# 이마 털 무늬로 눈 자리 덮기
f=im.crop((130,262,310,318));w,h=f.size
t=Image.new('RGBA',(w,h*4))
for k in range(4): t.paste(f if k%2==0 else ImageOps.flip(f),(0,k*h))
def cover(box):
    x0,y0,x1,y1=box;p=t.crop((0,0,x1-x0,y1-y0));m=Image.new('L',p.size,0)
    ImageDraw.Draw(m).rounded_rectangle((3,3,p.width-4,p.height-4),26,fill=255);m=m.filter(ImageFilter.GaussianBlur(2.2))
    im.paste(p,(x0,y0),m)
cover((62,352,206,464));cover((248,350,392,448))
b=io.BytesIO();im.save(b,'PNG');B=base64.b64encode(b.getvalue()).decode()
K='#111827'
def gem(cx,cy,s,sw=6):
    # 위가 넓은 보석: 폭 2, 높이 1.75
    P=lambda pts:' '.join(f'{cx+x*s:.1f},{cy+y*s:.1f}' for x,y in pts)
    a=(-.62,-.82);c=(.62,-.82);l=(-1,-.28);r=(1,-.28);bt=(0,.95);m1=(-.42,-.28);m2=(.42,-.28);tp=(0,-.82)
    def g(p,c):return f'<polygon points="{P(p)}" fill="{c}"/>'
    o=g([a,c,r,bt,l],'#8FDDF5')+g([a,m1,l],'#C9F1FC')+g([a,tp,m1],'#EAFBFF')+g([tp,m2,m1],'#B4EAFA')+g([tp,c,m2],'#8FDDF5')+g([c,r,m2],'#62C6E8')
    o+=g([l,m1,bt],'#A9E6F8')+g([m1,m2,bt],'#D8F6FF')+g([m2,r,bt],'#62C6E8')
    if s>14:
        o+=''.join(f'<polyline points="{P(p)}" fill="none" stroke="{K}" stroke-width="{sw*.38}" stroke-linejoin="round"/>' for p in([l,r],[a,m1,tp,m2,c],[m1,bt,m2]))
    return o+f'<polygon points="{P([a,c,r,bt,l])}" fill="none" stroke="{K}" stroke-width="{sw}" stroke-linejoin="round"/>'
def star(x,y,s,c='#fff'):
    q=s*.2
    return f'<path d="M{x} {y-s}Q{x+q} {y-q} {x+s} {y}Q{x+q} {y+q} {x} {y+s}Q{x-q} {y+q} {x-s} {y}Q{x-q} {y-q} {x} {y-s}Z" fill="{c}" stroke="{K}" stroke-width="3" stroke-linejoin="round"/>'
L,Rr=(136,410),(309,410)
brow=f'<g fill="none" stroke="{K}" stroke-width="8" stroke-linecap="round"><path d="M112 333Q132 319 154 326"/><path d="M291 326Q313 319 333 333"/></g>'
A=gem(*L,47)+gem(*Rr,47)+star(170,380,13)+star(343,380,13)
def sleepy(cx,cy,i):
    return f'''<circle cx="{cx}" cy="{cy}" r="48" fill="#fff" stroke="{K}" stroke-width="6"/><clipPath id="c{i}"><circle cx="{cx}" cy="{cy}" r="46"/></clipPath>
    <g clip-path="url(#c{i})">{gem(cx,cy+9,33,5)}<rect x="{cx-50}" y="{cy-50}" width="100" height="33" fill="#F3EFE6"/></g><circle cx="{cx}" cy="{cy}" r="48" fill="none" stroke="{K}" stroke-width="6"/><path d="M{cx-56} {cy-16}Q{cx} {cy-20} {cx+56} {cy-16}" stroke="{K}" stroke-width="9" stroke-linecap="round" fill="none"/>'''
S=sleepy(*L,1)+sleepy(*Rr,2)+star(166,405,9)+star(339,405,9)
fly=''.join(f'<g transform="rotate({r} {x} {y})">{gem(x,y,q,5)}</g>' for x,y,q,r in[(-22,400,24,-22),(-46,318,19,-32),(-8,246,15,-14),(474,400,24,22),(498,318,19,32),(484,246,15,14)])+star(-62,440,12)+star(514,440,12)
def bang(x,y,r,q):
    # 통통한 손그림 느낌표: 몸통(위가 넓음) + 동그란 점 + 빛
    return f'''<g transform="translate({x} {y}) rotate({r}) scale({q})" stroke="{K}" stroke-width="7" stroke-linejoin="round"><path d="M-21 -58Q-23 -76 0 -77Q23 -76 21 -58L12 4Q10 14 0 14Q-10 14 -12 4Z" fill="#C4F075"/><ellipse cx="0" cy="38" rx="14" ry="13" fill="#C4F075"/><path d="M-9 -58L-5 -26" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/></g>'''
bangs=bang(-24,190,-18,.92)+bang(-52,268,-34,.6)+bang(488,216,20,.92)+bang(500,300,34,.58)
W0=base64.b64encode(open(R+'toki4.webp','rb').read()).decode()
def svg(face,extra='',src=None):
    src=src or 'data:image/png;base64,'+B
    return f'<svg viewBox="-90 0 630 566" width="630" height="566"><image href="{src}" width="450" height="560"/>{face}{extra}</svg>'
def page(items):
    return f'<body style="margin:0;background:#F7CBD0;display:flex;font:800 34px Lexend,sans-serif;color:{K};text-align:center">'+''.join(f'<div>{a}<div style="margin-top:22px">{n}</div></div>' for n,a in items)+'</body>'
P1=page([('A',svg(A)),('B',svg(S)),('C',svg(S,fly))]);P2=page([('NOW',svg('','<g fill="#C4F075" stroke="none"><path d="M-22 108h18l-4 40h-10zM-20 153h14v12h-14z M440 108h18l-4 40h-10zM442 153h14v12h-14z"/></g>','data:image/webp;base64,'+W0)),('NEW',svg('',bangs,'data:image/webp;base64,'+W0))])
with sync_playwright() as p:
    b=p.chromium.launch()
    for H,n,w in((P1,'diamond-eyes.png',1890),(P2,'exclamation.png',1260)):
        g=b.new_page(viewport={'width':w,'height':660});g.set_content(H);g.screenshot(path=n)
    b.close()
