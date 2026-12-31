from robe import *
SIL="M58,306 C30,226 66,136 140,100 C176,72 258,72 292,102 C364,140 394,228 366,306 Q212,232 58,306Z"
def rope(c,pts):
    R,RS,wf,tr=RC[c];o=''
    for x,y,w,h in pts:  # 위에서 아래로, 아래 매듭이 위를 덮는다
        d=f"M{x-w},{y+h*.55} C{x-w-9},{y-h*.25} {x+w-22},{y-h} {x+w-2},{y-h*.72} C{x+w+11},{y-h*.1} {x-w+26},{y+h*1.02} {x-w},{y+h*.55}Z"
        o+=shape(d,R,RS,dots(wf)+f'<path d="M{x-w+7},{y+h*.32} C{x-w+16},{y-h*.12} {x+w-26},{y-h*.7} {x+w-4},{y-h*.52}" fill="none" stroke="{tr}" stroke-width="7"/>')
    return o
def s1(c):  # 앞에서 꼬아 뒤로 넘긴다
    R,RS,wf,tr=RC[c]
    f=''.join(mir(f'<path d="{d}" fill="none" stroke="{tr}" stroke-width="8"/>') for d in("M46,268 C96,226 150,222 196,250","M62,176 C112,160 166,184 200,226"))
    l=mir(f'<path d="M50,240 C104,198 160,206 198,240M84,140 C132,134 176,164 202,208M52,300 C98,262 150,250 200,262" fill="none" {T}/>')
    x=shape(SIL,R,RS,dots(wf)+f)+l
    x+=rope(c,[(216,112,66,50),(214,162,55,46),(212,206,43,38),(212,238,31,29)])
    return x+f'<path d="M58,306 Q212,232 366,306" fill="none" {S}/>'
def s2(c):  # 한쪽으로 겹쳐 감고 옆에 끼워 넣는다
    R,RS,wf,tr=RC[c]
    x=shape(SIL,R,RS,dots(wf)+f'<path d="M150,96 C240,110 320,170 358,272" fill="none" stroke="{tr}" stroke-width="9"/>')
    x+=f'<path d="M196,80 C274,96 346,160 374,244" fill="none" {T}/>'
    a="M58,306 C28,222 66,136 140,100 C190,112 296,150 352,236 C366,262 368,288 366,306 Q280,254 206,260 Q120,268 58,306Z"
    x+=shape(a,R,RS,dots(wf)+f'<path d="M44,250 C120,206 250,204 366,290M74,158 C160,146 268,170 346,240" fill="none" stroke="{tr}" stroke-width="9"/>')
    x+=f'<path d="M50,230 C120,188 236,184 340,246M100,128 C176,126 252,148 304,182M56,272 C120,232 220,222 316,254" fill="none" {T}/>'
    # 끼워 넣은 끝자락
    x+=shape("M318,214 C340,190 384,190 398,212 C412,236 396,270 368,276 C340,280 306,250 318,214Z",R,RS,dots(wf)+f'<path d="M326,232 C352,214 380,224 392,250" fill="none" stroke="{tr}" stroke-width="8"/>')+f'<path d="M330,252 C346,230 372,232 382,262M338,208 C358,204 378,212 390,228" fill="none" {T}/>'
    return x
if __name__=='__main__':
    big=fig(bath('화이트'),s2('화이트'),dk,cut=1,vb='-150 20 736 860')
    h=f'<section class="big">{big}</section><section><h2>샤워가운 토키</h2><p>미용실 수건 + 보들보들 호텔 가운 + 오리</p><div class="r">'+''.join(f'<div class="s">{fig(x,cut=c)}<b>{n}</b></div>' for n,x,c in(('돌돌 감은 수건',s2('화이트'),1),('보들보들 가운',bath('화이트'),0),('오리',dk,0)))+'</div><h3>색 6가지</h3><div class="r k">'+''.join(f'<div class="s">{fig(bath(x),s2(x),dk,cut=1,vb="-150 40 736 830")}<b>{x}</b></div>' for x in RC)+'</div></section>'
    css='*{box-sizing:border-box;margin:0}body{width:1400px;padding:30px;background:#FFFDF6;color:#111827;font-family:"Noto Sans CJK KR";display:grid;grid-template-columns:590px 1fr;gap:28px;align-items:center}.big{border:3px solid #111827;border-radius:36px;overflow:hidden;background:linear-gradient(#F4E04D 0 86%,#111827 86% calc(86% + 3px),#8CCB6A calc(86% + 3px))}.big svg{width:100%;height:700px;display:block}h2{font-size:38px;font-weight:900}p{font-size:21px;margin:4px 0 16px}h3{font-size:24px;margin:20px 0 10px}.r{display:grid;grid-template-columns:repeat(3,1fr);gap:11px}.r.k{gap:9px}.k .s svg{height:178px}.s{background:#fff;border:2px solid #111827;border-radius:20px;padding:8px 2px 11px;text-align:center;font-size:18px}.s svg{width:100%;height:220px;display:block}'
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1400,'height':300},device_scale_factor=1.4);g.set_content(f'<meta charset=utf-8><style>{css}</style>{h}');g.wait_for_timeout(500);g.screenshot(path='bathrobe-toki.png',full_page=True);b.close()
