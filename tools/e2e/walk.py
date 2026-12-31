# redesign-v2 자동 검사: python3 tools/e2e/walk.py 390 844 [--two]   (스크린샷은 /tmp/e2e/)
# 처음 온 사람 → 이름 → 탭 5개 → 교정 화면 → 녹음(5초 침묵 멈춤, 침묵 창, X 확인) → 명암비 · 가로 넘침 · 오류. --two면 1분 창에서 +1분 더 → 2:00까지(실제로 2분 걸린다)
# 필요: pip install playwright. 크롬은 /usr/bin/google-chrome, 없으면 playwright install chromium. 글꼴 CDN이 막힌 곳에서는 기본 글꼴로 보인다
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]);TWO='--two' in sys.argv
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'));OUT='/tmp/e2e';os.makedirs(OUT,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_address[1]}/index.html';bad=[]
JS="""()=>{const P=c=>{const m=c.match(/[\\d.]+/g).map(Number);return [m[0],m[1],m[2],m[3]===undefined?1:m[3]]},L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const bg=e=>{for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage!=='none')return null;const b=P(s.backgroundColor);if(b[3]>.95)return b}return [255,255,255,1]};const out={};
document.querySelectorAll('body *').forEach(e=>{if(!e.checkVisibility||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return;const t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');if(!t||/^[\\p{Emoji}\\s·›✕]+$/u.test(t)&&!/\\d/.test(t))return;const s=getComputedStyle(e),f=P(s.color),b=bg(e);if(!b)return;const a=L(f),c=L(b),r=(Math.max(a,c)+.05)/(Math.min(a,c)+.05),fs=parseFloat(s.fontSize),big=fs>=24||(fs>=18.6&&+s.fontWeight>=700);if(r<(big?3:4.5)&&!e.closest('[disabled],.dbgw'))out[(e.id?'#'+e.id:'.'+e.className)+' < '+(e.closest('[id]')||{}).id]=t.slice(0,16)+' '+r.toFixed(2)});return Object.entries(out).map(x=>x.join(' : ')).join('\\n')}"""
OV='document.documentElement.scrollWidth-innerWidth';CL="document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
def ok(name,v,info=''):
    print(('✓' if v else '✗'),name,info)
    if not v:bad.append(name)
