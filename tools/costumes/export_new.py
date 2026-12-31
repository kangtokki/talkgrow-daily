import os,re,io
os.chdir('/home/claude/cos')
src=open('pj3.py').read().split("D=[('A'")[0].replace("'화이트':(M,'#E3DED1','#FF7A2F')","'화이트':(M,'#E3DED1',M)")
exec(src)
from PIL import Image
OUT='/home/claude/talkgrow-daily/assets/v2/cos/';os.makedirs(OUT,exist_ok=True)
VB2=(-147,-20,730,900)
EN={'파랑':'blue','분홍':'pink','블랙':'black','화이트':'white','주황':'orange'}
SP={'파랑':(B,BS,BL,'#F7A9B3'),'분홍':('#FAD3D9','#EDB0BA','#EE92A2',M),'블랙':('#434754','#30333E','#6B7080',M),'화이트':(M,'#E3DED1','#E9E5DA',M),'주황':('#FFCDA3','#F2AE7B','#FF8A45',M)}
def stripe(c):
    b,s,l,p=SP[c];o=[]
    for x in (outfit(pj),pjh):
        for a,z in(('r="25" fill="#F7A9B3"','r="25" fill="@P"'),(B,'@B'),(BS,'@S'),(BL,'@L')):x=x.replace(a,z)
        for a,z in(('@P',p),('@B',b),('@S',s),('@L',l)):x=x.replace(a,z)
        if c=='화이트':x=x.replace(carrot(283,668,.42,20,False),'')
        o.append(x)
    return o
def satin(c):
    o,h=C_(c)
    if c=='화이트':o=o.replace('fill="#FFD23F"','fill="#DAD5C7"')
    return o,h
import new5 as NW,snack as SN,snack2 as S2,winter as WN,glasses as GL
def doc(g,base=False):
    b=f'<image href="data:image/webp;base64,{b64}" width="436" height="854"/>' if base else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB2[0]} {VB2[1]} {VB2[2]} {VB2[3]}">{b}{g}</svg>'
import glob
KF=[f for f in glob.glob('/home/claude/npm/node_modules/@fontsource/black-han-sans/files/*korean-400-normal.woff2')]
KO=base64.b64encode(open(KF[0],'rb').read()).decode() if KF else ''
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page(viewport={'width':730,'height':900},device_scale_factor=1.2);tot=0
    def r(s):
        g.set_content('<style>@font-face{font-family:Lexend;font-weight:800;src:url(data:font/woff2;base64,'+base64.b64encode(open(GL.F,'rb').read()).decode()+')}@font-face{font-family:\'Black Han Sans\';src:url(data:font/woff2;base64,'+KO+')}*{margin:0}html,body{background:transparent}svg{display:block;width:730px;height:900px}</style>'+s);g.wait_for_timeout(60)
        return Image.open(io.BytesIO(g.screenshot(omit_background=True)))
    for k in WN.WP:
        r(doc(WN.shortp(k))).save(f'{OUT}puffer-outfit-{k}.webp',quality=90,method=6);r(doc(WN.longp(k))).save(f'{OUT}long-outfit-{k}.webp',quality=90,method=6)
    r(doc(NW.muffs())).save(f'{OUT}puffer-hat.webp',quality=90,method=6);r(doc(WN.boots())).save(f'{OUT}puffer-shoes.webp',quality=90,method=6);r(doc(WN.boots(WN.CH))).save(f'{OUT}long-shoes.webp',quality=90,method=6)
    r(doc(NW.muffs()+WN.shortp('orange')+WN.boots(),True)).save(f'{OUT}puffer.webp',quality=88,method=6);r(doc(WN.boots(WN.CH)+WN.longp('orange'),True)).save(f'{OUT}long.webp',quality=88,method=6)
    EC={'black':'블랙','navy':'네이비','red':'버건디','silver':'실버','white':'크림','pink':'핑크'}
    for k,v in EC.items():r(doc(SN.glossy(v))).save(f'{OUT}gloss-outfit-{k}.webp',quality=90,method=6)
    r(doc(NW.muffs())).save(f'{OUT}gloss-hat.webp',quality=90,method=6);r(doc(NW.muffs()+SN.glossy('블랙'),True)).save(f'{OUT}gloss.webp',quality=88,method=6)
    J={'fish':dict(prop=S2.fish2()),'hotteok':dict(prop=S2.hotteok2()),'odeng':dict(prop=S2.odeng2()),'goguma':dict(prop=S2.goguma2())}
    for n,ps in J.items():
        for k,x in ps.items():r(doc(x)).save(f'{OUT}{n}-{k}.webp',quality=90,method=6)
        r(doc(''.join(ps.values()),True)).save(f'{OUT}{n}.webp',quality=88,method=6)
    br.close()
