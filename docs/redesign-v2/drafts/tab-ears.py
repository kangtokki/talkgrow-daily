from playwright.sync_api import sync_playwright
K='#111827';C='#FFFDF6'
# 카드 0..350, 탭 두 개. 고른 탭은 선이 끊기지 않고 귀까지 이어진다
def base(sel):
    return f'''<svg width="430" height="330" viewBox="-20 -8 390 300" fill="none" stroke="{K}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
<path d="M24 96V76Q24 62 38 62H152Q166 62 166 76V96" fill="#EBB9C0"/><text x="95" y="86" fill="{K}" stroke="none" text-anchor="middle" font-size="16" font-weight="600">원본</text>{sel}
<text x="24" y="146" fill="{K}" stroke="none" font-size="18" font-weight="500">I went to the park with my friend</text><text x="24" y="176" fill="{K}" stroke="none" font-size="18" font-weight="500">because it snowed heavily.</text></svg>'''
card='M8 96V276H342V96'
# A: 탭 위 선에서 귀 두 개가 자라남
A=f'''<path d="M8 96H184V72Q184 56 200 56H232C224 42 219 24 222 10C224 -1 236 -2 241 9C246 21 248 40 248 56H262C262 42 265 26 273 17C282 7 298 10 301 22C303 32 296 38 290 33C288 30 286 31 284 36C281 43 280 50 280 56H312Q328 56 328 72V96H342V276H8Z" fill="{C}"/>
<path d="M234 48C229 36 227 24 229 15C231 9 235 10 237 17C240 27 241 38 241 48Z" fill="#F0A6AE" stroke="none"/><path d="M268 50C269 38 272 28 279 21C276 30 275 40 275 50Z" fill="#F0A6AE" stroke="none"/>
<text x="256" y="85" fill="{K}" stroke="none" text-anchor="middle" font-size="17" font-weight="800">교정본</text>'''
# B: 탭 전체가 토끼 머리
B=f'''<path d="M8 96H186C186 74 200 58 222 51C212 36 206 16 212 3C217 -7 231 -4 237 10C242 22 244 36 244 47H268C269 33 274 18 284 10C296 1 314 7 316 21C317 32 307 37 300 31C297 28 295 30 293 36C291 42 290 47 290 51C312 58 326 74 326 96H342V276H8Z" fill="{C}"/>
<path d="M227 44C219 31 216 17 219 9C222 3 228 7 231 15C235 25 236 35 236 44Z" fill="#F0A6AE" stroke="none"/><path d="M276 45C277 32 281 22 290 15C286 25 284 35 283 45Z" fill="#F0A6AE" stroke="none"/>
<text x="256" y="85" fill="{K}" stroke="none" text-anchor="middle" font-size="17" font-weight="800">교정본</text>'''
H=f'<body style="margin:0;background:#F7CBD0;display:flex;gap:20px;padding:20px;font-family:Lexend,Pretendard,\'Noto Sans CJK KR\',\'Noto Sans KR\',sans-serif;color:{K};text-align:center;font-weight:800;font-size:22px"><div>{base(A)}<br>A</div><div>{base(B)}<br>B</div></body>'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':920,'height':400},device_scale_factor=2);g.set_content(H);g.screenshot(path='/home/claude/dia/tab-ears.png');b.close()
