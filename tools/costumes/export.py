import os,re,io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src=open('pj3.py').read().split("D=[('A'")[0].replace("'화이트':(M,'#E3DED1','#FF7A2F')","'화이트':(M,'#E3DED1',M)")
exec(src)
from PIL import Image
OUT='../../assets/v2/cos/';os.makedirs(OUT,exist_ok=True)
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
jobs={'pajama-prop':turtle}
for c in EN:
    for n,f in(('pajama',stripe),('satin',satin)):
        o,h=f(c);jobs[f'{n}-outfit-{EN[c]}']=o;jobs[f'{n}-hat-{EN[c]}']=h
import glasses as GL
import hip as HP
for k,v in {'gray':'회색','black':'블랙','navy':'남색'}.items():jobs['study-outfit-'+k]=HP.study(v)
jobs['study-bag']=HP.bagb();jobs['study-bag-strap']=HP.strapl()
for k,v in {'black':'블랙','silver':'실버','gold':'골드','clear':'투명'}.items():jobs['study-glasses-'+k]=GL.glasses(v)
jobs['study-prop']=GL.bk
import salon as SL_
EN2={'화이트':'white','네이비':'navy','블랙':'black','레드':'red','주황':'orange','핑크':'pink'}
for k,v in EN2.items():jobs['robe-hat-'+v]=SL_.s2(k);jobs['robe-outfit-'+v]=SL_.bath(k)
jobs['robe-prop']=SL_.dk
def doc(g,base=False):return svg(['x'],[('x','',g)],VB2,base) 
import draw
def doc(g,base=False):
    b=f'<image href="data:image/webp;base64,{b64}" width="436" height="854"/>' if base else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB2[0]} {VB2[1]} {VB2[2]} {VB2[3]}">{b}{g}</svg>'
with sync_playwright() as p:
    br=p.chromium.launch();g=br.new_page(viewport={'width':730,'height':900},device_scale_factor=1.2);tot=0
    def r(s):
        g.set_content('<style>@font-face{font-family:Lexend;font-weight:800;src:url(data:font/woff2;base64,'+base64.b64encode(open(GL.F,'rb').read()).decode()+')}*{margin:0}html,body{background:transparent}svg{display:block;width:730px;height:900px}</style>'+s);g.wait_for_timeout(60)
        return Image.open(io.BytesIO(g.screenshot(omit_background=True)))
    for n,x in jobs.items():r(doc(x)).save(OUT+n+'.webp',quality=90,method=6);tot+=os.path.getsize(OUT+n+'.webp')
    o,h=stripe('파랑');r(doc(o+h+turtle,True)).save(OUT+'pajama.webp',quality=88,method=6)
    o,h=satin('블랙');r(doc(o+h,True)).save(OUT+'satin.webp',quality=88,method=6)
    r(doc(HP.bagb()+HP.study('블랙')+HP.strapl()+GL.glasses('실버')+GL.bk,True)).save(OUT+'study.webp',quality=88,method=6)
    r(SL_.fig(SL_.bath('화이트'),SL_.s2('화이트'),SL_.dk,cut=1,vb='-147 -20 730 900')).save(OUT+'robe.webp',quality=88,method=6)
    s=Image.new('RGB',(5*365,900),'#F7CBD0')
    for i,c in enumerate(EN):
        for j,f in enumerate((stripe,satin)):
            o,h=f(c);im=r(doc(o+h+(turtle if j==0 else ''),True)).resize((365,450));s.paste(im,(i*365,j*450),im)
    s.save('/tmp/pjall.png');print(len(jobs),tot//1024,'KB');br.close()
