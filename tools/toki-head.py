# 얼굴만 쓰는 토키(assets/v2/head1·4.webp): toki1·toki4는 턱 아래에서 잘려 있어서 밑선을 이어 그린다 (R-145). 필요: pip install pillow numpy
from PIL import Image,ImageDraw
import numpy as np
for n in(1,4):
    a=Image.open(f'assets/v2/toki{n}.webp').convert('RGBA');A=np.array(a).astype(int);ys=np.arange(534,559);out=[];inn=[]
    for y in ys:
        r=A[y];op=np.where(r[:,3]>128)[0];L,R=op.min(),op.max();dk=r[:,:3].sum(1)<230;l,q=L,R
        while dk[l] or l<L+3:l+=1
        while dk[q] or q>R-3:q-=1
        out.append((L,R));inn.append((l,q))
    out=np.array(out);inn=np.array(inn);cx=out.mean(0).sum()/2;K=8;H=600;S=Image.new('RGBA',(450*K,H*K),(0,0,0,0));hw=lambda e:(e[:,1]-e[:,0]+1)/2
    # 반폭의 제곱을 y의 이차식으로 이어 타원꼴 바닥을 얻는다
    po,pi=(np.polyfit(ys,hw(e)**2,2) for e in(out,inn));ro,ri=(min(r.real for r in np.roots(p) if r.real>559) for p in(po,pi))
    sh=tuple(int(v) for v in np.median(A[556:559,inn[-1][0]+6:inn[-1][0]+30,:3].reshape(-1,3),0));ink=tuple(int(v) for v in A[556,out[-3][0]+8,:3]);d=ImageDraw.Draw(S)
    def poly(p,root,bot,col):
        Y=np.linspace(556,bot,400);w=np.sqrt(np.clip(np.polyval(p,556+(Y-556)*(root-556)/(bot-556)),0,None))
        d.polygon([((cx+.5-k)*K,y*K) for y,k in zip(Y,w)]+[((cx+.5+k)*K,y*K) for y,k in zip(Y[::-1],w[::-1])],fill=col+(255,))
    poly(po,ro,ro,ink);poly(pi,ri,ro-9,sh)
    B=np.array(S.resize((450,H),Image.LANCZOS));B[:558]=0;o=Image.new('RGBA',(450,H),(0,0,0,0));o.alpha_composite(Image.fromarray(B));o.alpha_composite(a.crop((0,0,450,559)))
    o.crop((0,0,450,int(ro)+6)).save(f'assets/v2/head{n}.webp',quality=92,method=6)
