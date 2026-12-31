# 온보딩 첫 장: 토키 얼굴을 찌그러뜨리지 않고 기울여 크게 (시그니처 졸린 표정 toki1)
import numpy as np,sys
from PIL import Image,ImageFilter
R='/home/claude/talkgrow-daily/assets/v2/'
def tilt(out,n=1,th=-13,W=1240,H=1640,s=3.12,cx=610,cy=1262):
    i=Image.open(R+f'toki{n}.webp').convert('RGBA');a=np.array(i).astype(float);al=a[...,3:]/255
    pm=Image.fromarray((a[...,:3]*al+17*(1-al)).astype('uint8'))
    t=np.radians(-th);c,d=np.cos(t)/s,np.sin(t)/s;M=(c,-d,225-c*cx+d*cy,d,c,400-d*cx-c*cy)
    f=lambda im,fill:im.transform((W,H),Image.AFFINE,M,Image.BICUBIC,fillcolor=fill)
    rgb=f(pm,(17,17,17)).filter(ImageFilter.UnsharpMask(4,60,3));A=f(i.getchannel('A'),0).point(lambda v:max(0,min(255,int((v-128)*2.4+128))))
    rgb.putalpha(A);rgb.save(out,quality=88,method=6);return rgb
if __name__=='__main__':
    im=tilt(R+'toki-close.webp');S=Image.new('RGB',(W:=1240,1640),'#F4E04D');S.paste(im,(0,0),im);S.resize((620,820)).save('/tmp/m.png')
