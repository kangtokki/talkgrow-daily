# 말하기 화면 검사(빨리 감기): python3 tools/e2e/talk.py 393 641   스크린샷 /tmp/e2e/talk-*
# 준비·녹음 토키 자리 같음 → 1분 전 끝내기 경고 → 3·5·8초 침묵 → 1분 넘어도 계속 → 3·4분 표정 → 5분 자동 끝 → 확정 → 나누기 → 쉐도잉
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]);ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'));OUT='/tmp/e2e';os.makedirs(OUT,exist_ok=True);bad=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_address[1]}/index.html'
def ok(n,v,i=''):
    print('✓' if v else '✗',n,i)
    if not v:bad.append(n)
FAST="(()=>{const o=performance.now.bind(performance);let k=1,b=0,a=0;performance.now=()=>a+(o()-b)*k;window.__fast=n=>{a=performance.now();b=o();k=n}})()"
with sync_playwright() as p:
    exe='/usr/bin/google-chrome';b=p.chromium.launch(executable_path=exe if os.path.exists(exe) else None,args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    def page(q,close=True):
        g=b.new_context(viewport={'width':W,'height':H},service_workers='block',permissions=['microphone'],device_scale_factor=1.5).new_page();g.err=[];g.on('pageerror',lambda e:g.err.append(str(e)[:200]))
        g.route('**/*',lambda r:r.continue_() if any(x in r.request.url for x in('127.0.0.1','fonts.g','jsdelivr')) else r.abort());g.add_init_script(FAST)
        g.goto(U+q,wait_until='domcontentloaded');g.wait_for_timeout(2200);g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())") if close else 0;return g
    shot=lambda n:g.screenshot(path=f'{OUT}/talk-{W}-{n}.png')
    B=lambda q:g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}",q)
    T=lambda q:g.inner_text(q).replace('\n',' ').strip();vis=lambda q:g.locator(q).is_visible()
    ck=lambda:sum(int(x)*m for x,m in zip(g.evaluate("document.querySelector('#tClock').textContent").split(':'),(60,1)))
    acc=[]
    LINES=['I love a snowy day because everything looks clean','and','I usually drink hot chocolate with my husband at home','which is','birthday cake','then we went to the park and made a small snowman','it was really cold but we had so much fun','so cake yesterday']
    def say():acc.append(LINES[len(acc)%len(LINES)]);g.evaluate("x=>tgDebug.v246Feed(x)",' '.join(acc))
    def to(t,k=8):
        g.evaluate(f'__fast({k})');n=0
        while ck()<t and vis('#session') and n<400:say();g.wait_for_timeout(170);n+=1
        g.evaluate('__fast(1)')
    g=page('?debug=1&squad=5');g.locator('#start').click();g.wait_for_timeout(1000);E=lambda:g.evaluate("(()=>{const e=document.querySelector('#evaBun'),r=document.querySelector('#tFig').getBoundingClientRect();return [Math.round(r.x+e.offsetLeft),Math.round(r.y+e.offsetTop),e.offsetWidth,e.offsetHeight]})()");a=E();pa=B('#tPill');shot('1warm');k=B('#kwBox');ok('키워드 칸이 타이머·단추와 안 겹침',k[1]>=pa[1]+pa[3] and k[1]+k[3]<=B('#sBtn')[1]+4,(pa,k,B('#sBtn')))
    g.locator('#sBtn').click();g.wait_for_timeout(900);ok('준비와 녹음의 토키가 같은 자리·크기',a==E() and pa==B('#tPill'),(a,E()));ok('토키가 가운데',abs(a[0]+a[2]/2-W/2)<=1);g.evaluate("window.__tgMute=true")
    say();g.wait_for_timeout(1500);shot('2air')
    g.locator('#sBtn').click();g.wait_for_timeout(300);ok('1분 전에 끝내면 경고','1분이 안 됐어' in T('#wordCutT'),T('#wordCutT'));c0=ck();say();g.wait_for_timeout(1300);ok('경고 중에도 녹음이 간다',ck()>c0);shot('3short');g.locator('#wordCutRetry').click();ok('계속 말하기',not vis('#wordCutDlg'))
    say();g.wait_for_timeout(200);src=lambda:g.evaluate("document.querySelector('#evaBun').getAttribute('src')")
    to(20);g.wait_for_timeout(3400);ok('3초 조용하면 졸린 눈',src().endswith('toki1.webp'),src());ok('느낌표는 아직',not g.evaluate("document.querySelector('#session').classList.contains('held')"));g.wait_for_timeout(2000);ok('5초에 느낌표',g.evaluate("document.querySelector('#session').classList.contains('held')"));g.wait_for_timeout(350);shot('4hold')
    g.wait_for_timeout(2700);ok('그 뒤에 창',vis('#silPauseDlg'),T('#silAgain'));ok('1분 전에는 처음부터',T('#silAgain')=='처음부터');shot('5sil');g.locator('#silResumeBtn').click();g.wait_for_timeout(200);say();g.wait_for_timeout(500)
    g.evaluate("document.querySelector('#sBtn').click()");to(61);ok('1분이 되면 경고가 닫히고 계속 녹음',not vis('#wordCutDlg') and vis('#session'),T('#tCap'));g.wait_for_timeout(200);shot('6one');ok('단추에 당근 1','여기까지 할래' in T('#sBtn') and T('#sBtn').endswith('1'),T('#sBtn'))
    to(75);g.wait_for_timeout(8600);ok('1분 뒤 조용하면 오늘은 여기까지',vis('#silPauseDlg') and '오늘은 여기까지' in T('#silAgain'),T('#silAgain'));shot('7sil1');g.locator('#silResumeBtn').click();g.wait_for_timeout(200)
    for t,n in((121,'two'),(182,'three'),(243,'four'),(272,'left')):
        to(t);g.wait_for_timeout(500);ok(f'{t}초',vis('#session'),(T('#tCap'),T('#sBtn'),src(),g.evaluate("document.querySelector('#tPill').dataset.m")));shot('8'+n);say()
    to(400);g.wait_for_timeout(2200);ok('5:00에 자동으로 끝, 내 말 확인',vis('#review'),T('#revDur'));shot('9rev')
    ok('오류 없음',not g.err,g.err)
    # 2. 끝난 뒤: 1분 말하기 → 내 말 확인 → 교정 → 확정 → 나누기 → 쉐도잉
    g=page('?debug=1&squad=5');acc.clear();g.locator('#start').click();g.wait_for_timeout(700);g.locator('#sBtn').click();g.wait_for_timeout(500);g.evaluate("window.__tgMute=true");to(64,5);g.locator('#sBtn').click();g.wait_for_timeout(1800);ok('1분에서 끝내면 내 말 확인',vis('#review'),T('#revDur'))
    z=B('#revFb');ok('교정 받기가 화면 안에',z[1]+z[3]<=H,z);shot('9rev1')
    g.locator('#revFb').click();g.wait_for_timeout(7000);shot('a-end');print('  창:',g.evaluate("['review','saved','done','session'].filter(x=>!document.getElementById(x).hidden).join()+' | '+[...document.querySelectorAll('dialog[open]')].map(d=>d.id)"))
    cc=g.evaluate("document.querySelector('#cheerDlg .st.pt [data-count]').dataset.count");ok('말하기 당근 1, 전원 퀘스트는 따로',cc=='1' and '전원 퀘스트' in T('#cheerQuest'),(cc,T('#cheerQuest')))
    ok('큰 단추까지 한 화면',B('#cheerPrimary')[1]+B('#cheerPrimary')[3]<=H,B('#cheerPrimary'))
    g.locator('#cheerPrimary').click();g.wait_for_timeout(1500);shot('b-corr');ok('확정 전에는 쉐도잉이 안 보임',not vis('#shadowGo'));ok('교정본 탭',g.evaluate("document.querySelector('.fvtabs button[aria-pressed=true]').textContent.trim()")!='')
    print('  교정본:',T('#corrText')[:300])
    g.locator('#confirmBtn').click();g.wait_for_timeout(500);shot('c-share');ok('먼저 나눌지 둘 중 하나',vis('.v2sh2r') and not vis('#shadowBtn'),T('#doneActions'));ok('저장 완료 알림 없음','저장 완료' not in g.evaluate("[...document.querySelectorAll('.toast,#toast')].filter(e=>e.checkVisibility({opacityProperty:true})).map(e=>e.textContent).join()"))
    ok('목소리는 안 나눈다고 말함','글만 보여' in T('#v2Share'));z=[B('.v2sh2r button:nth-child(%d)'%i) for i in(1,2)];ok('두 단추 크기와 줄이 같음',z[0][1:]==z[1][1:],z)
    bal=lambda:g.evaluate("TGV2.wallet?TGV2.wallet():tgDebug.state?0:0")
    g.locator('.v2sh2.go').click();g.wait_for_timeout(500);shot('d-after');ok('고르면 쉐도잉·2차 도전',vis('#shadowBtn') and vis('#retryBtn') and not vis('.v2sh2r'),T('#doneActions'))
    n=g.evaluate("JSON.parse(localStorage.getItem('tgdaily-debug')).wallet.bonus.filter(b=>b.reason==='멤버들과 나누기').length");g.locator('.v2shd .v2shl').click();g.wait_for_timeout(200);g.locator('.v2shd .v2shl').click();g.wait_for_timeout(200);ok('나누기 당근은 하루 한 번',n==1 and g.evaluate("JSON.parse(localStorage.getItem('tgdaily-debug')).wallet.bonus.filter(b=>b.reason==='멤버들과 나누기').length")==1)
    g.locator('#shadowBtn').click();g.wait_for_timeout(500);R=g.locator('#cakeRows .cksent').all_inner_texts();ok('쉐도잉은 온전한 문장 1~5개',1<=len(R)<=5 and all(4<=len(x.split())<=28 for x in R),R);shot('e-shadow')
    g.evaluate("document.querySelector('#shadowSheet').scrollTop=150");g.wait_for_timeout(200);shot('f-shscroll')
    g.locator('#shClose').click();g.wait_for_timeout(300);g.locator('#doneAgainEdit').click();g.wait_for_timeout(400);ok('확정한 교정본에서는 쉐도잉이 보임',vis('#shadowGo'));shot('g-again')
    g.locator('#doneClose').click();g.wait_for_timeout(500);ok('✕로 닫아도 홈에 쉐도잉',vis('#tdShad'))
    # 3. 1분 전에 그만하기 → 한 말은 지난 기록에만
    n0=g.evaluate("JSON.parse(localStorage.getItem('tgdaily-debug')).wallet.bonus.length");g=page('?debug=1');acc.clear();dn=g.evaluate("TGV2.doneDays().size");g.locator('#start').click();g.wait_for_timeout(500);g.locator('#sBtn').click();g.wait_for_timeout(500);g.evaluate("window.__tgMute=true");say();g.wait_for_timeout(1500);g.locator('#sBtn').click();g.locator('#wordCutQuit').click();g.wait_for_timeout(1800);ok('그만하면 홈으로, 인증 수는 그대로',not vis('#session') and not vis('#review') and g.evaluate("TGV2.doneDays().size")==dn);g.evaluate("location.hash='my'");g.wait_for_timeout(700);ok('한 말은 지난 기록에','snowy day' in T('#hist'),T('#hist')[:80]);shot('h-hist')
    # 4. 이름이 없거나 한글이면 이름부터
    g=page('?debug=1&name=1',False);ok('이름 없으면 이름 짓기',vis('#v2Name'));shot('i-name')
    if vis('#v2Name'):g.locator('#v2Name').fill('Jamie');g.locator('#lvSave').click();g.wait_for_timeout(700);ok('이름만 짓고 홈으로',not vis('#onboarding') and not vis('#session') and g.evaluate("TGV2.getName()")=='Jamie')
    # 5. 녹음하다 앱이 닫힘(R-030): 1분 전이면 지난 기록으로(인증 없음), 1분을 넘겼으면 이어서 확인하기. ✕로 버리면 남지 않는다
    g=page('?debug=1&squad=5');g.on('dialog',lambda d:d.accept());acc.clear();dn=g.evaluate("TGV2.doneDays().size")
    def again():g.reload(wait_until='domcontentloaded');g.wait_for_timeout(3800)
    def talk(t,k):g.evaluate("location.hash='home';document.querySelectorAll('dialog[open]').forEach(d=>d.close())");g.wait_for_timeout(300);g.locator('#start').click();g.wait_for_timeout(500);g.locator('#sBtn').click();g.wait_for_timeout(500);g.evaluate("window.__tgMute=true");to(t,k)
    talk(12,2);again();ok('12초에 닫히면 지난 기록에','지난 기록에 남겨 뒀어' in g.evaluate("[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent).join()") and not vis('#revDraft') and g.evaluate("TGV2.doneDays().size")==dn);shot('j-cut');g.evaluate("location.hash='my'");g.wait_for_timeout(700);ok('닫히기 전에 한 말이 보임','snowy day' in T('#hist'),T('#hist')[:80])
    acc.clear();talk(10,2);g.locator('#cancel').click();g.wait_for_timeout(400);g.locator('dialog[open] button:has-text("그만두기")').click();g.wait_for_timeout(500);n1=g.evaluate("document.querySelectorAll('#hist .hmain').length");again();ok('✕로 버린 말은 안 남음',not vis('#revDraft') and '남겨 뒀어' not in g.evaluate("[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent).join()"))
    acc.clear();talk(66,5);g.wait_for_timeout(500);again();ok('1분 넘게 말했으면 이어서 확인하기',vis('#revDraft'));g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");g.locator('#revDraftGo').click();g.wait_for_timeout(700);ok('글과 1분이 그대로','snowy day' in g.input_value('#revTx') and T('#revDur')>='1:00',T('#revDur'));shot('k-cutrev')
    ok('끝난 화면 오류 없음',not g.err,g.err)
    # 6. 받아쓰기가 없거나 막힌 폰(R-095): 1분 말하면 끝낼 수 있고, 25단어를 적으면 인증된다
    NOSR={'없음':"delete window.SpeechRecognition;delete window.webkitSpeechRecognition",'막힘':"window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){setTimeout(()=>{this.onerror&&this.onerror({error:'service-not-allowed'});this.onend&&this.onend({})},80)}stop(){}abort(){}}"}
    for nm,js in NOSR.items():
        g=b.new_context(viewport={'width':W,'height':H},service_workers='block',permissions=['microphone'],device_scale_factor=1.5).new_page();g.err=[];g.on('pageerror',lambda e,g=g:g.err.append(str(e)[:200]))
        g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort());g.add_init_script(FAST+';'+js);g.goto(U+'?debug=1&squad=1',wait_until='domcontentloaded');g.wait_for_timeout(2200);g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        def run(t):
            g.evaluate('__fast(6)');n=0
            while ck()<t and vis('#session') and n<300:g.wait_for_timeout(170);n+=1
            g.evaluate('__fast(1)')
        dn=g.evaluate("TGV2.doneDays().size");g.locator('#start').click();g.wait_for_timeout(500);g.locator('#sBtn').click();run(14);ok('받아쓰기 '+nm+': 단어 수 대신 안내','적으면 돼' in T('#tCap') and not vis('#wChip'),T('#tCap'))
        g.locator('#sBtn').click();g.wait_for_timeout(300);ok('받아쓰기 '+nm+': 1분 전에는 그대로 경고','1분이 안 됐어' in T('#wordCutT') and '끝나고 적기' in T('#wordCutDlg'));run(62);ok('받아쓰기 '+nm+': 1분이면 창이 닫힘',not vis('#wordCutDlg') and T('#sBtn').startswith('여기까지'),T('#sBtn'))
        g.locator('#sBtn').click();g.wait_for_timeout(1400);ok('받아쓰기 '+nm+': 내 말 확인에서 적기',vis('#review') and g.input_value('#revTx')=='' and '적어 줘' in T('.rvlead'),T('.rvlead'));shot('j-typed')
        g.locator('#revFb').click();g.wait_for_timeout(300);ok('받아쓰기 '+nm+': 안 적으면 안 넘어감',vis('#review') and '25단어만 더' in T('.rvlead') and g.evaluate("TGV2.doneDays().size")==dn)
        if nm=='없음':g.locator('#revTx').fill('I played in the snow with my brother every winter. We made a big snowman and my mother called us for dinner. It was so much fun and I miss those days.');g.locator('#revFb').click();g.wait_for_timeout(5000);ok('적으면 오늘 인증',vis('#cheerDlg') and g.evaluate("TGV2.doneDays().size")==dn+1)
        else:g.locator('#revPost').click();g.wait_for_timeout(600);ok('안 적고 저장하면 인증 없이 기록만',not vis('#review') and g.evaluate("TGV2.doneDays().size")==dn and '지난 기록에' in g.evaluate("[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent).join()"))
        ok('받아쓰기 '+nm+' 오류 없음',not g.err,g.err)
    b.close()
print('\n실패',len(bad),bad);sys.exit(1 if bad else 0)
