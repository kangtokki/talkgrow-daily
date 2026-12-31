import cv2,numpy as np,base64
from PIL import Image
from playwright.sync_api import sync_playwright
im=Image.open('/home/claude/talkgrow-daily/assets/v2/full1.webp').convert('RGBA')
P=60;a=np.zeros((854+2*P,436+2*P),np.uint8);a[P:P+854,P:P+436]=np.array(im)[...,3]
def path(m,blur,eps=.9):
    m=cv2.resize(m,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC);m=cv2.GaussianBlur(m,(0,0),blur*3);_,b=cv2.threshold(m,127,255,cv2.THRESH_BINARY)
    cs,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(cs,key=cv2.contourArea);c=cv2.approxPolyDP(c,eps*3,True)[:,0]/3-P
    n=len(c);d=''  # 중점을 지나는 부드러운 곡선
    mid=lambda p,q:(p+q)/2
    s=mid(c[-1],c[0]);d=f'M{s[0]:.1f},{s[1]:.1f}'
    for k in range(n):
        e=mid(c[k],c[(k+1)%n]);d+=f'Q{c[k][0]:.1f},{c[k][1]:.1f} {e[0]:.1f},{e[1]:.1f}'
    return d+'Z'
body=path(a,6)
h=a.copy();yy,xx=np.mgrid[0:h.shape[0],0:h.shape[1]];x=xx-P;y=yy-P
chin=(y>480)&(((x-212)/190)**2+((y-395)/172)**2>1);h[chin]=0;h[y>566]=0
# 볼 털은 매끈하게
el=((((x-212)/196)**2+((y-400)/168)**2)<=1);h[(y>290)&~el]=0;h[el]=255
head=path(h,7)
F='/home/claude/npm/node_modules/@fontsource/'
f64=base64.b64encode(open(F+'bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2','rb').read()).decode()
I='#111827'
H=lambda s,c=I,e='':f'<svg viewBox="-2 -4 440 572" style="height:{s}em;{e}"><path d="{head}" fill="{c}"/></svg>'
B=lambda s,c=I,e='':f'<svg viewBox="-2 -4 440 862" style="height:{s}em;{e}"><path d="{body}" fill="{c}"/></svg>'
# 말풍선: 토끼 머리에 꼬리
bub=lambda s,c=I,d='#FFFDF6',e='':f'<svg viewBox="-2 -4 440 640" style="height:{s}em;{e}"><path d="{head}" fill="{c}"/><path d="M70,470 C80,560 60,600 20,628 C100,626 160,596 196,540Z" fill="{c}"/><g fill="{d}"><circle cx="124" cy="404" r="27"/><circle cx="212" cy="404" r="27"/><circle cx="300" cy="404" r="27"/></g></svg>'
W=lambda x:f'<span class="w">{x}</span>'
O=[('1','서 있는 토키 그림자','한쪽 접힌 귀에 전신 모양',lambda:W(B(1.22,e='margin:0 .16em -.17em 0')+'TalkyGrow'),lambda c,d:B(.86,c)),
('2','o가 토끼 머리','글자 속에 그림자를 통째로',lambda:W('TalkyGr'+H(1.0,e='margin:0 .015em -.02em')+'w'),lambda c,d:H(.74,c)),
('3','말풍선 토끼','토끼 머리가 그대로 말풍선',lambda:W(bub(1.02,e='margin:0 .14em -.16em 0')+'TalkyGrow'),lambda c,d:bub(.74,c,d))]
sec=''
for k,n,de,lk,ic in O:
    sec+=f'<section><h2><i>{k}</i>{n}<small>{de}</small></h2><div class="row"><div class="big">{lk()}</div><div class="ap" style="background:#F7CBD0">{ic(I,"#F7CBD0")}</div><div class="ap" style="background:{I}">{ic("#FFFDF6",I)}</div><div class="ap" style="background:#C4F075">{ic(I,"#C4F075")}</div><div class="col"><div class="hd">{lk()}</div><div class="fv">{ic(I,"#fff")}</div></div></div></section>'
css=f'@font-face{{font-family:B;src:url(data:font/woff2;base64,{f64})}}*{{box-sizing:border-box;margin:0}}body{{width:1440px;padding:28px 30px;background:#FFFDF6;color:{I};font-family:"Noto Sans CJK KR"}}section{{margin-bottom:26px}}h2{{font-size:28px;font-weight:900;display:flex;gap:12px;align-items:center;margin-bottom:12px}}h2 i{{font-style:normal;background:{I};color:#fff;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:21px}}small{{font-size:19px;font-weight:500}}.w{{font-family:B;font-weight:800;letter-spacing:-.035em;white-space:nowrap;display:inline-block;line-height:1.3}}.w svg{{display:inline-block;vertical-align:baseline}}.row{{display:flex;gap:16px;align-items:stretch}}.big{{flex:1;background:#F7CBD0;border-radius:26px;display:grid;place-items:center;font-size:92px;height:200px}}.ap{{width:150px;height:150px;align-self:center;border-radius:36px;display:grid;place-items:center;font-size:150px;line-height:0;border:2px solid {I}}}.col{{display:grid;align-content:center;gap:16px;width:190px}}.hd{{background:#F7CBD0;border-radius:12px;padding:8px 12px;font-size:28px}}.fv{{font-size:36px;line-height:0;width:44px;height:44px;border-radius:10px;background:#fff;border:1.5px solid {I};display:grid;place-items:center}}'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.35);g.set_content(f'<meta charset=utf-8><style>{css}</style>{sec}');g.wait_for_timeout(500);g.screenshot(path='logo-silhouette.png',full_page=True);b.close()
