# 길드(토끼굴) 카드 그림 두 장
import base64,sys
from playwright.sync_api import sync_playwright
R='/home/claude/talkgrow-daily/assets/v2/';I='#111827'
b64=lambda f:'data:image/webp;base64,'+base64.b64encode(open(R+f,'rb').read()).decode()
w=lambda n:f'stroke="{I}" stroke-width="{n}" stroke-linejoin="round" stroke-linecap="round"'
def tuft(x,y,k=1):return f'<path transform="translate({x},{y}) scale({k})" d="M-16,0 Q-15,-13 -20,-20 Q-7,-17 -5,-5 Q-4,-20 2,-28 Q6,-16 5,-5 Q9,-16 20,-18 Q14,-9 16,0Z" fill="#5FA94A" {w(4)}/>'
def carrot(x,y,k,r=0):return f'<g transform="translate({x},{y}) rotate({r}) scale({k})"><path d="M-3,-12 Q-22,-34 -13,-40 Q-4,-38 0,-22 Q2,-46 11,-44 Q17,-34 4,-12Z" fill="#63BE68" {w(5)}/><path d="M-18,-10 Q0,-22 18,-10 Q17,20 0,46 Q-17,20 -18,-10Z" fill="#FF7A2F" {w(5)}/><path d="M-9,4h9M3,16h7" {w(4)}/></g>'
def cloud(x,y,k):return f'<path transform="translate({x},{y}) scale({k})" d="M-46,14 C-66,14 -66,-12 -44,-12 C-42,-34 -8,-38 0,-20 C14,-36 44,-26 40,-6 C62,-8 62,14 44,14Z" fill="#FFFDF6" {w(5)}/>'
def base(sky,hill,hill2,front,extra=''):
    return f'''<rect width="700" height="300" fill="{sky}"/>{extra}
<path d="M-20,250 C40,170 130,150 210,190 C180,230 100,310 -20,310Z" fill="{hill2}" {w(5)}/><path d="M720,240 C660,165 570,150 500,190 L560,310 H720Z" fill="{hill2}" {w(5)}/>
<path d="M90,310 C100,120 200,34 350,34 C500,34 600,120 610,310Z" fill="{hill}" {w(6)}/>
<path d="M222,310 C214,170 268,92 350,92 C432,92 486,170 478,310Z" fill="#8A5A3E" {w(6)}/><path d="M246,310 C240,190 284,116 350,116 C416,116 460,190 454,310Z" fill="#3B2418"/>
{front}'''
toki=lambda x,y,W,r=0:f'<image href="{b64("toki1.webp")}" x="{x}" y="{y}" width="{W}" height="{W*560/450:.0f}" transform="rotate({r} {x+W/2} {y+W})"/>'
ground=lambda c:f'<path d="M-10,268 C120,256 240,262 350,262 C470,262 580,254 710,268 V310 H-10Z" fill="{c}" {w(6)}/>'
def sign(x,y,t,c,fs=30):return f'<g transform="translate({x},{y}) rotate(-5)"><path d="M0,10V92" stroke="{I}" stroke-width="19" stroke-linecap="round"/><path d="M0,10V92" stroke="#B9805A" stroke-width="9" stroke-linecap="round"/><path d="M-54,-32 H46 L66,-8 L46,18 H-54Z" fill="{c}" {w(5)}/><text x="-2" y="4" text-anchor="middle" font-family="Lexend,Noto Sans CJK KR" font-weight="800" font-size="{fs}" fill="{I}">{t}</text></g>'
paw=lambda x,y,r=0:f'<g transform="translate({x},{y}) rotate({r})"><path d="M-20,14 C-26,-14 -12,-24 2,-24 C18,-24 26,-10 20,14 C10,22 -10,22 -20,14Z" fill="#FBF8EC" {w(5)}/><path d="M-6,4v10M6,4v10" {w(3.5)}/></g>'
def book():
    b=f'''<g transform="translate(350,246)"><path d="M0,14 C-34,-8 -92,-10 -122,2 L-122,62 C-92,50 -34,52 0,72 C34,52 92,50 122,62 L122,2 C92,-10 34,-8 0,14Z" fill="#F2607C" {w(6)}/><path d="M0,8 C-32,-14 -84,-16 -110,-6 L-110,50 C-84,42 -32,44 0,62 C32,44 84,42 110,50 L110,-6 C84,-16 32,-14 0,8Z" fill="#F2607C" {w(5)}/><g fill="none" stroke="#FFD3DA" stroke-width="7" stroke-linecap="round"><path d="M-88,12C-70,8 -48,9 -26,17M-88,28C-74,25 -58,25 -42,29"/></g><g transform="translate(58,26) scale(.52)"><path d="M-3,-12 Q-22,-34 -13,-40 Q-4,-38 0,-22 Q2,-46 11,-44 Q17,-34 4,-12Z" fill="#C4F075" {w(6)}/><path d="M-18,-10 Q0,-22 18,-10 Q17,20 0,46 Q-17,20 -18,-10Z" fill="#FF7A2F" {w(6)}/></g></g>'''+paw(234,256,8)+paw(466,256,-8)
    stack=f'<g {w(5)}><rect x="522" y="236" width="118" height="27" rx="6" fill="#A9CBEA"/><rect x="534" y="210" width="98" height="26" rx="6" fill="#F4E04D"/><rect x="526" y="185" width="106" height="25" rx="6" fill="#FF7A2F" transform="rotate(-3 580 197)"/></g><path d="M540,250h30M552,223h22M544,200h26" {w(5)}/>'
    return base('#F7CBD0','#A9DD7E','#8CCB6A',toki(260,30,180)+ground('#8CCB6A')+b+stack+sign(112,170,'BOOK','#FFFDF6',27)+tuft(196,276)+tuft(664,284,.9)+tuft(44,282,.8),cloud(112,62,.8)+cloud(604,72,.7))
