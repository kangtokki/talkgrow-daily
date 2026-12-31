from snack2 import *
WP={'orange':('#FF7A2F','#D95C17','#FFA266'),'black':('#3A3D48','#24262F','#6C7183'),'beige':('#E6D3AE','#C4AC80','#FBF0D6'),'sky':('#A9D3EE','#7FB0D3','#DDF0FB'),'pink':('#F7A9B3','#DD8290','#FFD9DE'),'yellow':('#F7D94C','#D9B224','#FFF2AE')}
def mark(x,y,k=1):  # 가슴의 당근 자수 마크
    return f'<g transform="translate({x},{y}) scale({k})"><rect x="-23" y="-25" width="46" height="50" rx="13" fill="#FFFDF6" {T}/><rect x="-17" y="-19" width="34" height="38" rx="8" fill="none" stroke="#C9BFA8" stroke-width="2.500" stroke-dasharray="5 4"/></g>'+carrot(x,y+1,.46*k,8)
def longp(c):
    b,s,l=WP[c];x=''
    body="M106,530 C80,558 74,588 72,604 C54,616 50,640 58,652 C40,664 36,690 46,702 C28,714 26,740 36,752 C26,764 28,780 38,788 Q212,826 386,788 C396,780 398,764 388,752 C398,740 396,714 378,702 C388,690 384,664 366,652 C374,640 370,616 352,604 C350,588 344,558 318,530Z"
    q=''.join(f'<path d="M24,{y-14} Q212,{y+26} 400,{y-14}" fill="none" stroke="{l}" stroke-width="13" stroke-linecap="round" transform="translate(0,17)" opacity=".75"/>' for y in(560,612,660,710,760))
    x+=shape(body,b,s,q+chinsh())+''.join(f'<path d="M{a},{y} Q212,{y+38} {424-a},{y}" fill="none" {T}/>' for a,y in((74,604),(58,652),(46,702),(36,752)))
    x+=f'<path d="M212,560V802" stroke="{INK}" stroke-width="17"/><path d="M212,560V798" stroke="#E3E7EE" stroke-width="8"/><path d="M212,566V798" stroke="{INK}" stroke-width="8" stroke-dasharray="2.500 5.500"/>'
    x+=mir(f'<path d="M90,712 L122,740" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>')
    slv="M126,532 C84,544 58,560 46,574 C22,582 6,602 4,616 C-18,626 -34,650 -28,664 Q8,704 72,708 C98,696 100,672 98,660 C112,646 112,612 112,590Z"
    x+=mir(shape(slv,b,s,f'<path d="M58,582 Q84,612 112,616M16,624 Q48,656 96,662" fill="none" stroke="{l}" stroke-width="12" stroke-linecap="round" opacity=".75"/>',out=slv[:-1])+f'<path d="M46,574 Q74,606 112,610M4,616 Q40,652 98,660" fill="none" {T}/>')
    x+=shape("M84,520 C62,560 92,618 150,630 Q212,642 274,630 C332,618 362,560 340,520Z",b,s,f'<path d="M100,578 Q212,632 324,578" fill="none" stroke="{l}" stroke-width="11" opacity=".8"/>')
    x+=f'<path d="M212,560V640" stroke="{INK}" stroke-width="9"/><rect x="202" y="626" width="20" height="30" rx="7" fill="#E3E7EE" {T}/>'+mark(276,674,1.18)
    return outfit(x)
def shortp(c):
    x=puffer(WP[c]);a=x.index('<g transform="translate(288,694)">');b=x.index('</g>',a)+4
    return x[:a]+mark(276,670,1.18)+x[b:]
