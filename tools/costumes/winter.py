from snack2 import *
WP={'orange':('#FF7A2F','#D95C17','#FFA266'),'black':('#3A3D48','#24262F','#6C7183'),'white':('#F6EEDD','#D8CCB2','#FFFFFF'),'pink':('#F7A9B3','#DD8290','#FFD3D9')}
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
    x+=f'<path d="M212,560V640" stroke="{INK}" stroke-width="9"/><rect x="202" y="626" width="20" height="30" rx="7" fill="#E3E7EE" {T}/><g transform="translate(290,684)"><rect x="-26" y="-11" width="52" height="23" rx="5" fill="#FFFDF6" {T}/>{tx("TALKY",0,6,13,INK)}</g>'
    return outfit(x)
def shortp(c):return puffer(WP[c])
def boots(c=('#CF9A62','#A87343','#7C5230')):
    b,s,k=c
    d="M54,790 C50,816 34,828 32,850 C30,868 42,876 60,876 H182 C200,876 208,866 206,850 C204,830 202,812 202,790Z"
    x=shape(d,b,s,dab(k,9,40,800,200,860,7,(4,9),.28)+f'<path d="M70,812 C64,826 54,834 50,844" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4"/>')
    x+=f'<path d="M128,800 V828 Q92,832 70,862M128,828 Q166,832 188,862" fill="none" stroke="{k}" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 7"/><path d="M34,858 Q34,876 60,876 H182 Q204,876 205,858 Q120,868 34,858Z" fill="#F3E7C9" {T}/>'
    x+=fluff([(58+i*17.500,790+(2 if i%2 else 0)) for i in range(9)],15,'#FFFDF6','#D6CDB6')
    return mir(x)
KO_={'orange':'주황','black':'블랙','white':'크림','pink':'핑크'}
CH=('#8A5A3A','#66402A','#432818')
if __name__=='__main__':
    BG={'orange':'#A9CBEA','black':'#F4E04D','white':'#F7A9B3','pink':'#C4F075'}
    h=f'<section class="w"><div class="big" style="--c:#A9CBEA">{fig(muffs(),shortp("orange"),boots())}</div><h2><i>1</i>숏패딩</h2><p>귀마개, 숏패딩, 양털부츠</p></section><section class="w"><div class="big" style="--c:#BFE0D3">{fig(boots(CH),longp("orange"))}</div><h2><i>2</i>롱패딩</h2><p>롱패딩, 초코 양털부츠</p></section>'
    for f,bt in((shortp,boots()),(longp,boots(CH))):h+='<div class="r">'+''.join(f'<div class="s" style="--c:{BG[c]}">{fig(muffs(),f(c),bt) if f is shortp else fig(bt,f(c))}<b>{KO_[c]}</b></div>' for c in WP)+'</div>'
    css='@font-face{font-family:Lexend;font-weight:800;src:url(file://'+F+')}*{box-sizing:border-box;margin:0}body{width:1440px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:1fr 1fr;gap:20px 24px}.big{border:3px solid #111827;border-radius:32px;overflow:hidden;background:linear-gradient(var(--c) 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.big svg{width:100%;height:680px;display:block}h2{font-size:31px;font-weight:900;margin-top:14px;display:flex;gap:11px;align-items:center}h2 i{font-style:normal;background:#111827;color:#fff;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-size:22px}p{font-size:19px;margin-top:4px}.r{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}.s{background:var(--c);border:2px solid #111827;border-radius:18px;padding:8px 2px 10px;text-align:center;font-size:17px}.s svg{width:100%;height:210px;display:block}'
    open('g.html','w').write(f'<meta charset=utf-8><style>{css}</style>{h}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':300},device_scale_factor=1.3);g.goto('file:///home/claude/cos/g.html');g.wait_for_timeout(700);g.screenshot(path='winter-padding.png',full_page=True);b.close()