def opic():
    X=lambda a:a
    hp=f'<path d="M262,200 C260,146 306,128 350,128 C394,128 440,146 438,200" fill="none" stroke="{I}" stroke-width="21" stroke-linecap="round"/><path d="M262,200 C260,146 306,128 350,128 C394,128 440,146 438,200" fill="none" stroke="#C4F075" stroke-width="10" stroke-linecap="round"/><g {w(5)}><rect x="240" y="184" width="36" height="56" rx="16" fill="#FF7A2F"/><rect x="424" y="184" width="36" height="56" rx="16" fill="#FF7A2F"/></g><path d="M258,236 C262,254 286,256 306,247" fill="none" {w(8)}/><rect x="300" y="236" width="30" height="20" rx="10" fill="{I}"/>'
    bub=f'<g transform="translate(568,112)"><path d="M-66,-40 H62 Q80,-40 80,-22 V18 Q80,36 62,36 H-28 L-58,62 L-54,36 Q-84,36 -84,18 V-22 Q-84,-40 -66,-40Z" fill="#FFFDF6" {w(5.5)}/><g fill="#FF7A2F">'+''.join(f'<rect x="{-58+i*17}" y="{-2-h/2}" width="9" height="{h}" rx="4.500"/>' for i,h in enumerate((14,30,46,26,52,34,20,12)))+'</g></g>'
    tgt=f'<g transform="translate(570,226)" {w(5)}><path d="M-22,26L-32,54M22,26L32,54"/><circle r="38" fill="#FFFDF6"/><circle r="25" fill="#F7A9B3"/><circle r="11" fill="#FF7A2F"/><path d="M2,-2 L48,-40" stroke-width="7"/><path d="M40,-46 L62,-54 L56,-32 L48,-40Z" fill="#C4F075"/></g>'
    return base('#F4E04D','#A9DD7E','#8CCB6A',toki(256,26,188)+hp+ground('#8CCB6A')+paw(264,262)+paw(436,262)+tgt+bub+sign(112,170,'OPIc','#FFFDF6',28)+carrot(196,262,.62,8)+tuft(664,284,.9)+tuft(44,282,.8),cloud(120,60,.8))
if __name__=='__main__':
    F='/home/claude/npm/node_modules/@fontsource/'
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':700,'height':300},device_scale_factor=1.6)
        for n,s in(('book',book()),('opic',opic())):
            open('/tmp/b.html','w').write(f'<style>@font-face{{font-family:Lexend;font-weight:800;src:url(file://{F}lexend/files/lexend-latin-800-normal.woff2)}}body{{margin:0}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 300" width="700" height="300">{s}</svg>')
            g.goto('file:///tmp/b.html');g.wait_for_timeout(400);g.screenshot(path=f'/tmp/{n}.png')
            from PIL import Image
            Image.open(f'/tmp/{n}.png').convert('RGB').save(R+f'guild/{n}.webp',quality=90,method=6)
        b.close()
