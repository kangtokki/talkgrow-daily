import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import map_coordinates,gaussian_filter
R='/home/claude/talkgrow-daily/assets/v2/'
def squish(n,out,W=1180,H=1690,th=-15,s=3.5,cx=556,cy=1240,a=.7,k=.29,bul=.34):
    i=Image.open(R+f'toki{n}.webp').convert('RGBA');A=np.array(i).astype(float);al=A[...,3]/255
    P=60;rgb=np.pad(A[...,:3]*al[...,None]+17*(1-al[...,None]),((P,P),(P,P),(0,0)),constant_values=17);al=np.pad(al,P)
    # 잘린 턱 아래는 몸처럼 이어 준다
    b=P+556;al[b:]=0
    Y,X=np.mgrid[0:H,0:W].astype(float)
    X=W-1-X;dy0=np.clip((cy-520)-Y,0,None);Y=Y-dy0*.75   # 왼쪽 벽에 눌린다. 귀도 위에서 눌려 짧아진다
    w=a*W;u=np.clip((X-w)/(W-w),0,.994)
    x=np.where(X>w,w-(W-w)*k*np.log(1-u)*1.0+(X-w)*0,X)       # 오른쪽 벽에 눌린다
    x=np.where(X>w,w+((x-w)*u+(X-w)*(1-u)),x)                    # 경계는 부드럽게
    wy=np.clip((Y-(cy-640))/330,0,1);wy=wy*wy*(3-2*wy);x=X+(x-X)*wy   # 귀는 눌리지 않고 화면 밖으로
    yc=cy+230;y=yc+(Y-yc)*(1-bul*u**1.6*np.exp(-((Y-yc)/620)**2)) # 눌린 만큼 위아래로 퍼진다
    t=np.radians(th);dx,dy=-(x-cx)/s,(y-cy)/s
    sx=np.cos(t)*dx+np.sin(t)*dy+225+P;sy=-np.sin(t)*dx+np.cos(t)*dy+390+P
    f=lambda c:map_coordinates(c,[sy,sx],order=3,mode='nearest')
    al2=map_coordinates(al,[sy,sx],order=1,mode='constant');o=np.stack([f(rgb[...,c]) for c in range(3)],-1)
    o=np.clip(o,0,255);im=Image.fromarray(o.astype('uint8')).filter(ImageFilter.UnsharpMask(4,70,3))
    m=np.clip((al2-.5)*3+.5,0,1);r=np.dstack([np.array(im),m*255]).astype('uint8');im=Image.fromarray(r)
    # 화면에 닿은 볼: 넓게 눌린 자국과 빛
    q=Image.new('RGBA',(W,H),(0,0,0,0));D=ImageDraw.Draw(q);Yc=yc+128
    D.ellipse((W-150,Yc-215,W+150,Yc+215),fill=(247,169,179,105));q=q.filter(ImageFilter.GaussianBlur(20))
    e=Image.new('RGBA',(W,H),(0,0,0,0));D=ImageDraw.Draw(e);D.ellipse((W-84,Yc-150,W+84,Yc+150),fill=(253,214,218,255),outline=(233,132,146,255),width=7)
    for (y0,l) in((-80,34),(-14,48),(54,34)):D.line((W-58,Yc+y0+l,W-58+l*.7,Yc+y0),fill=(255,255,255,255),width=10)
    q.alpha_composite(e);q.putalpha(Image.fromarray((np.array(q)[...,3]*m[:,::-1]).astype('uint8')));im.alpha_composite(q.transpose(Image.FLIP_LEFT_RIGHT))
    im.save(out,quality=88,method=6);return im
if __name__=='__main__':
    S=Image.new('RGB',(2*600,870),'#F4E04D')
    for j,n in enumerate((1,3)):
        i=squish(n,f'/tmp/sq{n}.webp').resize((590,845));S.paste(i,(j*600,5),i)
    S.save('/tmp/m.png')
