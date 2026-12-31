exec(open('d.py').read().split("def page(items)")[0])
import re
A2='/home/claude/talkgrow-daily/assets/v2/'
h=f'<body style="margin:0"><svg viewBox="0 0 450 560" width="450" height="560" style="display:block"><image href="data:image/png;base64,{B}" width="450" height="560"/>{S}</svg></body>'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':450,'height':560});g.set_content(h);g.screenshot(path='t5.png',omit_background=True);b.close()
Image.open('t5.png').save(A2+'toki5.webp',quality=90,method=6)
def out(n,vb,inner): open(A2+n,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{inner}</svg>\n')
out('gem.svg','-30 -28 60 60',gem(0,0,25,5))
out('bang.svg','-30 -86 60 144',bang(0,0,0,1))
# 탭 A의 귀: 아래가 열려 있어 탭 선과 이어진다
out('tabears.svg','212 -4 98 62',f'<path d="M232 57C224 42 219 24 222 10C224 -1 236 -2 241 9C246 21 248 40 248 57M262 57C262 42 265 26 273 17C282 7 298 10 301 22C303 32 296 38 290 33C288 30 286 31 284 36C281 43 280 50 280 57" fill="none" stroke="none"/><path d="M231 58C224 42 219 24 222 10C224 -1 236 -2 241 9C246 21 248 40 248 58Z M262 58C262 42 265 26 273 17C282 7 298 10 301 22C303 32 296 38 290 33C288 30 286 31 284 36C281 43 280 50 280 58Z" fill="#FFFDF6"/><path d="M232 56C224 42 219 24 222 10C224 -1 236 -2 241 9C246 21 248 40 248 56M262 56C262 42 265 26 273 17C282 7 298 10 301 22C303 32 296 38 290 33C288 30 286 31 284 36C281 43 280 50 280 56" fill="none" stroke="{K}" stroke-width="2.2" stroke-linecap="butt" stroke-linejoin="round"/><path d="M234 48C229 36 227 24 229 15C231 9 235 10 237 17C240 27 241 38 241 48ZM268 50C269 38 272 28 279 21C276 30 275 40 275 50Z" fill="#F7A9B3"/>')