with sync_playwright() as p:
    exe='/usr/bin/google-chrome';b=p.chromium.launch(executable_path=exe if os.path.exists(exe) else None,args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    def page(q,init=None):
        c=b.new_context(viewport={'width':W,'height':H},service_workers='block',permissions=['microphone'],device_scale_factor=1.5);g=c.new_page();g.err=[]
        g.on('pageerror',lambda e:g.err.append(str(e)[:200]));g.on('response',lambda r:g.err.append('404 '+r.url) if r.status==404 else 0)
        g.route('**/*',lambda r:r.continue_() if any(x in r.request.url for x in('127.0.0.1','fonts.g','jsdelivr')) else r.abort())
        if init:g.add_init_script(init)
        g.goto(U+q,wait_until='domcontentloaded');g.wait_for_timeout(2500);return g
    shot=lambda g,n:g.screenshot(path=f'{OUT}/{W}-{n}.png')
    # 1. 처음 온 사람
    g=page('?demo=1');shot(g,'01-onb')
    for k in range(3):g.locator('.obp.on .obn').click();g.wait_for_timeout(1000)
    shot(g,'02-start');vis=g.evaluate("[...document.querySelectorAll('.obp.on .obf button')].filter(e=>e.offsetParent).map(e=>e.innerText.trim()).join()");ok('마지막 장에 시작 단추',bool(vis),vis)
    g.evaluate("[...document.querySelectorAll('.obp.on .obf button')].filter(e=>e.offsetParent)[0].click()");g.wait_for_timeout(1500);shot(g,'03-name')
    g.locator('#v2Name').press_sequentially('은진EJ1');ok('이름은 영어만',g.input_value('#v2Name')=='EJ',g.input_value('#v2Name'))
    g.locator('#lvSave').click();g.wait_for_timeout(1500);ok('이름 저장 뒤 진행',g.evaluate("TGV2.getName()")=='EJ');ok('첫 방문 오류 없음',not g.err,g.err)
    # 2. 탭, 교정 화면, 명암비
    g=page('?debug=1&squad=5');g.evaluate("tgDebug.streak(34,true)");g.wait_for_timeout(700);g.evaluate(CL);low=[]
    for h in('home','words','feed','my','my/shop'):
        g.evaluate(f"location.hash='{h}'");g.wait_for_timeout(900);shot(g,'1-'+h.replace('/','_'));ok(h+' 가로 넘침 없음',g.evaluate(OV)<=0);low+=[h+' '+x for x in g.evaluate(JS).split('\n') if x]
    g.evaluate("location.hash='feed'");g.wait_for_timeout(400)
    for k in('sr','guild'):g.evaluate(f"document.querySelector('[data-fd={k}]').click()");g.wait_for_timeout(700);shot(g,'1-feed-'+k);ok('피드 '+k+' 넘침 없음',g.evaluate(OV)<=0)
    g.evaluate("location.hash='my'");g.wait_for_timeout(700);g.evaluate("document.querySelector('#hist .hmain').click()");g.wait_for_timeout(900);shot(g,'2-done');ok('교정 화면 넘침 없음',g.evaluate(OV)<=0)
    ok('명암비 4.5 이상(사진 위 글자 제외)',not[x for x in low if 'srFeed' not in x],low);ok('탭 오류 없음',not g.err,g.err)
    # 2-1. 토끼굴 원서읽기 방 (club.js)
    g=page('?debug=1');g.evaluate(CL);g.evaluate("location.hash='feed'");g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-fd=guild]').click()");g.wait_for_timeout(500)
    ju=g.locator('[data-gid=book-club-3] .g2join');ju.click();g.wait_for_timeout(600);ok('참여하면 방이 열림',g.locator('#clubRoom').is_visible());low=[]
    r="document.querySelector('#clubRoom')"
    for d,n in(('2027-01-02','before'),('2027-01-12','day'),('2027-01-15','fri'),('2027-01-16','rest'),('2027-02-01','after')):
        g.evaluate(f"TGCLUB._.at('{d}');{r}.scrollTop=0");g.wait_for_timeout(300);shot(g,'5-club-'+n);ok('방 '+n+' 넘침 없음',g.evaluate(f"{r}.scrollWidth<={r}.clientWidth"),g.inner_text('#clubRoom .cbbig').replace('\n',' '));low+=[x for x in g.evaluate(JS).split('\n') if 'cb' in x or 'club' in x]
    ok('방 명암비',not low,low)
    ok('날짜 셈: 공휴일 없는 20일, 주말까지 완료, 다음 주는 늦게',g.evaluate("(()=>{const k=TGCLUB._,c=k.sample().club,e=(n,t)=>k.late(c,{day_no:n,created_at:Date.parse(t)});return k.dateOf(c,20)==='2027-01-29'&&k.where(c,'2027-01-08').day===5&&k.where(c,'2027-01-10').p==='rest'&&k.where(c,'2027-01-11').day===6&&k.where(c,'2027-01-31').p==='rest'&&!e(1,'2027-01-10T14:59:00Z')&&e(1,'2027-01-10T15:00:00Z')&&!e(5,'2027-01-10T14:59:00Z')})()"))
    g.evaluate("TGCLUB._.at('2027-01-12')");g.locator('.cbgrid button').nth(1).click();g.wait_for_timeout(900);ok('칸을 누르면 그날 인증',g.inner_text('.cbday b')=='Day 2');shot(g,'5-club-friends')
    g.go_back();g.wait_for_timeout(300);ok('뒤로 가기로 방이 닫힘',not g.locator('#clubRoom').is_visible());ok('방 오류 없음',not g.err,g.err)
    # 3. 녹음
    g=page('?debug=1');g.evaluate(CL);acc=[]
    say=lambda x:(acc.append(x),g.evaluate("x=>tgDebug.v246Feed(x)",' '.join(acc)))
    ck=lambda:g.evaluate("document.querySelector('#tClock').textContent");hold=lambda:g.evaluate("document.querySelector('#tPill').classList.contains('hold')")
    g.evaluate("document.querySelector('#start').click()");g.wait_for_timeout(1800);shot(g,'3-warm');g.evaluate("document.querySelector('#sBtn').click()");g.wait_for_timeout(1000);g.evaluate("window.__tgMute=true");say('hello there')
    g.wait_for_timeout(6800);t1=ck();shot(g,'3-hold');ok('5초 침묵이면 멈춤',hold(),t1);g.wait_for_timeout(2500);ok('멈춘 동안 시간 그대로',ck()==t1,ck())
    say('I like it');g.wait_for_timeout(2200);ok('말하면 다시 감',ck()!=t1 and not hold(),ck())
    g.evaluate("document.querySelector('#cancel').click()");g.wait_for_timeout(400);ok('X는 한 번 묻는다',g.evaluate("document.querySelector('#cfmDlg').open"));shot(g,'3-x');g.locator('#cfmNo').click()
    if TWO:
        n=0
        while g.evaluate("document.querySelector('#min1Dlg').hidden") and n<50:say('today I want to talk');g.wait_for_timeout(1500);n+=1
        ok('1:00에 선택 창',not g.evaluate("document.querySelector('#min1Dlg').hidden"));shot(g,'4-one');g.locator('#min1More').click();n=0
        while g.evaluate("document.querySelector('#review').hidden") and n<55:say('and then we went home');g.wait_for_timeout(1500);n+=1
        ok('2:00까지 완주하면 내 말 확인',not g.evaluate("document.querySelector('#review').hidden"),g.inner_text('#review')[:60].replace('\n',' '));shot(g,'4-two')
    ok('녹음 오류 없음',not g.err,g.err);b.close()
print('\n실패',len(bad),bad);sys.exit(1 if bad else 0)