BC={'camel':('#CF9A62','#A87343','#7C5230','#FFFDF6'),'choco':('#8A5A3A','#66402A','#432818','#F3E7C9'),'black':('#3A3D48','#24262F','#15161C','#D9DCE4'),'gray':('#A9ADB8','#858A97','#5F6472','#FFFDF6'),'pink':('#F3A0B0','#D47C8E','#A65566','#FFFDF6'),'sky':('#A9D3EE','#7FB0D3','#4F86AB','#FFFDF6')}
def boots(c='camel'):
    b,s,k,f=BC[c]
    d="M54,790 C50,816 34,828 32,850 C30,868 42,876 60,876 H182 C200,876 208,866 206,850 C204,830 202,812 202,790Z"
    x=shape(d,b,s,dab(k,9,40,800,200,860,7,(4,9),.28)+f'<path d="M70,812 C64,826 54,834 50,844" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/>')
    x+=f'<path d="M128,800 V828 Q92,832 70,862M128,828 Q166,832 188,862" fill="none" stroke="{k}" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 7"/><path d="M34,858 Q34,876 60,876 H182 Q204,876 205,858 Q120,868 34,858Z" fill="#F3E7C9" {T}/>'
    return mir(x+fluff([(58+i*17.500,790+(2 if i%2 else 0)) for i in range(9)],15,f,'#CFC6B0'))
def slip(c='camel'):  # 발목이 없는 털 슬리퍼
    b,s,k,f=BC[c]
    d="M50,826 C34,836 30,848 32,858 C34,872 46,876 60,876 H182 C198,876 206,868 206,856 C206,842 204,834 200,826Z"
    x=shape(d,b,s,dab(k,7,40,834,200,866,9,(4,9),.28)+'<path d="M52,840 C46,846 45,852 47,858" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>')
    x+=f'<path d="M34,860 Q36,876 60,876 H182 Q204,876 205,860 Q120,870 34,860Z" fill="#F3E7C9" {T}/>'
    return mir(x+fluff([(54+i*18,830+(2 if i%2 else 0)) for i in range(9)],14,f,'#CFC6B0'))
KO_={'orange':'주황','black':'블랙','beige':'베이지','sky':'하늘색','pink':'핑크','yellow':'노랑'}
KB={'camel':'카멜','choco':'초코','black':'블랙','gray':'회색','pink':'핑크','sky':'하늘색'}
if __name__=='__main__':
    BG=['#A9CBEA','#F4E04D','#F7A9B3','#C4F075'];B2=BG+['#BFE0D3','#F7CBD0']
    sec=lambda n,p,it:f'<section><h2>{n}<em>당근 {p}</em></h2><div class="r n{len(it)}">'+''.join(f'<div class="s" style="--c:{c}">{g}<b>{t}</b></div>' for t,g,c in it)+'</div></section>'
    foot=lambda g:fig(g)
    from snack import glossy
    P2=['#A9CBEA','#F4E04D','#F7A9B3','#C4F075','#BFE0D3','#A9CBEA']
    row=lambda n,p,f:sec(n,p,[(KO_[c],fig(f(c)),P2[i]) for i,c in enumerate(WP)])
    h=row('숏패딩',32,shortp)+row('롱패딩',36,lambda c:boots('camel')+longp(c))+row('유광 패딩',34,lambda c:glossy(KO_[c]))+sec('양털부츠',16,[(KB[c],foot(boots(c)),B2[i]) for i,c in enumerate(BC)])
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}*{box-sizing:border-box;margin:0}body{width:1440px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;gap:26px}h2{font-size:31px;font-weight:900;margin-bottom:12px;display:flex;gap:12px;align-items:center}h2 em{font-style:normal;font-size:17px;font-weight:800;border:2px solid #111827;border-radius:99px;padding:3px 12px;background:#F4E04D}.r{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.n6{grid-template-columns:repeat(6,1fr);gap:12px}.s{background:var(--c);border:3px solid #111827;border-radius:26px;padding:12px 4px 12px;text-align:center;font-size:20px}.s svg{width:100%;height:400px;display:block}.n6 svg{height:270px}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.3);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='winter-padding.png',full_page=True);b.close()
