from playwright.sync_api import sync_playwright
import base64
A='../../assets/calendar/carrot-vivid.png'
car='data:image/png;base64,'+base64.b64encode(open(A,'rb').read()).decode();I='#111827'
s=f'stroke="{I}" stroke-linecap="round" stroke-linejoin="round"'
from PIL import Image;import io
im=Image.open(A).convert('RGBA');al=im.split()[3]
def sil(c,o=1):
    x=Image.new('RGBA',im.size,c);x.putalpha(al.point(lambda v:int(v*o)));b=io.BytesIO();x.save(b,'PNG');return '<img src="data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()+'">'
import cv2,numpy as np
m=np.array(al);cs,_=cv2.findContours((cv2.GaussianBlur(m,(0,0),im.width*.012)>120).astype(np.uint8)*255,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(cs,key=cv2.contourArea);c=cv2.approxPolyDP(c,im.width*.004,True)[:,0]
d='M'+' '.join(f'{x},{y}' for x,y in c)+'Z';W0=im.width
dash=f'<svg viewBox="{-W0*.06} {-W0*.06} {W0*1.12} {im.height+W0*.12}"><path d="{d}" fill="none" stroke="#9A927F" stroke-width="{W0*.045}" stroke-dasharray="{W0*.075} {W0*.075}" stroke-linecap="round" stroke-linejoin="round"/></svg>'
O=[('1','당근 그림자','받을 수 있었던 당근 자리',sil('#E6DFCE')),('2','점선 당근','아직 비어 있는 자리',dash),('3','작은 점','아무 그림 없이 점 하나','<em></em>')]
days=[(14,'n'),(15,'n'),(16,'c'),(17,'c'),(18,'m'),(19,'c'),(20,'c'),(21,'c'),(22,'m'),(23,'c'),(24,'c'),(25,'m'),(26,'m'),(27,'c'),(28,'m'),(29,'m'),(30,'m'),(31,'t'),(0,'e'),(0,'e'),(0,'e')]
def cal(ic):
    return '<div class="cal">'+''.join(f'<b>{d}</b>' for d in '월화수목금토일')+''.join(f'<span class="{k}">'+({'c':f'<img src="{car}">','m':ic}.get(k,str(n) if n else ''))+'</span>' for n,k in days)+'</div>'
def wk(ic):
    return '<div class="wk">'+''.join(f'<i class="{c}">{x}</i>' for c,x in(('c',f'<img src="{car}">'),('m',ic),('m',ic),('t','목'),('f','금'),('f','토'),('f','일')))+'</div>'
h=''.join(f'<section><h2><i>{k}</i>{n}</h2><p>{d}</p><div class="r">{wk(ic)}{cal(ic)}</div></section>' for k,n,d,ic in O)
css=f'*{{box-sizing:border-box;margin:0}}body{{width:1440px;padding:28px;background:#FFFDF6;color:{I};font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:repeat(3,1fr);gap:22px}}h2{{font-size:28px;font-weight:900;display:flex;gap:11px;align-items:center}}h2 i{{font-style:normal;background:{I};color:#fff;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:21px}}p{{font-size:18.500px;margin:5px 0 14px}}.r{{display:flex;gap:12px}}.wk{{background:#F7CBD0;border-radius:20px;padding:14px 12px;display:grid;gap:8px;align-content:center}}.wk i{{font-style:normal;width:46px;height:46px;border-radius:50%;border:2px solid {I};display:grid;place-items:center;font-weight:800;font-size:17px;background:{I};color:#fff}}.wk .c{{background:{I}}}.wk .m{{background:#FFFDF6}}.wk .t{{background:#C4F075;color:{I}}}.wk svg{{width:36px;height:36px}}.wk img{{width:36px;height:36px;object-fit:contain}}.cal{{flex:1;background:{I};border:3px solid {I};border-radius:14px;overflow:hidden;display:grid;grid-template-columns:repeat(7,1fr);gap:1.500px;grid-template-rows:36px;grid-auto-rows:1fr}}.cal b{{color:#fff;font-size:14px;display:grid;place-items:center}}.cal span{{background:#FFFDF6;display:grid;place-items:center;font-size:16px;font-weight:700;color:#4B5563}}.cal .e{{background:#E1EAE2}}.cal .t{{background:#C4F075;color:{I}}}.cal svg,.cal img{{width:40px;height:40px;object-fit:contain}}em{{display:block;width:9px;height:9px;border-radius:50%;background:#CFC7B4}}'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.35);g.set_content(f'<meta charset=utf-8><style>{css}</style>{h}');g.wait_for_timeout(400);g.screenshot(path='missed-day.png',full_page=True);b.close()
