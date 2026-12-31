import base64
from playwright.sync_api import sync_playwright
F='/home/claude/npm/node_modules/@fontsource/';f64=base64.b64encode(open(F+'bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2','rb').read()).decode();I='#111827'
# 좌표: o의 x높이 = 0..100, 기준선 = 100
EAR=lambda x,y,s=1,flip=1:f'<g transform="translate({x},{y}) scale({s*flip},{s})"><path d="M-22,4 C-34,-22 -36,-60 -20,-64 C-4,-66 2,-30 -2,2Z"/><path d="M4,2 C4,-24 10,-52 26,-54 C42,-54 52,-40 49,-28 C47,-20 38,-20 31,-27 C30,-16 27,-6 22,6Z"/></g>'
def back(hole):  # 뒷모습: 몸이 o, 꼬리가 o의 구멍
    return f'<path fill-rule="evenodd" d="M50,-2 C82,-2 99,26 99,56 C99,86 80,102 50,102 C20,102 1,86 1,56 C1,26 18,-2 50,-2Z M50,40 C39,40 31,49 31,60 C31,72 39,80 50,80 C61,80 69,72 69,60 C69,49 61,40 50,40Z"/><ellipse cx="50" cy="-12" rx="33" ry="27"/>{EAR(48,-30,.86)}<ellipse cx="17" cy="96" rx="17" ry="8"/><ellipse cx="83" cy="96" rx="17" ry="8"/>'
def side(hole):  # 옆모습: 엉덩이가 o, 머리는 w 위로
    return f'<path fill-rule="evenodd" d="M46,-2 C80,-2 99,20 99,52 C99,84 80,102 48,102 C18,102 0,82 0,52 C0,20 16,-2 46,-2Z M49,28 C37,28 29,38 29,52 C29,66 37,75 49,75 C61,75 70,66 70,52 C70,38 61,28 49,28Z"/><path d="M52,2 C62,-34 86,-48 108,-44 C130,-40 140,-24 134,-13 C128,-4 112,-6 98,14Z"/><path d="M84,-36 C66,-44 38,-60 32,-78 C32,-92 52,-90 68,-76 C82,-64 94,-50 98,-40Z"/><path d="M98,-40 C92,-58 80,-84 90,-96 C102,-102 114,-80 114,-42Z"/><circle cx="-4" cy="78" r="14"/><path d="M52,102 H100 C108,102 108,88 98,86 L76,82Z"/>'
def hang(hole):  # 앞모습: 머리가 o, 아래로 몸
    return f'<path fill-rule="evenodd" d="M50,-2 C82,-2 101,20 101,50 C101,80 82,102 50,102 C18,102 -1,80 -1,50 C-1,20 18,-2 50,-2Z M50,27 C36,27 28,37 28,50 C28,63 36,73 50,73 C64,73 72,63 72,50 C72,37 64,27 50,27Z"/>{EAR(48,4,1.02)}<path d="M28,92 C14,104 2,114 6,122 C12,130 22,122 27,116 L26,140 C22,150 28,154 38,154 C46,154 48,150 47,143 H53 C52,150 54,154 62,154 C72,154 78,150 74,140 L73,116 C78,122 88,130 94,122 C98,114 86,104 72,92Z"/>'
X=.545  # x높이(em)
def o(f,c=I,v=(-18,-100,170,262),ml=.0,mr=.0):
    k=X/104;w,h=v[2]*k,v[3]*k;b=(v[1]+v[3]-102)*k
    return f'<svg viewBox="{v[0]} {v[1]} {v[2]} {v[3]}" style="width:{w:.3f}em;height:{h:.3f}em;margin:0 {mr-(v[0]+v[2]-100)*k+.03:.3f}em {-b:.3f}em {ml+v[0]*k+.035:.3f}em;overflow:visible" fill="{c}">{f(0)}</svg>'
def lock(f):return f'<span class="w">TalkyGr{o(f)}w</span>'
def icon(f,c):return f'<svg viewBox="-24 -104 172 264" style="height:.8em" fill="{c}">{f(0)}</svg>'
O=[('1','뒤돌아 앉은 토끼','동그란 몸이 o, 하얀 꼬리가 o의 구멍',back,'-14 -92 128 200'),('2','옆으로 앉은 토끼','엉덩이가 o, 머리는 w 위로',side,'-22 -104 166 212'),('3','매달린 토끼','머리가 o, 아래로 작은 몸',hang,'-10 -68 120 226')]
sec=''
for k,n,d,f,vb in O:
    ic=lambda c:f'<svg viewBox="{vb}" style="height:104px;max-width:112px" fill="{c}">{f(0)}</svg>'
    sec+=f'<section><h2><i>{k}</i>{n}<small>{d}</small></h2><div class="row"><div class="big">{lock(f)}</div><div class="ap" style="background:#F7CBD0">{ic(I)}</div><div class="ap" style="background:{I}">{ic("#FFFDF6")}</div><div class="hd"><small>앱 크기</small><div>{lock(f)}</div></div></div></section>'
css=f'@font-face{{font-family:B;src:url(data:font/woff2;base64,{f64})}}*{{box-sizing:border-box;margin:0}}body{{width:1400px;padding:28px 30px;background:#FFFDF6;color:{I};font-family:"Noto Sans CJK KR"}}section{{margin-bottom:24px}}h2{{font-size:28px;font-weight:900;display:flex;gap:12px;align-items:center;margin-bottom:12px}}h2 i{{font-style:normal;background:{I};color:#fff;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:21px}}small{{font-size:19px;font-weight:500}}.w{{font-family:B;font-weight:800;letter-spacing:-.035em;white-space:nowrap;display:inline-block;line-height:1}}.w svg{{display:inline-block;vertical-align:baseline}}.row{{display:flex;gap:18px;align-items:center}}.big{{flex:1;background:#F7CBD0;border-radius:26px;display:grid;place-items:center;font-size:112px;height:250px;padding-top:14px}}.ap{{width:150px;height:150px;border-radius:36px;display:grid;place-items:center;border:2px solid {I}}}.hd{{display:grid;gap:8px}}.hd div{{background:#F7CBD0;border-radius:12px;padding:18px 14px 10px;font-size:31px}}.hd small{{font-size:16px}}'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1400,'height':300},device_scale_factor=1.4);g.set_content(f'<meta charset=utf-8><style>{css}</style>{sec}');g.wait_for_timeout(500);g.screenshot(path='logo-silhouette.png',full_page=True);b.close()
