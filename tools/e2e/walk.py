# redesign-v2 자동 검사: python3 tools/e2e/walk.py 390 844   (스크린샷은 /tmp/e2e/)
# 처음 온 사람 → 이름 → 탭 5개 → 교정 화면 → 녹음(5초 침묵 멈춤, 침묵 창, X 확인) → 명암비 · 가로 넘침 · 오류. 1분 넘게 말하기는 talk.py
# 필요: pip install playwright. 크롬은 /usr/bin/google-chrome, 없으면 playwright install chromium. 글꼴 CDN이 막힌 곳에서는 기본 글꼴로 보인다
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2])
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
    def page(q,init=None,ua=None):
        c=b.new_context(user_agent=ua,viewport={'width':W,'height':H},service_workers='block',permissions=['microphone'],device_scale_factor=1.5);g=c.new_page();g.err=[]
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
    g=page('?debug=1&squad=5');ko=g.evaluate("['음 그냥','이제','잠깐만','갑자기 생각이 안 나','어제 야근해서','미루다','회사 가기 싫어'].map(x=>TGV2.correctText('I was '+x+' so tired',null).plain)");ok('막힌 한국어: 군말은 빼고 엉뚱한 숙어 없음',ko[:3]==['I was just so tired.','I was now so tired.','I was so tired.'] and "suddenly I can't remember" in ko[3] and 'worked late yesterday' in ko[4] and 'put off' in ko[5] and not any(x in ' '.join(ko) for x in('slide','court','stop by')),ko)
    # 막힌 한국어 동사(R-031), 말한 토막대로 문장 나누기(R-032)
    C=lambda a:g.evaluate("a=>TGV2.correctText(a.join(' '),a).plain",a)
    k1=C(['Yesterday I went to 병원 because 머리가 아파서','I waited for one hour and 짜증났어','the doctor said I need to 쉬어야 해','so I 약속을 취소했어 and went home','그 드라마가 너무 웃겨서 we laughed a lot','today I feel better','I want to 일찍 자고 싶어 tonight','next week I will 운동을 다시 시작할 거야'])
    ok('막힌 한국어 동사를 문장으로',k1=='Yesterday I went to the doctor because I had a headache. I waited for one hour and I was annoyed. The doctor said I need to rest so I canceled my plans and went home. Because the drama was so funny, we laughed a lot. Today I feel better. I want to go to bed early tonight. Next week I will start working out again.',k1)
    k2=C(['I want to 이상한 걸 먹고 싶어','I usually 집에서 책을 읽어','솔직히 가기 싫었어']);ok('모르는 말은 한국어 그대로',k2=="I want to 이상한 걸 먹고 싶어. I usually read a book at home. Honestly I didn't want to go.",k2)
    ok('첫 화면에 말하기 단추',g.evaluate("(TGV2.study(false),document.querySelector('#start').getBoundingClientRect().bottom<document.querySelector('.tabbar').getBoundingClientRect().top)"));g.evaluate("TGV2.study(true)");g.evaluate("tgDebug.streak(34,true)");g.wait_for_timeout(700);g.evaluate(CL);low=[]
    for h in('home','words','feed','my','my/shop'):
        g.evaluate(f"location.hash='{h}'");g.wait_for_timeout(900);shot(g,'1-'+h.replace('/','_'));ok(h+' 가로 넘침 없음',g.evaluate(OV)<=0);low+=[h+' '+x for x in g.evaluate(JS).split('\n') if x]
    g.evaluate("location.hash='feed'");g.wait_for_timeout(400)
    # 피드 탭 셋: 탭 자리가 그대로이고, 설명 한 줄이 있고, 잠금 단추가 첫 화면에 다 보인다 (R-015)
    fy=[];fd=lambda k:(g.evaluate(f"scrollTo(0,0);document.querySelector('[data-fd={k}]').click()"),g.wait_for_timeout(400));tb="document.querySelector('.tabbar').getBoundingClientRect().top"
    for k,q in(('quest','.shlock .btn'),('sr','.srlockcta'),('guild','.g2join')):
        fd(k);fy.append(g.evaluate("Math.round(document.querySelector('.feedtabs').getBoundingClientRect().bottom)"));ok('피드 '+k+' 설명과 단추가 첫 화면에',len(g.inner_text('#feedDesc'))>10 and g.evaluate(f"(e=>!e||e.getBoundingClientRect().bottom<={tb})(document.querySelector('#vFeed {q}'))"),g.inner_text('#feedDesc'))
    ok('탭을 바꿔도 탭 자리는 그대로',len(set(fy))==1,fy);fd('quest');ok('스터디 방 고르기는 같이 할 때만',g.locator('#feedScope').is_visible())
    g1=page('?debug=1&squad=1');g1.evaluate(CL);g1.evaluate("location.hash='feed'");g1.wait_for_timeout(500);ok('혼자 하는 주에는 스터디 방 고르기가 없음',not g1.locator('#feedScope').is_visible() and not g1.err,g1.err);shot(g1,'1-feed-solo');g1.close()
    for k in('sr','guild'):g.evaluate(f"document.querySelector('[data-fd={k}]').click()");g.wait_for_timeout(700);shot(g,'1-feed-'+k);ok('피드 '+k+' 넘침 없음',g.evaluate(OV)<=0)
    g.evaluate("location.hash='my'");g.wait_for_timeout(700);g.evaluate("document.querySelector('#hist .hmain').click()");g.wait_for_timeout(900);shot(g,'2-done');ok('교정 화면 넘침 없음',g.evaluate(OV)<=0)
    ok('명암비 4.5 이상(사진 위 글자 제외)',not[x for x in low if 'srFeed' not in x],low);ok('탭 오류 없음',not g.err,g.err)
    # 2-0. 당근밭: 배지는 수확할 수, 수확한 뒤 이름표, 사전 단추 (R-034~R-038)
    g=page('?debug=1&squad=3');g.evaluate("tgDebug.streak(8,true)");g.wait_for_timeout(800);g.evaluate(CL);bd="(e=>e.hidden?'':e.textContent)(document.querySelector('.tabbar .dexn'))";v=g.evaluate(bd);g.evaluate("location.hash='words'");g.wait_for_timeout(700)
    ok('당근밭 배지는 수확할 수',v=='1' and g.inner_text('#gexChipReady b')=='1',v);ok('안 연 카드는 모든 표현 줄에','새 카드 2장' in g.inner_text('#wAll summary'))
    g.locator('#wAll summary').click();g.locator('#wChips button').nth(1).click();g.locator('#dexTop button',has_text='받은 카드').click();g.wait_for_timeout(500);ok('카드를 열면 표시가 사라짐',g.inner_text('#wChips button:nth-child(2)')=='표현 카드 도감' and '새 카드' not in g.inner_text('#wAll summary'));g.locator('#wChips button').first.click()
    g.locator('button:visible',has_text='수확하기').first.click();g.wait_for_timeout(900);c=g.locator('#wList .pcard',has_text='look forward to').inner_text();ok('수확하면 배지가 없어지고 수확함',g.evaluate(bd)=='' and '수확함' in c and '아직 안' not in c,c.replace('\n',' '));g.evaluate("document.querySelector('#wAll').scrollIntoView()");g.wait_for_timeout(300);shot(g,'4-words-all')
    ok('표현 카드에서 글과 단추가 안 겹침',g.evaluate("[...document.querySelectorAll('#wList .cfcard')].every(c=>{const a=c.querySelector('h4').getBoundingClientRect(),b=c.querySelector('.ptop').getBoundingClientRect();return b.top>=a.bottom})"))
    g.evaluate("scrollTo(0,0)");g.locator('#wSearch').fill('미루다');g.wait_for_timeout(1200);g.locator('#wDict .drow,#wDict [aria-expanded]').first.click();g.locator('.dact.sv:visible').click();g.wait_for_timeout(400);ok('사전에서 심기',g.locator('.dact.sv:visible').inner_text().strip()=='심음');ok('당근밭 오류·넘침 없음',not g.err and g.evaluate(OV)<=0,g.err)
    # 2-1. 토끼굴 원서읽기 방 (club.js)
    g=page('?debug=1');g.evaluate(CL);g.evaluate("location.hash='feed'");g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-fd=guild]').click()");g.wait_for_timeout(500)
    ju=g.locator('[data-gid=book-club-3] .g2join');ju.click();g.wait_for_timeout(600);ok('참여하면 방이 열림',g.locator('#clubRoom').is_visible());low=[]
    r="document.querySelector('#clubRoom')";big=lambda:g.inner_text('#clubRoom .cbbig')
    for d,n in(('2027-01-02','before'),('2027-01-12','day'),('2027-01-15','fri'),('2027-01-16','rest'),('2027-02-01','after')):
        g.evaluate(f"TGCLUB._.at('{d}');{r}.scrollTop=0");g.wait_for_timeout(300);shot(g,'5-club-'+n);ok('방 '+n+' 넘침 없음',g.evaluate(f"{r}.scrollWidth<={r}.clientWidth"),g.inner_text('#clubRoom .cbbig').replace('\n',' '));low+=[x for x in g.evaluate(JS).split('\n') if 'cb' in x or 'club' in x]
    ok('방 명암비',not low,low)
    ok('날짜 셈: 공휴일 없는 20일, 주말까지 완료, 다음 주는 늦게',g.evaluate("(()=>{const k=TGCLUB._,c=k.sample().club,e=(n,t)=>k.late(c,{day_no:n,created_at:Date.parse(t)});return k.dateOf(c,20)==='2027-01-29'&&k.where(c,'2027-01-08').day===5&&k.where(c,'2027-01-10').p==='rest'&&k.where(c,'2027-01-11').day===6&&k.where(c,'2027-01-31').p==='rest'&&!e(1,'2027-01-10T14:59:00Z')&&e(1,'2027-01-10T15:00:00Z')&&!e(5,'2027-01-10T14:59:00Z')})()"))
    HN="(d=>{TGCLUB._.at(d);return document.querySelector('.cbgrid').parentNode.innerText.includes('칸을 눌러서')})";ok('밀린 날이 있을 때만 채우는 법 (R-067)',[g.evaluate(HN,d) for d in('2027-01-12','2027-01-14','2027-01-16','2027-01-18','2027-02-01')]==[False,True,False,True,False])
    g.evaluate("TGCLUB._.at('2027-01-12')");g.locator('.cbgrid button').nth(1).click();g.wait_for_timeout(900);ok('칸을 누르면 그날 인증',g.inner_text('.cbday b')=='Day 2');ok('녹음 듣기는 내 것만',g.locator('.cbcard .cbplay').count()==1 and g.locator('.cbno.rec').count()>1);shot(g,'5-club-friends')
    # 2-2. 인증 쓰기
    r2="document.querySelector('#clubForm')";ta=lambda k,i=0:g.locator('#clubForm textarea').evaluate_all("(L,[k,i])=>{const t=L.filter(t=>t._k===k)[i];return t?t.id:''}",[k,i])
    put=lambda k,v,i=0:g.locator('#'+ta(k,i)).fill(v);val=lambda k,i=0:g.locator('#'+ta(k,i)).input_value()
    fnow="document.activeElement&&document.activeElement._k"
    g.evaluate("TGCLUB._.at('2027-01-15')");g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(400);shot(g,'6-form');ok('쪽이 채워져 있음',val('pages')=='91–100',val('pages'))
    g.locator('#cbSend').click();g.wait_for_timeout(300);ok('빈 칸으로 옮겨 감',g.evaluate(fnow)=='en',g.inner_text('.cbmsg'));shot(g,'6-need')
    put('en','on <b>edge</b>');put('ko','불안한');put('ex','I was on edge all day.');put('exKo','하루 종일 불안했어.')
    for i,(e,k) in enumerate((('put off','미루다'),('by heart','외워서')),1):g.locator('.cbadd',has_text='표현 더하기').click();put('en',e,i);put('ko',k,i)
    put('sentence','We kept the window open.');put('sentence_ko','창문을 열어 두었다.')
    g.locator('#cbSend').click();ok('금요일은 생각이 꼭',g.evaluate(fnow)=='thought',g.inner_text('.cbmsg'));long='오래 남는 문장이었어. '*115;put('thought',long);g.wait_for_timeout(1100)
    ok('쓰는 화면 넘침 없음',g.evaluate(f"{r2}.scrollWidth<={r2}.clientWidth"));low=[x for x in g.evaluate(JS).split('\n') if 'cb' in x];ok('쓰는 화면 명암비',not low,low)
    # 새로고침해도 그대로
    g.goto(U+'?debug=1');g.wait_for_timeout(2500);g.evaluate(CL);g.evaluate("TGCLUB.open();TGCLUB._.at('2027-01-15')");g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(300)
    ok('새로고침해도 글이 그대로',val('en',2)=='by heart' and val('thought')==long)
    g.locator('.cbadd',has_text='녹음하기').click();g.wait_for_timeout(2500);shot(g,'6-rec');g.locator('.cbrf .cbgo').click();g.wait_for_timeout(900);ok('녹음이 붙음','0:0' in g.inner_text('#cbRecS'),g.inner_text('#cbRecS').replace('\n',' '));shot(g,'6-recd')
    g.evaluate("TGCLUB._.fail=true");g.locator('#cbSend').click();g.wait_for_timeout(500);ok('실패하면 글이 남고 다시 올리기',g.inner_text('#cbSend')=='다시 올리기' and val('en',1)=='put off',g.inner_text('#cbSaved'));shot(g,'6-fail')
    g.evaluate("TGCLUB._.fail=false");g.locator('#cbSend').click();g.wait_for_timeout(900);shot(g,'6-yay');g.wait_for_timeout(1800)
    ok('올리면 방으로',not g.locator('#clubForm').is_visible() and g.locator('#clubRoom').is_visible(),g.inner_text('#clubRoom .cbbig'));ok('<b>는 글자로',g.inner_text('.cbcard .cbex b')=='on <b>edge</b>');shot(g,'6-room');g.evaluate("document.querySelector('.cbfr').scrollIntoView()");g.wait_for_timeout(300);shot(g,'6-card')
    g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(300);put('ko','초조한');g.locator('#cbSend').click();g.wait_for_timeout(700);ok('고치기',g.inner_text('.cbcard .cbex span')=='초조한' and '녹음 듣기' in g.inner_text('.cbcard'))
    # 카톡 글 붙여 넣기
    g.evaluate("TGCLUB._.at('2027-01-14')");g.locator('.cbgrid button').nth(8).click();g.wait_for_timeout(300)
    g.evaluate("""x=>{const d=new DataTransfer();d.setData('text',x);document.querySelector('#clubForm textarea').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}""","📖 읽은 쪽 : 81 ~ 90\n📝 새 표현\n1. on edge : 불안한, 곤두선\nI was on edge all day.\n하루 종일 불안했어.\n2. put off - 미루다\n✍️ 오늘의 문장\nHe smiled first.\n그가 먼저 웃었다.\n💭 짧지만 좋았어.\n내일도 읽자.")
    got=[val('pages'),val('en'),val('ko'),val('ex'),val('exKo'),val('en',1),val('ko',1),val('sentence'),val('sentence_ko'),val('thought')];ok('카톡 글을 칸에 나눔',got==['81–90','on edge','불안한, 곤두선','I was on edge all day.','하루 종일 불안했어.','put off','미루다','He smiled first.','그가 먼저 웃었다.','짧지만 좋았어.\n내일도 읽자.'],got);shot(g,'6-paste')
    pa=lambda x:g.evaluate("""x=>{const d=new DataTransfer();d.setData('text',x);document.querySelector('#clubForm textarea').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))}""",x)
    pa("📖 11-20\n📝 오늘 표현 많다\n오늘의 표현 : take it for granted (당연하게 여기다)\nEx. I took my job for granted.\n→ 내 일을 당연하게 여겼어.\n✍️ 문장 : He smiled first. 그가 먼저 웃었다.\n💭 생각보다 어려웠어.");g.wait_for_timeout(200)
    got=[val('en'),val('ko'),val('ex'),val('exKo'),val('sentence'),val('sentence_ko'),val('thought')];ok('이름표가 섞인 글도 나눔 (R-065)',got==['take it for granted','당연하게 여기다','I took my job for granted.','내 일을 당연하게 여겼어.','He smiled first.','그가 먼저 웃었다.','생각보다 어려웠어.'],got);ok('못 넣은 줄은 보여 줌','못 넣은 줄 1개' in g.inner_text('#clubForm') and '오늘 표현 많다' in g.inner_text('#clubForm .cbbad'));g.evaluate("document.querySelector('#clubForm').scrollTop=0");g.wait_for_timeout(200);shot(g,'6-left');lw=[x for x in g.evaluate(JS).split('\n') if 'cb' in x];ok('못 넣은 줄 명암비',not lw,lw)
    g.go_back();g.wait_for_timeout(300);ok('뒤로 가면 방',not g.locator('#clubForm').is_visible() and g.locator('#clubRoom').is_visible())
    # 2-3. 운영
    g.evaluate("TGCLUB._.at('2027-01-13')");g.evaluate(r+".scrollTop=0");g.locator('.cbh .ops').click();g.wait_for_timeout(500);r3="document.querySelector('#clubAdmin')";low=[]
    def chk(n):
        shot(g,'7-'+n);ok('운영 '+n+' 넘침 없음',g.evaluate(f"{r3}.scrollWidth<={r3}.clientWidth"));low.extend(x for x in g.evaluate(JS).split('\n') if 'cb' in x)
    chk('att');rows=g.locator('.cbatt tbody tr').count();g.locator('.cbfl button').nth(1).click();ok('오늘 아직인 사람만',0<g.locator('.cbatt tbody tr').count()<rows)
    k=g.evaluate("TGCLUB._.kakao()");ok('카톡 글에 이름 없음',k.startswith('Day 8 · ') and not any(x in k for x in('Haru','Juno','Nari')),k)
    with g.expect_download() as dl:g.locator('.cbadd',has_text='내려받기').click()
    raw=open(dl.value.path(),encoding='utf-8',newline='').read();import csv as C,io;R=list(C.reader(io.StringIO(raw[1:])));ok('CSV: BOM, 15칸, 표현 하나가 한 줄',raw[0]=='\ufeff' and all(len(x)==15 for x in R) and len(R)>40,(dl.value.suggested_filename,len(R),R[0][:6]))
    g.locator('.cbtabs button').nth(1).click();g.locator('#cbPlanT').fill('1일차 1-10\n3일차 21-31(셋째줄까지 ~He sighs and then…)\nDay 9 85~92\n화이팅!\nDay 30 1-2\n4일차 40-31');g.wait_for_timeout(200);chk('plan')
    ok('분량 읽기',g.evaluate("JSON.stringify(TGCLUB._.readPlan(document.querySelector('#cbPlanT').value,20))")=='{"ok":[{"day_no":1,"pages":"1–10","note":""},{"day_no":3,"pages":"21–31","note":"셋째줄까지 ~He sighs and then…"},{"day_no":9,"pages":"85–92","note":""}],"bad":[["화이팅!","며칠째인지 못 찾았어"],["Day 30 1-2","Day 20까지만 있어"],["4일차 40-31","쪽수가 거꾸로야"]]}',g.inner_text('.cbbad').replace('\n',' '))
    g.locator('#cbPlanSave').click();g.wait_for_timeout(400);ok('인증이 있는 날은 한 번 묻는다',g.evaluate("document.querySelector('#cfmDlg').open"),g.inner_text('#cfmMsg'));shot(g,'7-ask');g.locator('#cfmYes').click();g.wait_for_timeout(500);ok('분량 저장','85–92' in g.inner_text('.cbpl'))
    ok('분량: 날짜 괄호, 부터~까지, 제목 줄 (R-066)',g.evaluate("JSON.stringify(TGCLUB._.readPlan('📖 1주차 분량\\n1일차(1/4) 1-10\\n2일차 1/5(화) 11~20\\n3일차 21쪽부터 30쪽까지',20))")=='{"ok":[{"day_no":1,"pages":"1–10","note":""},{"day_no":2,"pages":"11–20","note":""},{"day_no":3,"pages":"21–30","note":""}],"bad":[]}')
    g.locator('#cbPlanT').fill('1일차 1-10\n5일차 41-62');g.wait_for_timeout(200);ok('다음 날과 쪽이 어긋나면 알려 줌','Day 6은 아직 51–60쪽' in g.inner_text('#clubAdmin'));g.locator('#cbPlanT').fill('5일차 41-50');g.wait_for_timeout(200);ok('이어지면 조용함','아직 51' not in g.inner_text('#clubAdmin'));g.locator('#cbPlanT').fill('')
    g.locator('.cbtabs button').nth(2).click();g.wait_for_timeout(300);g.locator('.cbadd',has_text='자료 링크').click();g.locator('[data-url] textarea').fill('javascript:alert(1)');g.locator('#clubAdmin .cbgo').click();ok('https만',g.locator('#clubAdmin .cbmsg').count()==1);g.locator('[data-url] textarea').fill('https://example.com/a');chk('room');g.locator('#clubAdmin .cbgo').click();g.wait_for_timeout(300)
    g.locator('.cbmem button').last.click();g.wait_for_timeout(300);g.locator('#cfmYes').click();g.wait_for_timeout(500);ok('내보내기','Nari' not in g.inner_text('#clubAdmin'));ok('운영 명암비',not low,low)
    g.locator('#clubAdmin .cbx').click();g.wait_for_timeout(400);ok('운영 닫으면 방에 반영',g.locator('.cbinfo a[href="https://example.com/a"]').count()==1 and 'Nari' not in g.inner_text('.cbcrew'))
    # 6번 시험: 밀린 날을 토요일에 채우면 완료, 다음 월요일이면 늦게 완료. 엑셀 수식 막기
    def fill(en):
        g.wait_for_timeout(300)
        for k,v in(('en',en),('ko','뜻'),('ex','My example.'),('exKo','내 예문.'),('sentence','He smiled.'),('sentence_ko','웃었다.'),('thought','좋았어.')):put(k,v)
        g.locator('#cbSend').click();g.wait_for_timeout(2700)
    st=lambda n:g.evaluate("n=>document.querySelectorAll('.cbgrid button')[n-1].className",n)
    g.evaluate("TGCLUB._.at('2027-01-23')");left=big();shot(g,'7-sat')
    for i in range(4):g.locator('.cbmiss button').first.click();fill('=1+1')
    ok('토요일에 밀린 날을 차례로 채우면 완료','5개 남았어' in left and all('late' not in st(n) and 'wknd' in st(n) for n in range(11,15)),(left,big(),[st(n) for n in range(11,16)]))
    g.evaluate("TGCLUB._.at('2027-01-25')");g.locator('.cbgrid button').nth(14).click();fill('put off');ok('다음 주 월요일에 채우면 늦게 완료','late' in st(15),st(15));shot(g,'7-late')
    ok('CSV에서 수식이 글자로',"\"'=1+1\"" in g.evaluate("TGCLUB._.csv()"))
    g.go_back();g.wait_for_timeout(300);ok('뒤로 가기로 방이 닫힘',not g.locator('#clubRoom').is_visible());ok('방 오류 없음',not g.err,g.err)
    # 2-4. 서버가 있을 때 (가짜 서버. 실제 서버는 tests/sql과 tests/api.test.mjs가 본다)
    g=page('?debug=1');g.evaluate(CL);t=g.evaluate("""()=>{const K=TGCLUB._,s=K.sample(),d0=K.dateOf,now=Date.now(),kst=new Date(now+324e5).toISOString().slice(0,10),wd=(new Date(kst+'T00:00:00Z').getUTCDay()+6)%7;
      const start=new Date(Date.parse(kst+'T00:00:00Z')-(wd+7)*864e5).toISOString().slice(0,10);s.club.starts_on=start;s.club.id='c1';s.club.code='ABC234';
      const w=K.where(s.club),M=window.M={role:'member',calls:[],err:null,none:false};M.day=w.day;M.p=w.p;
      const g=()=>({club:{...s.club},role:M.role,plan:s.plan,members:s.members.map(m=>({id:m.id==='me'?'u9':m.id,me:m.id==='me',name:m.name||'EJ',role:'member'})),entries:M.es.map(e=>({...e}))});
      M.es=s.entries.filter(e=>e.user_id!=='me'&&e.day_no<w.day).map(e=>({...e,created_at:Date.parse(K.dateOf(s.club,e.day_no)+'T03:00:00Z'),audio_path:e.audio_secs?'x/1.webm':null,claps:e.claps+1,clapped:true}));
      const call=(n,f)=>(...a)=>{M.calls.push([n,...a]);return M.err?Promise.reject(Object.assign(new Error(M.err),{reason:M.err})):Promise.resolve(f(...a))};
      K.api(M.api={get:call('get',()=>M.none?null:JSON.parse(JSON.stringify(g()))),save:call('save',(id,day,e,o)=>({created_at:Date.now(),audio_path:o.blob?'u9/c1/n.webm':e.audio_path||null})),clap:call('clap',()=>true),plan:call('plan',r=>1),update:call('update',()=>true),kick:call('kick',()=>true),audioUrl:call('audioUrl',()=>null)});return M}""")
    HO="(TGCLUB.homeRow(),(document.querySelector('.cbhome')||{innerText:''}).innerText.replace(/\\n/g,' '))"
    g.evaluate(HO);g.wait_for_timeout(300);v=g.evaluate(HO);n=g.evaluate("M.calls.length");g.evaluate(HO);ok('서버 방의 홈 한 줄, 한 번만 불러옴',v.startswith('원서읽기 ') and n==1 and g.evaluate("M.calls.length")==1,(v,n));g.evaluate("TGCLUB._.api(null);TGCLUB.homeRow()");ok('서버가 없고 멤버가 아니면 사라짐',g.locator('.cbhome').count()==0);g.evaluate("TGCLUB._.api(M.api)")
    g.evaluate("M.err='offline';TGCLUB.open()");g.wait_for_timeout(300);ok('못 불러오면 까닭과 다시 불러오기','인터넷이 끊겼어' in g.inner_text('#clubRoom'),g.inner_text('#clubRoom .cbbig'));shot(g,'8-off')
    g.evaluate("M.err=null;M.none=true");g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(300);ok('방이 없으면 초대 링크 안내','초대 링크' in g.inner_text('#clubRoom'));shot(g,'8-none');g.locator('#clubRoom .cbx').click();g.wait_for_timeout(300)
    g.evaluate("M.none=false;TGCLUB.open()");g.wait_for_timeout(400);ok('서버 방: 예시 표시와 운영 없음',g.locator('.cbtag,.cbwhen,.cbh .ops').count()==0 and 'EJ' in g.inner_text('.cbcrew'),g.inner_text('#clubRoom .cbk'));shot(g,'8-live')
    g.evaluate("document.querySelectorAll('.cbgrid button')[0].click()");g.wait_for_timeout(300)
    put('en','on edge');put('ko','불안한');put('ex','I was on edge.');put('exKo','불안했어.');put('sentence','He smiled.');put('sentence_ko','웃었다.')
    g.locator('.cbadd',has_text='녹음하기').click();g.wait_for_timeout(1800);g.locator('.cbrf .cbgo').click();g.wait_for_timeout(700)
    g.evaluate("M.err='offline'");g.locator('#cbSend').click();g.wait_for_timeout(400);ok('끊기면 까닭을 알려 주고 남긴다','인터넷이 끊겼어' in g.inner_text('#cbSaved') and g.inner_text('#cbSend')=='다시 올리기')
    g.evaluate("M.err=null");g.locator('#cbSend').click();g.wait_for_timeout(2600);sv=g.evaluate("(()=>{const c=M.calls.filter(x=>x[0]==='save').pop();return [c[1],c[2],c[3].exprs[0].en,!!c[4].blob&&c[4].blob.size>0]})()");ok('다시 올리면 글과 녹음이 간다',sv==['c1',1,'on edge',True] and g.locator('.cbgrid .ok,.cbgrid .late').count()==1,sv)
    cl=g.locator('.cbclap[aria-pressed=true]').first;cl.click();g.wait_for_timeout(200);ok('박수 되돌리기가 서버로',g.evaluate("M.calls.filter(x=>x[0]==='clap').pop().slice(3)")==[1,False])
    g.locator('#clubRoom .cbx').click();g.wait_for_timeout(300);g.evaluate("M.role='owner';TGCLUB.open()");g.wait_for_timeout(500);g.locator('.cbh .ops').click();g.wait_for_timeout(300);g.locator('.cbtabs button').nth(1).click();g.locator('#cbPlanT').fill('20일차 198-208 (끝까지)');g.evaluate("M.err='offline'");g.locator('#cbPlanSave').click();g.wait_for_timeout(300);ok('분량 저장이 안 되면 화면도 그대로','끝까지' not in g.inner_text('.cbpl >> nth=-1'));g.evaluate("M.err=null");g.locator('#cbPlanSave').click();g.wait_for_timeout(300)
    ok('방장: 분량 저장','끝까지' in g.inner_text('.cbpl') and g.evaluate("JSON.stringify(M.calls.filter(x=>x[0]==='plan').pop())")=='["plan","c1",[{"day_no":20,"pages":"198–208","note":"끝까지"}]]');g.locator('.cbtabs button').nth(2).click();g.wait_for_timeout(200);ok('초대 링크','?club=ABC234' in g.inner_text('#clubAdmin'))
    ok('서버 방 오류 없음',not g.err,g.err)
    # 2-5. 초대 링크: 처음 온 사람이 첫 화면·이름 짓기를 지나 초대 장으로, 녹음이 먼저 시작되지 않는다
    room=lambda:g.locator('#clubRoom').is_visible()
    g=page('?demo=1&club=abc234');ok('첫 화면이 먼저',not room())
    for k in range(3):g.locator('.obp.on .obn').click();g.wait_for_timeout(1000)
    g.evaluate("[...document.querySelectorAll('.obp.on .obf button')].filter(e=>e.offsetParent)[0].click()");g.wait_for_timeout(1200);g.locator('#v2Name').fill('');g.keyboard.press('Enter');g.wait_for_timeout(200);ok('이름이 비면 엔터를 눌러도 그대로 (R-045)','영어 이름을 적어 줘' in g.inner_text('.v2nh'));g.locator('#v2Name').fill('Jamie');g.keyboard.press('Enter');g.wait_for_timeout(1800)
    ok('엔터로 이름 짓고 초대 장',room() and not g.locator('#session').is_visible() and g.inner_text('#clubRoom .cbgo')=='입장하기',big());shot(g,'9-invite');ok('초대 장 넘침 없음',g.evaluate(r+".scrollWidth<="+r+".clientWidth"));ok('입장하기까지 한 화면',g.evaluate("document.querySelector('#clubRoom .cbgo').getBoundingClientRect().bottom<=innerHeight"));low=[x for x in g.evaluate(JS).split('\n') if 'cb' in x];ok('초대 장 명암비',not low,low)
    g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(700);ok('입장하면 방, 주소의 코드는 지움',room() and g.locator('#clubRoom .cbgrid').count()==1 and 'club=' not in g.url and not g.evaluate("sessionStorage.getItem('tgclub-code')"),g.url);g.go_back();g.wait_for_timeout(400);ok('뒤로 한 번이면 홈',not room() and g.locator('#vToday').is_visible());ok('방을 닫아도 주소에 코드가 안 돌아옴 (R-022)','club=' not in g.url,g.url);g.reload();g.wait_for_timeout(2500);ok('새로고침해도 초대 장이 또 안 뜸',not room());ok('초대 오류 없음',not g.err,g.err)
    g=page('?debug=1&club=%3Cb%3E');g.wait_for_timeout(600);ok('이상한 코드','링크를 다시 확인' in big());shot(g,'9-bad')
    g=page('?debug=1',"sessionStorage.setItem('tgclub-code','ABC234')");g.wait_for_timeout(700);ok('로그인하고 돌아와도 초대 장',room() and g.inner_text('#clubRoom .cbgo')=='입장하기')
    g=page('?debug=1');g.evaluate(CL);g.evaluate("""()=>{const s=TGCLUB._.sample(),c={...s.club,id:'c1',code:'ABC234'},M=window.M={p:{},perr:null,jerr:null,calls:[]};const no=r=>Promise.reject({reason:r});
      TGCLUB._.api({peek:x=>{M.calls.push(x);return M.perr?no(M.perr):Promise.resolve({name:'원서읽기 <b>3기</b>',book:c.book,author:c.author,starts_on:c.starts_on,ends_on:'2027-01-29',days:20,count:3,cap:12,full:false,member:false,...M.p})},join:x=>{M.calls.push('join '+x);return M.jerr?no(M.jerr):Promise.resolve('c1')},get:()=>Promise.resolve({club:c,role:'member',plan:s.plan,members:[{id:'u9',me:true,name:'EJ',role:'member'}],entries:[]})})}""")
    inv=lambda js:(g.evaluate(js+";TGCLUB._.invite('ABC234')"),g.wait_for_timeout(400))
    inv("M.perr='club_not_found'");ok('없는 코드','링크를 다시 확인' in big());inv("M.perr=null;M.p={full:true}");ok('정원이 참','자리가 다 찼어' in big() and '은진에게 말해 줘' in g.inner_text('#clubRoom') and g.locator('#clubRoom .cbgo').count()==0);shot(g,'9-full')
    inv("M.perr='offline';M.p={}");ok('인터넷이 끊기면 다시 불러오기','인터넷이 끊겼어' in g.inner_text('#clubRoom'));g.evaluate("M.perr=null");g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(400);ok('다시 열면 초대 장, <b>는 글자로','<b>3기</b>' in g.inner_text('#clubRoom .cbk'))
    g.evaluate("M.jerr='offline'");g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(400);ok('입장 실패하면 다시 입장하기',g.inner_text('#clubRoom .cbgo')=='다시 입장하기');g.evaluate("M.jerr=null");g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(700);ok('다시 눌러 입장',g.locator('#clubRoom .cbgrid').count()==1 and g.evaluate("M.calls.pop()")=='join ABC234')
    inv("M.p={member:true}");g.wait_for_timeout(300);ok('이미 멤버면 바로 방',g.locator('#clubRoom .cbgrid').count()==1);ok('초대(서버) 오류 없음',not g.err,g.err)
    # 로그인 화면: 서버에 Apple이 꺼져 있는 동안 단추를 숨긴다 (가짜 주소로 화면만 연다)
    g=page('?x=1',"addEventListener('DOMContentLoaded',()=>{},true);Object.defineProperty(window,'TG_CONFIG',{get:()=>({supabaseUrl:'https://example.invalid',supabaseAnonKey:'x'.repeat(40)}),set(){}})");ok('로그인은 Google만',g.locator('.tgg .tga-google').count()==1 and g.locator('.tga-apple,.obp-apple').count()==0,g.locator('.tgg').count());shot(g,'9-gate')
    # 카톡 안 브라우저: 바깥 브라우저로 여는 주소에 코드가 그대로 있고, 코드가 없는 체험 주소에서는 막지 않는다
    KA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 11.0.0'
    g=page('?debug=1&club=ABC234',ua=KA);outs=[];g.on('request',lambda q:outs.append(q.url) if q.url.startswith('kakaotalk') else 0);ok('카톡 안내가 보임',g.locator('.cbkko').is_visible() and not room(),g.inner_text('.cbkko .cbbig'));shot(g,'9-kakao');ok('안내 넘침 없음',g.evaluate("document.querySelector('.cbkko').scrollWidth<=innerWidth"))
    g=page('?debug=1',ua=KA);ok('코드가 없으면 안 막음',g.locator('.cbkko').count()==0)
    # 마이·샵에서 새로고침해도 앱이 살아 있다 (R-011: 마이에서 새로고침하면 스크립트가 통째로 멈췄다)
    for h in('my','my/shop','words','feed'):
        g=page('?debug=1#'+h);ok('#'+h+'에서 새로고침',not g.err and g.evaluate("!!(window.TGV2&&window.tgDebug)"),g.err)
        if h=='my':ok('마이 토키 카드가 그려짐',g.evaluate("!!document.querySelector('#myTop').childElementCount&&/옷장 열기/.test(document.querySelector('#myTop').innerText)"));shot(g,'2-my-reload')
    for f in('privacy','terms'):
        g=b.new_context(viewport={'width':W,'height':H},is_mobile=True,service_workers='block').new_page();g.goto(U.replace('index',f));g.wait_for_timeout(400);ok(f+' 폭에 맞음',g.evaluate("document.documentElement.scrollWidth")<=W,g.evaluate("document.documentElement.scrollWidth"));shot(g,'9-'+f)
    # 시리얼로그 사진을 고른 뒤: 말하기 시작만 크게, 목소리와 교정은 접혀 있다 (R-019)
    g=page('?debug=1#feed');g.evaluate(CL);g.evaluate("(async()=>{const c=document.createElement('canvas');c.width=600;c.height=800;const b=await new Promise(r=>c.toBlob(r)),d=new DataTransfer();d.items.add(new File([b],'a.png',{type:'image/png'}));const i=document.querySelector('#srFileGal');i.files=d.files;i.dispatchEvent(new Event('change'))})()");g.wait_for_timeout(1300)
    now=lambda:g.inner_text('#srMoreNow');ok('고를 것은 접혀 있고 말하기 시작이 보임',now()=='앱 목소리 · 교정 보고 올리기' and not g.locator('.srvoice').is_visible() and g.evaluate("document.querySelector('#srBegin').getBoundingClientRect().bottom<innerHeight"),now());shot(g,'9-sr')
    g.locator('#srMore summary').click();g.locator('[data-sv=mine]').click();g.locator('[data-fb=plain]').click();g.wait_for_timeout(300);ok('바꾸면 줄에 보임',now()=='내 목소리 · 바로 올리기',now());shot(g,'9-sr-open');ok('펼쳐도 넘침 없음',g.evaluate("[...document.querySelectorAll('#srMore button')].every(e=>e.scrollWidth<=e.clientWidth+1)&&document.querySelector('#srPre').scrollWidth<=document.querySelector('#srPre').clientWidth"));lw=[x for x in g.evaluate(JS).split('\n') if 'srMore' in x];ok('접는 칸 명암비',not lw,lw)
    g.locator('.srhow [data-how=text]').click();g.wait_for_timeout(300);ok('글로 쓰면 목소리는 안 물음',now()=='바로 올리기' and not g.locator('.srvoice').is_visible() and g.locator('#srTxt').is_visible() and not g.err,g.err)
    # 쉬기 없음 · 주 7일 챌린지: 쉬기 단추와 셈이 없다. 1/4(월) 주부터 7칸, 그 전 주는 5칸 (R-043)
    for d,n in(('2027-01-02',5),('2027-01-06',7)):
        DT="(()=>{const D=Date,o=D.parse('"+d+"T10:00:00')-D.now();window.Date=class extends D{constructor(...a){super(...(a.length?a:[D.now()+o]))}static now(){return D.now()+o}}})()"
        for sq in(5,1):
            g=page(f'?debug=1&squad={sq}',DT);g.evaluate(CL);g.locator('.sqbar').click() if g.locator('.sqbar').get_attribute('aria-expanded')=='false' else 0;g.wait_for_timeout(400);h=g.inner_text('#v2Sq')+g.inner_text('#vToday');ok(f'{d} {sq}명 홈에 쉬기 단추 없음','오늘 쉬기' not in h and '남았어' not in g.inner_text('#v2Sq') and '매일 1분' in h);shot(g,f'1-norest-{d[-2:]}-{sq}')
            ok('예약 단추 글이 안 겹치고 안 넘침',g.evaluate("(()=>{const r=q=>document.querySelector('.sqtk.n '+q).getBoundingClientRect(),b=r('b'),s=r('small'),k=document.querySelector('.sqtk.n').getBoundingClientRect();return b.right<=s.left&&s.right<=k.right-8&&r('.sqti').right<=b.left})()"))
            if sq==1:ok('혼자 칸 수',g.locator('.sqwk i').count()==n and g.evaluate("(e=>e.scrollWidth<=e.clientWidth+1)(document.querySelector('.sqwk'))"))
        g=page('?debug=1&squad=5#feed',DT);g.evaluate(CL);g.wait_for_timeout(300);m=g.inner_text('#chkMode').replace('\n',' ');ok(f'피드 챌린지 {n}칸, 쉬기권 2장',g.locator('.cmweek i').count()==n and '쉬기권 2장' in m and '주 5회' not in m,m);g.evaluate("document.querySelector('#chkMode').scrollIntoView({block:'center'})");shot(g,f'1-chal-{d[-2:]}');ok('피드 챌린지 넘침 없음',g.evaluate("[...document.querySelectorAll('#chkMode *')].every(e=>e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline')") and g.evaluate(OV)<=0);lw=[x for x in g.evaluate(JS).split('\n') if 'chkMode' in x];ok('피드 챌린지 명암비',not lw,lw)
        if n==7:
            g.locator('#chkMode .chri').click();g.wait_for_timeout(300);ok('규칙에 쉬기권','쉬기권이 연속을 지켜' in g.inner_text('#chRuleDlg') and '2회' not in g.inner_text('#chRuleDlg'));shot(g,'1-rule');g.evaluate(CL);g.evaluate("location.hash='home'");g.wait_for_timeout(400);g.locator('.sqbar').click() if g.locator('.sqbar').get_attribute('aria-expanded')=='false' else 0;g.locator('.sqtk.n').click();g.wait_for_timeout(300);ok('예약 창에 쉬기권','쉬기권이 있으면' in g.inner_text('.sqdlg[open]'));shot(g,'1-reserve')
            # 쉬기권: 2장 선물 → 하루 빠지면 저절로 1장, 연속은 그대로(숫자는 안 늘어남) → 다 쓰면 1일부터 → 당근으로 사고 되돌리기
            g=page('?debug=1&squad=5',DT);ST="[TGV2.streak().cur,TGV2.rest.n()]";ok('처음 2장',g.evaluate(ST)[1]==2);g.evaluate("tgDebug.streak(4)");g.wait_for_timeout(500);c0=g.evaluate(ST)[0];g.evaluate("tgDebug.dropDay(1)");g.wait_for_timeout(600);g.evaluate("TGV2.guard()");g.wait_for_timeout(1300);a=g.evaluate(ST);ok('하루 빠지면 쉬기권 1장, 연속은 안 끊김',a==[c0-1,1] and '쉬기권 1장으로' in g.inner_text('body'),(c0,a));shot(g,'1-rest-used')
            g.evaluate("tgDebug.v266SetShields(0)");g.evaluate("tgDebug.streak(4)");g.evaluate("TGV2.shieldClear()");g.wait_for_timeout(300);g.evaluate("tgDebug.dropDay(1)");g.wait_for_timeout(500);g.evaluate("TGV2.guard()");g.evaluate("tgDebug.autoDive()");g.wait_for_timeout(900);a=g.evaluate(ST);ok('쉬기권이 없으면 1일부터',a[0]<=1 and a[1]==0 and '어제는 못 했네' in g.inner_text('body'),a)
            g.evaluate("TGV2.give(40)");g.evaluate("location.hash='my'");g.wait_for_timeout(700);g.locator('.v2rest').scroll_into_view_if_needed();w0=g.evaluate("TGV2.rest.wallet()");shot(g,'1-rest-buy');g.locator('.v2rbuy').click();g.wait_for_timeout(500);a=g.evaluate("[TGV2.rest.n(),TGV2.rest.wallet()]");ok('당근 15개로 1장',a==[1,w0-15],(w0,a));g.locator('#toast .tundo').click();g.wait_for_timeout(300);ok('되돌리기',g.evaluate("[TGV2.rest.n(),TGV2.rest.wallet()]")==[0,w0]);g.locator('.v2rbuy').click();g.wait_for_timeout(300);g.locator('.v2rbuy').click();g.wait_for_timeout(300);ok('2장이면 더 못 삼',g.locator('.v2rbuy').count()==0 and g.evaluate("TGV2.rest.n()")==2,g.inner_text('.v2rest'));ok('쉬기권 오류 없음',not g.err,g.err)
    # 출석 색(평일·주말·늦게·아직)과 도장판, 피드의 스터디 방/전체(R-044), 옷 되돌리기(R-039)
    g=page('?debug=1&squad=5');g.evaluate(CL);g.evaluate("TGCLUB.open();TGCLUB._.at('2027-01-14')");v=g.evaluate("[[8],[9],[1,'2027-01-08T14:59:00Z'],[1,'2027-01-08T15:00:00Z'],[1,'2027-01-10T14:59:00Z'],[1,'2027-01-10T15:00:00Z']].map(a=>TGCLUB._.stat(...a)).join()");ok('출석 네 가지 색',v=='miss,,ok,wknd,wknd,late',v);ok('색 이름표',g.locator('.cblg span').all_inner_texts()==['평일 완료','주말 완료','늦게 완료','아직'])
    g.locator('.cbh .ops').click();g.wait_for_timeout(400);ok('도장판',g.locator('.cbst>div').count()==8 and g.locator('.cbst .on').count()==6 and '6/8명' in g.inner_text('#clubAdmin .cbs'));shot(g,'7-stamp');lw=[x for x in g.evaluate(JS).split('\n') if 'cb' in x or 'club' in x];ok('도장판 명암비·넘침',not lw and g.evaluate("document.querySelector('#clubAdmin').scrollWidth<=innerWidth"),lw)
    g=page('?debug=1&squad=3#feed');g.evaluate(CL);g.evaluate("""()=>{const Q=document.querySelector('.shq2').textContent.trim();window.SOCIAL_SHARED.length=0;window.SOCIAL_MEMBERS.forEach(m=>m.entries=[]);window.QS=new Proxy({},{get:()=>({q:Q,c:'Daily Life'})});tgDebug.dbgQuickDone()}""");g.wait_for_timeout(1000);g.locator('#doneClose').click();g.evaluate(CL);g.evaluate("location.hash='home'");g.wait_for_timeout(300);g.evaluate("location.hash='feed'");g.wait_for_timeout(600);g.locator('#feedList .shlock .btn').click();g.wait_for_timeout(500);ok('나만 말했으면 그렇게 말하고 내 카드가 보임','아직 나만 말했어' in g.inner_text('#vFeed .shsub') and '멤버들과 나눴어' in g.inner_text('#vFeed'),g.inner_text('#vFeed .shsub'));shot(g,'9-onlyme')
    g.evaluate("""()=>{const Q=document.querySelector('.shq2').textContent.trim(),T=window.SOCIAL_SHARED;T.length=0;const a={};window.SOCIAL_MEMBERS.forEach(m=>a[m.id]={text:'I like it.',when:'오늘'});T.push({id:'t',q:Q,answers:a})}""");CT=lambda k:(g.locator('#feedScope button').nth(k).click(),g.wait_for_timeout(400),g.inner_text('#vFeed .shsub'))[2];x,y=CT(1),CT(0);ok('스터디 방과 전체가 다르다','멤버 2명' in y and '멤버' in x and '멤버 2명' not in x,(x,y))
    g=page('?debug=1');g.evaluate(CL);g.evaluate("[...document.querySelectorAll('.dbgw button')].find(b=>b.textContent.includes('당근 +100')).click();location.hash='my/shop'");g.wait_for_timeout(800)
    SH="(()=>{const s=JSON.parse(localStorage.getItem('tgdaily-debug'));return JSON.stringify([s.wallet.spent,s.shop.owned,Object.entries(s.shop.equipped).filter(x=>x[1]),(s.carrotLog||[]).length])})()"
    s0=g.evaluate(SH);g.locator('.v2cc').first.click();g.wait_for_timeout(300);g.locator('#vShop .v2cb:not(.gh)').last.click();g.wait_for_timeout(400);s1=g.evaluate(SH);shot(g,'9-undo');ok('사면 되돌리기가 보임',s1!=s0 and g.locator('#toast .tundo').is_visible(),g.inner_text('#toast'));g.locator('#toast .tundo').click();g.wait_for_timeout(400);ok('되돌리면 당근·옷장·입은 옷 그대로',g.evaluate(SH)==s0 and not g.err,(s0,s1,g.evaluate(SH),g.err))
    # 홈의 원서읽기 한 줄(R-023): 멤버에게만, 누르면 바로 인증하기, 뒤로 두 번이면 홈. 첫 화면 안에 다 보인다
    g=page('?debug=1&squad=5');g.evaluate(CL);HR="(document.querySelector('.cbhome')||{innerText:''}).innerText.replace(/\\n/g,' ')";ok('멤버가 아니면 홈에 원서읽기 없음',g.evaluate(HR)=='')
    g.evaluate("TGV2.club.leave('book-club-3');TGV2.study(false);TGCLUB._.at('2027-01-02');TGCLUB.homeRow()");ok('시작 전에는 여는 날','1월 4일 시작' in g.evaluate(HR),g.evaluate(HR));g.evaluate("TGCLUB._.at('2027-01-12');TGCLUB.homeRow()");g.wait_for_timeout(300);ok('오늘 분량과 인증하기',g.evaluate(HR)=='원서읽기 Day 7 · 61–70쪽 인증하기',g.evaluate(HR));ok('한 줄이 첫 화면에 보임',g.evaluate("document.querySelector('.cbhome').getBoundingClientRect().bottom<document.querySelector('.tabbar').getBoundingClientRect().top"));shot(g,'9-homerow');lw=[x for x in g.evaluate(JS).split('\n') if 'cbhome' in x];ok('한 줄 명암비',not lw,lw)
    g.locator('.cbhome').click();g.wait_for_timeout(500);ok('한 번에 인증하기로',g.locator('#clubForm').is_visible());g.go_back();g.wait_for_timeout(400);ok('뒤로 가면 방',g.locator('#clubRoom').is_visible() and not g.locator('#clubForm').is_visible());g.go_back();g.wait_for_timeout(400);ok('한 번 더 가면 홈',not g.locator('#clubRoom').is_visible() and g.locator('#start').is_visible())
    g.evaluate("TGCLUB._.at('2027-01-16');TGCLUB.homeRow()");ok('주말에는 남은 수','개 남았어' in g.evaluate(HR),g.evaluate(HR));g.evaluate("TGCLUB._.at('2027-02-02');TGCLUB.homeRow()");ok('끝나면 사라짐',g.evaluate(HR)=='' and not g.err,g.err)
    # 고친 자리만 짝으로(R-024), 자주 하는 실수(R-026)
    pr=g.evaluate("t=>TGV2.correctText(t,null).items.flatMap(i=>i.pairs||[]).map(p=>p.me+'>'+p.fix)",'I drink coffee three cup and I have meeting with my boss so I am stress');ok('고친 자리만 짝으로',pr==['coffee three cup>three cups of coffee','have meeting>have a meeting','I am stress>I am stressed'],pr)
    same=['I have three hour meetings','we went to the shopping mall','I had cold water','I have two kids and one is five years old','I have a meeting and he is under stress','I waited for ten minutes'];df=[x for x in same if g.evaluate("t=>TGV2.correctText(t,null).plain",x)!=x+'.'];ok('맞는 말은 그대로',not [x for x in df if x[0].isupper()] and g.evaluate("TGV2.correctText('we went to the shopping mall',null).plain")=='We went to the shopping mall.',df)
    # 막혔을 때 나오는 한국어 마디(R-027)
    kc=[('회의가 길어져서 I was very tired','Because the meeting ran long, I was very tired.'),("I'm tired because 야근해서","I'm tired because I worked late."),('I 집에 가서 slept','After I got home, I slept.'),('I 친구 만나서 had dinner','I met my friend and had dinner.'),('I usually 퇴근하고 go home','After work, I usually go home.'),('I had lunch 회사에서','I had lunch at work.')]
    df=[(k,o) for k,w in kc for o in [g.evaluate("t=>TGV2.correctText(t,null).plain",k)] if o!=w];ok('막힌 한국어 마디를 통째로',not df,df)
    pt=[('I woke up late today so I skipped breakfast and run to the subway','I woke up late today so I skipped breakfast and ran to the subway.'),('it was so crowded that I cannot move',"It was so crowded that I couldn't move."),('we met at six and go to the cafe','We met at six and went to the cafe.'),('I went to the gym to run and get a good body','I went to the gym to run and get a good body.'),('I had a burger and drink with my friend','I had a burger and drink with my friend.'),('it is so crowded that I cannot move','It is so crowded that I cannot move.'),('I usually wake up and run to work','I usually wake up and run to work.'),('I took a class that helps me speak and get a job','I took a class that helps me speak and get a job.')]
    df=[(k,o) for k,w in pt for o in [g.evaluate("t=>TGV2.correctText(t,null).plain",k)] if o!=w];ok('앞이 과거면 뒤도 과거(R-051)',not df,df)
    # 진짜 주소에서 처음 온 사람이 1분 말하고 나누기: 내 글은 확정한 교정본(R-046), 지어낸 친구는 예시라고 말한다(R-048)
    RL="""(()=>{const o=performance.now.bind(performance);let k=1,b=0,a=0;performance.now=()=>a+(o()-b)*k;window.__fast=n=>{a=performance.now();b=o();k=n};const L=['yesterday I go to the market with my friend','and we buy three apple','my boss give me many work these day'];
    window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){this.r=[];let i=0;this.t=setInterval(()=>{const x=[{transcript:(i?' ':'')+L[i++%3],confidence:.9}];x.isFinal=true;this.r.push(x);this.onresult&&this.onresult({resultIndex:this.r.length-1,results:this.r})},700)}stop(){clearInterval(this.t);setTimeout(()=>this.onend&&this.onend(),30)}abort(){this.stop()}}})()"""
    g=page('',RL)
    for k in range(3):g.locator('.obp.on .obn').click();g.wait_for_timeout(700)
    g.evaluate("[...document.querySelectorAll('.obp.on .obf button')].filter(e=>e.offsetParent)[0].click()");g.wait_for_timeout(900);g.locator('#v2Name').fill('Jamie');g.keyboard.press('Enter');g.wait_for_timeout(1500)
    g.locator('#sBtn').click();g.wait_for_timeout(1500);g.evaluate('__fast(5)');g.wait_for_timeout(12500);g.evaluate('__fast(1)');g.locator('#sBtn').click();g.wait_for_timeout(1800);g.locator('#revFb').click();g.locator('#cheerPrimary').click(timeout=15000);g.wait_for_timeout(1500);g.locator('#confirmBtn').click();g.wait_for_timeout(500)
    g.locator('.v2sh2.go').click();g.wait_for_timeout(300);g.locator('#doneFinish').click();g.wait_for_timeout(900);g.evaluate("location.hash='feed'");g.wait_for_timeout(900)
    g.evaluate("""()=>{const Q=document.querySelector('.shq2').textContent.trim(),T=window.SOCIAL_SHARED;T.length=0;const a={};window.SOCIAL_MEMBERS.forEach(m=>a[m.id]={text:'I like it.',when:'오늘'});T.push({id:'t',q:Q,answers:a})}""");g.evaluate("location.hash='home'");g.wait_for_timeout(300);g.evaluate("location.hash='feed'");g.wait_for_timeout(700)
    h=g.inner_text('#feedList .fcard.mine .hl');v=g.inner_text('#vFeed');ok('피드의 내 글은 교정본',h.startswith('Yesterday I went to the market') and 'three apples' in h,h);import re as _r
    ok('진짜 주소에서는 예시라고 말함','아직은 예시 답' in v and not _r.search(r'멤버 \d+명도',v) and g.locator('#feedList .fcard:not(.mine) .who small').first.inner_text().startswith('예시'));shot(g,'1-feed-real')
    g.locator('#vFeed [data-fd=sr]').click();g.wait_for_timeout(500);ok('시리얼로그도 예시라고','지금은 예시야' in g.inner_text('#vFeed') and not g.err and g.evaluate(OV)<=0,g.err)
    # 서버가 있을 때 진짜 멤버의 답(R-049)과 이름(R-050). 가짜 서버, 바로 앞에서 말하고 나눈 사람으로
    MK="""()=>{const ok=x=>Promise.resolve(JSON.parse(JSON.stringify(x))),now=Date.now(),M=window.M={calls:[],err:null,rows:[]};
 const c=(n,f)=>(...a)=>{M.calls.push([n,...a]);return M.err?Promise.reject(Object.assign(new Error(M.err),{reason:M.err})):ok(f(...a))};
 const Q=()=>document.querySelector('.shq2')?document.querySelector('.shq2').textContent.trim():'';
 M.mk=(id,u,n,q,t,f)=>({id,userId:u,nickname:n,question:q,qid:1,transcript:t,corrected:f?{corrected:f}:null,day:'x',at:now-36e5,mine:false});
 TGLIVE._.api({session:()=>ok({userId:'u1'}),profile:{save:c('name',()=>true)},talks:{save:c('save',()=>({id:'t'})),share:c('share',()=>true),remove:c('del',()=>true),
  feed:c('feed',o=>o.question?[M.mk('a1','ua','Mina <b>x</b>',o.question,'I walk to the river yesterday.','I walked to the river yesterday.')]:[M.mk('a1','ua','Mina <b>x</b>','zz','dup','dup'),M.mk('b1','ub','Tori','What is your favorite snack these days?','I like rice cake.','I like rice cakes.')])},
  social:{reactions:c('counts',()=>({a1:{clap:2,fire:0,mine:['clap']}})),react:c('react',(k,i,e,on)=>({clap:on?2:1,fire:on?1:0,mine:[]}))},
  safety:{report:c('report',()=>({reported:true})),block:c('block',()=>true)},
  seereal:{remove:c('srdel',()=>true),feed:c('sr',()=>[{id:'s1',userId:'ua',nickname:'Mina',mine:false,photoUrl:'assets/seereal/jun-cooking-apples.webp',transcript:'I am cooking apples.',corrected:"I'm cooking apples.",createdAt:now-6e5,phrases:null}])}});TGLIVE.wake()}"""
    g.evaluate("location.hash='home'");g.evaluate(MK);g.wait_for_timeout(700);nm=lambda:g.evaluate("M.calls.filter(x=>x[0]==='name').map(x=>x[1].nickname)");ok('이름이 서버로 한 번',nm()==['Jamie'],nm());g.evaluate("TGLIVE.wake()");g.wait_for_timeout(300);ok('안 바뀌면 다시 안 보냄',nm()==['Jamie']);g.evaluate("TGV2.setName('Jay')");g.wait_for_timeout(400);ok('바꾸면 다시 보냄',nm()==['Jamie','Jay'],nm())
    g.evaluate("location.hash='feed'");g.wait_for_timeout(400);g.locator('#vFeed [data-fd=quest]').click();g.wait_for_timeout(900);v=g.inner_text('#vFeed');ok('진짜 멤버 답만 보임','멤버 1명도 말했어' in v and 'Mina <b>x</b>' in v and '오늘 다른 질문에 답한 멤버' in v and 'Tori' in v and '예시' not in v and v.count('Mina')==1 and g.locator('#feedList .fcard').count()==3,v[:200]);shot(g,'1-feed-live');lw=[x for x in g.evaluate(JS).split('\n') if 'lv' in x];ok('진짜 피드 명암비·넘침',not lw and g.evaluate(OV)<=0,lw)
    rc=g.locator('#feedList .fcard:not(.mine) .react');rc.nth(1).click();g.wait_for_timeout(300);ok('박수가 서버로',g.evaluate("M.calls.filter(x=>x[0]==='react').pop()")==['react','talk','a1','fire',True] and rc.nth(1).get_attribute('aria-pressed')=='true')
    g.evaluate("M.err='offline'");g.locator('.v2shsw').click();g.wait_for_timeout(500);qq=lambda:g.evaluate("Object.values(TGLIVE._.box().q)");ok('끊긴 채 나만 보기: 아직 보인다고 말하고 적어 둠','아직 멤버에게 보여' in g.inner_text('#toast') and qq()==[0],(g.inner_text('#toast'),qq()))
    g.evaluate("M.err=null;M.calls.length=0;TGLIVE.wake()");g.wait_for_timeout(600);ok('이어지면 내려감',qq()==[] and g.evaluate("M.calls.filter(x=>x[0]==='save').map(x=>x[2].share)")==[False]);g.locator('#feedList .shlock .btn').click();g.wait_for_timeout(600);ok('나누면 확정한 교정본이 간다',g.evaluate("(x=>x[2].share&&x[2].fix.startsWith('Yesterday I went to the market')&&x[2].uploadAudio===false)(M.calls.filter(x=>x[0]==='save').pop())"))
    ok('동기화가 나눈 것을 지우지 않음',g.evaluate("(()=>{const id=Object.keys(JSON.parse(localStorage.getItem('tgdaily-v1')).social.shared)[0];return TGLIVE.opts(TGV2.share.find(id)).share})()"))
    g.locator('.lvmore').first.click();g.wait_for_timeout(300);shot(g,'1-feed-menu');g.locator('#v2Sheet button').first.click();g.wait_for_timeout(600);ok('신고',g.evaluate("M.calls.find(x=>x[0]==='report')")==['report','talk','a1','other'] and '신고했어' in g.inner_text('#toast'))
    g.evaluate("M.err='offline';TGLIVE._.api(TGLIVE._.now());TGV2.st.after()");g.wait_for_timeout(600);ok('못 불러오면 다시 불러오기','인터넷이 끊겼어' in g.inner_text('#feedList') and '예시' not in g.inner_text('#feedList'));shot(g,'1-feed-off');g.evaluate("M.err=null");g.locator('.lvnote button').click();g.wait_for_timeout(700);ok('다시 누르면 보임','Mina' in g.inner_text('#feedList'))
    g.locator('#vFeed [data-fd=sr]').click();g.wait_for_timeout(700);v=g.inner_text('#srFeed');ok('시리얼로그도 진짜만','지금 1장' in v and '예시' not in v and not g.err,(v[:120],g.err))
    # 지우면 서버에서도 지워진다(R-053): 되돌리면 안 지우고, 끊겼으면 적어 뒀다가 다시
    sid=g.evaluate("Object.keys(JSON.parse(localStorage.getItem('tgdaily-v1')).social.shared)[0]");dl=lambda:g.evaluate("M.calls.filter(x=>x[0]==='del').map(x=>x[1])");left=lambda:g.evaluate("TGLIVE.dels()")
    def trash():g.evaluate("location.hash='my'");g.wait_for_timeout(600);g.locator('#hist .hdel').first.click();g.wait_for_timeout(300);g.locator('#cfmYes').click();g.wait_for_timeout(700)
    g.evaluate("M.calls.length=0");trash();n1=left();g.locator('#toast button',has_text='되돌리기').click();g.wait_for_timeout(8200);ok('지웠다 되돌리면 서버는 그대로',n1==[sid] and dl()==[] and left()==[],(n1,dl(),left()))
    g.evaluate("M.err='offline'");trash();g.wait_for_timeout(7600);ok('끊긴 채 지우면 말해 주고 적어 둠','인터넷이 되면 바로 지울게' in g.inner_text('#toast') and left()==[sid],(g.inner_text('#toast'),left()));shot(g,'1-del-off')
    g.evaluate("M.err=null;M.calls.length=0;TGLIVE.wake()");g.wait_for_timeout(700);ok('이어지면 서버에서도 지움',dl()==[sid] and left()==[] and not g.err,(dl(),left(),g.err))
    # 시도 하나만 지움: 오늘 글은 남은 시도로 바꿔 올리고, 지난 날 글은 내린다
    CUT="""d=>{const s={id:'cut'+d,date:d||TGV2.todayKey(),q:'Q',takes:[{text:'one'},{text:'two'}]},F=TGV2.share.find,O=TGV2.share.on,C=TGV2.share.can;let on=true;M.calls.length=0;
     TGV2.share.find=i=>i===s.id?s:F(i);TGV2.share.on=x=>x===s?on:O(x);TGV2.share.can=x=>x===s||C(x);const U=TGV2.share.undo;TGV2.share.undo=x=>{if(x===s)on=false;else U(x)};
     TGLIVE.cut(s,true);s.takes.pop();return new Promise(r=>setTimeout(()=>{TGV2.share.find=F;TGV2.share.on=O;TGV2.share.can=C;TGV2.share.undo=U;r([on,M.calls.filter(x=>x[0]==='save'||x[0]==='share').map(x=>x[0]==='save'?[x[0],x[1].takes.length,x[2].share]:x)])},8200))}"""
    v=g.evaluate(CUT,'');ok('오늘 시도를 지우면 남은 시도로 바꿔 올림',v==[True,[['save',1,True]]],v);v=g.evaluate(CUT,'2026-12-20');ok('지난 날 시도를 지우면 내림',v==[False,[['share','cut2026-12-20',False]]],v)
    # 하지 않은 말을 지어내지 않기(R-054·R-055), 말이 막힌 날 자주 나온 문장(R-056)
    v=g.evaluate('''a=>a.map(x=>TGV2.correctText(x.join(' '),x).plain)''',[['when I was young we go there every summer'],['I feel bad'],['it makes me happily'],['when I was 20 I have a dog'],['When I was young'],['coffee, subway, tired'],['요즘은 바빠서 못 가'],['물이 너무 차가워서 I could not stay long'],['I have to 휴가를 내야 해'],['she is more taller than me and I am worry about it'],['I know what you eat'],['my friend name is Mina and I can not decide what eat']])
    ok('말한 만큼만 고침',v[:5]==['When I was young we went there every summer.','I feel bad.','It makes me happy.','When I was 20 I had a dog.','When I was young, I lived in a small town.'] and v[5].startswith("I'd like to talk about coffee"),v[:6]);ok('막힌 날 문장',v[6:]==["Because I'm busy these days, I can't go.",'Because the water was so cold, I could not stay long.','I have to take a day off.','She is taller than me and I am worried about it.','I know what you eat.',"My friend's name is Mina and I can not decide what to eat."],v[6:])
    # 모두 같은 질문(R-052): 120일 동안 겹치지 않고, 시즌에는 하루 걸러 시즌 질문. 서버가 있는 주소에서만
    v=g.evaluate("(()=>{const k=n=>{const d=new Date(Date.UTC(2027,1,1+n));return d.toISOString().slice(0,10)},a=[...Array(59).keys()].map(n=>TGV2.dayQ(k(n)).q),j=[...Array(28).keys()].map(n=>TGV2.dayQ('2027-01-'+String(n+4).padStart(2,'0')).q);return [new Set(a).size,new Set(j).size,j.slice(0,3)]})()");ok('날짜마다 다른 질문',v[0]==59 and v[1]>=20,v)
    def conf(r):r.fulfill(content_type='text/javascript',body="window.TG_CONFIG={supabaseUrl:'http://127.0.0.1:1',supabaseAnonKey:'x',aiEnabled:false}")
    qs=[]
    for seen in('[]','[3,4,5]'):
        c=b.new_context(viewport={'width':W,'height':H},service_workers='block');q=c.new_page();q.route('**/*',lambda r:r.continue_() if '127.0.0.1:%d'%srv.server_address[1] in r.request.url else r.abort());q.route('**/config.js*',conf);q.add_init_script("if(!localStorage.getItem('tgdaily-v1'))localStorage.setItem('tgdaily-v1',JSON.stringify({seen:%s}))"%seen);q.goto(U,wait_until='domcontentloaded');q.wait_for_timeout(1800);qs.append(q.evaluate("[JSON.parse(localStorage.getItem('tgdaily-v1')).today.qid,TGV2.dayQ(TGV2.todayKey()).i]"));c.close()
    ok('서버가 있으면 모두 같은 질문',qs[0]==qs[1] and qs[0][0]==qs[0][1],qs)
    # 기록이 하나도 없는 사람(R-029): 찾기 칸·못 누르는 단추가 없고, 말하면 다시 생긴다
    g=page('?debug=1&lab=1&club=ABC234');g.evaluate(CL);g.locator('#clubRoom .cbx').first.click();g.wait_for_timeout(300)
    g.evaluate("location.hash='my'");g.wait_for_timeout(600);z0=g.locator('#secHist .hsearch').is_visible();g.evaluate("location.hash='words'");g.wait_for_timeout(600);ok('빈 화면에 필요 없는 칸 없음',not z0 and not g.locator('#secPlanted').is_visible() and g.locator('#gpSugs').is_visible());shot(g,'9-empty')
    g.evaluate("tgDebug.dbgQuickDone(false)");g.wait_for_timeout(1200);g.locator('#doneClose').click();g.wait_for_timeout(900);g.evaluate("location.hash='my'");g.wait_for_timeout(600);ok('기록이 생기면 찾기 칸도',g.locator('#secHist .hsearch').is_visible() and not g.err,g.err)
    # 난이도 묻기: 한 번만 묻고, 답한 뒤 다시 열면 없다
    TXT="I went to work and I had a long meeting with my team and after that I drank coffee and I think it was very good because I was tired today"
    for q,want in(('?debug=1&lab=1&club=ABC234',1),('?debug=1',2)):
        g=page(q);g.evaluate(CL);x=g.locator('#clubRoom .cbx').first;x.click() if want==1 else 0;g.evaluate("tgDebug.dbgQuickDone(false)");g.wait_for_timeout(1200)
        g.evaluate("t=>{const x=document.querySelector('#tx');x.value=t;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))}",TXT);g.wait_for_timeout(900)
        if g.locator('#doneAgainEdit').is_visible():g.locator('#doneAgainEdit').click();g.wait_for_timeout(500)
        n=g.locator('#lvAsk button').count();ok('난이도 묻기 '+q,n==3,n)
        if n:g.locator('#lvAsk button').last.click();g.wait_for_timeout(200);ok('답하면 한 줄만','쉬운' in g.inner_text('#lvAsk') and g.evaluate("JSON.parse(localStorage.getItem('tgdaily-debug')).ui.lvAsk")==1);shot(g,'9-level');g.locator('#doneClose').click();g.wait_for_timeout(500);g.locator('#tdFb,#todayDone button').first.click();g.wait_for_timeout(900);ok('다시 열면 안 물음',g.locator('#lvAsk').count()==0 and not g.err,(g.locator('#lvAsk').count(),g.err))
    # 하나씩 열리기 시험판(?lab=1): 말하기 → 당근밭 → 피드 → 시리얼로그 → 토끼굴. 빈 밭에서 바로 심기(R-020)
    g=page('?debug=1&lab=1&squad=5');g.evaluate(CL);lk=lambda:sorted(g.evaluate("[...document.body.classList].filter(c=>c.startsWith('lk-')).map(c=>c.slice(3))"));ok('처음에는 넷 다 잠김',lk()==['feed','guild','sr','words'],lk());g.evaluate("location.hash='words'");g.wait_for_timeout(700);ok('주소로 잠긴 탭에 와도 홈으로',g.locator('#vToday').is_visible() and not g.locator('#vWords').is_visible() and '1분 말하면 열려' in g.inner_text('body'));g.evaluate("location.hash='home'");g.wait_for_timeout(300);h0=g.evaluate("location.hash");g.locator('.tabbar a[data-go=words]').click();g.wait_for_timeout(300);ok('잠긴 탭은 여는 법만 알려 줌',g.evaluate("location.hash")==h0 and g.locator('#vToday').is_visible() and '1분 말하면 열려' in g.inner_text('body'));shot(g,'9-lab0')
    g.evaluate("tgDebug.dbgQuickDone(false)");g.wait_for_timeout(1200);g.locator('#doneClose').click();g.wait_for_timeout(1200);ok('말하면 당근밭',lk()==['feed','guild','sr'],lk());g.locator('.tabbar a[data-go=words]').click();g.wait_for_timeout(700);ok('빈 밭에 심을 표현 셋',g.locator('#gpSugs .gpsug').count()==3 and g.evaluate("document.querySelector('#gpSugs').getBoundingClientRect().bottom<document.querySelector('.tabbar').getBoundingClientRect().top"));shot(g,'9-lab1');lw=[x for x in g.evaluate(JS).split('\n') if x];ok('빈 밭 명암비',not lw,lw)
    g.locator('#gpSugs button').first.click();g.wait_for_timeout(1500);ok('심으면 피드',lk()==['guild','sr'] and g.locator('#gpSugs').count()==0 and '1개' in g.inner_text('#wCount'),(lk(),g.inner_text('#wCount')));g.locator('.tabbar a[data-go=feed]').click();g.wait_for_timeout(500);g.locator('#vFeed [data-fd=sr]').click();g.wait_for_timeout(200);ok('시리얼로그는 아직',g.locator('#feedList').is_visible());g.locator('#feedList .shlock .btn').click();g.wait_for_timeout(1300);ok('나누면 시리얼로그와 토끼굴',lk()==[] and '토끼굴이 열렸어' in g.inner_text('body'),lk());shot(g,'9-lab2');ok('열리기 오류 없음',not g.err,g.err)
    g=page('?debug=1&lab=1&club=ABC234');ok('초대 링크로 오면 다 열림',lk()==[],lk());g.locator('#clubRoom .cbx').first.click();g.wait_for_timeout(300);g.reload();g.wait_for_timeout(2500);ok('초대 장을 닫고 새로고침해도 다 열림',lk()==[] and not room(),lk());g=page('?debug=1');ok('체험·시험 주소는 안 잠금',lk()==[],lk());g=page('?lab=1#feed');ok('처음부터 잠긴 주소로 와도 홈',g.locator('#vToday').is_visible() and not g.locator('#vFeed').is_visible() and not g.err,g.err);g=page('?x=1');ok('실제 주소의 처음 온 사람은 하나씩 열림',lk()==['feed','guild','sr','words'],lk())
    # 3. 녹음
    g=page('?debug=1');g.evaluate(CL);acc=[]
    say=lambda x:(acc.append(x),g.evaluate("x=>tgDebug.v246Feed(x)",' '.join(acc)))
    ck=lambda:g.evaluate("document.querySelector('#tClock').textContent");hold=lambda:g.evaluate("document.querySelector('#tPill').classList.contains('hold')")
    g.evaluate("document.querySelector('#start').click()");g.wait_for_timeout(1800);shot(g,'3-warm');g.evaluate("document.querySelector('#sBtn').click()");g.wait_for_timeout(1000);g.evaluate("window.__tgMute=true");say('hello there')
    g.wait_for_timeout(5600);t1=ck();shot(g,'3-hold');ok('5초 침묵이면 멈춤',hold(),t1);g.wait_for_timeout(1300);ok('멈춘 동안 시간 그대로',ck()==t1,ck())
    say('I like it');g.wait_for_timeout(2200);ok('말하면 다시 감',ck()!=t1 and not hold(),ck())
    g.evaluate("document.querySelector('#cancel').click()");g.wait_for_timeout(400);ok('X는 한 번 묻는다',g.evaluate("document.querySelector('#cfmDlg').open"));shot(g,'3-x');g.locator('#cfmNo').click()
    # 1분 넘게·5분까지·끝난 뒤 흐름은 talk.py
    ok('녹음 오류 없음',not g.err,g.err)
    # 준비 화면 한 줄: 써 볼 표현·힌트가 키워드 칸 안에, 당근 단추 가운데는 늘 당근 단추 (R-057·R-058)
    g=page('?debug=1&squad=3');g.evaluate(CL);g.evaluate("tgDebug.streak(8,true);location.hash='my/shop'");g.wait_for_timeout(900);g.evaluate(CL);g.locator('#vShop button:visible',has_text='학습').first.click();g.wait_for_timeout(300);lr=g.locator('#vShop .lrow');ok('모자란 당근은 한 번만 말함','더 모으면' not in g.inner_text('#vShop') and '부족' in g.inner_text('#vShop'));lr.filter(has_text='힌트').first.locator('button').click();g.wait_for_timeout(300)
    g.evaluate("location.hash='home';document.querySelector('#start').click()");g.wait_for_timeout(1000);R=lambda q:g.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}",q);k,t,h,pl=R('#kwBox'),R('#sTarget'),R('#hintBtn'),R('#tPill')
    ok('표현과 힌트가 키워드 칸 안에',g.locator('#sTarget').is_visible() and all(k[0]<=x[0] and k[1]<=x[1] and x[2]<=k[2] and x[3]<=k[3] for x in(t,h)) and t[2]<=R('#kwIn')[0] and pl[3]<=k[1],(k,t,h));shot(g,'2-prep')
    ok('당근 단추 가운데는 당근 단추',g.evaluate("(r=>document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('button').id)(document.querySelector('#sBtn').getBoundingClientRect())")=='sBtn');g.locator('#hintBtn').click();g.wait_for_timeout(300);ok('힌트 셋이 보이고 칸이 안 커짐',g.locator('#kwChips button').count()==3 and not g.locator('#hintBtn').is_visible() and abs((R('#kwBox')[3]-R('#kwBox')[1])-(k[3]-k[1]))<1);shot(g,'2-hint')
    g.locator('#kwChips button').first.click();g.wait_for_timeout(200);ok('하나 빼면 적는 칸이 돌아옴',g.locator('#kwIn').is_visible());g.locator('#sBtn').click();g.wait_for_timeout(900);ok('녹음할 때 힌트가 남아 있음',g.locator('#kwStrip .k').count()==2 and not g.err,g.err)
    # 지난 기록은 질문을 펼쳐 둔다 (R-059). 고친 곳이 없는 시리얼로그는 단추 하나 (R-064)
    g=page('?debug=1&squad=3');g.evaluate("tgDebug.streak(8,true)");g.wait_for_timeout(700);g.evaluate(CL);g.evaluate("location.hash='my'");g.wait_for_timeout(600);g.evaluate("[...document.querySelectorAll('#hist .hmain')].at(-1).click()");g.wait_for_timeout(800);ok('지난 기록은 질문이 보임',g.locator('#dq').is_visible() and len(g.inner_text('#dq'))>10,g.inner_text('#done .fq'))
    g=page('?debug=1#feed');g.evaluate(CL);g.evaluate("(async()=>{const c=document.createElement('canvas');c.width=600;c.height=800;const b=await new Promise(r=>c.toBlob(r)),d=new DataTransfer();d.items.add(new File([b],'a.png',{type:'image/png'}));const i=document.querySelector('#srFileGal');i.files=d.files;i.dispatchEvent(new Event('change'))})()");g.wait_for_timeout(1300);g.locator('.srhow [data-how=text]').click();g.fill('#srTxt','I am drinking hot coffee with my friend at a small cafe near my office today');g.locator('#srBegin').click();g.wait_for_timeout(1200);v=g.locator('#srFb .srfb-acts button').all_inner_texts();ok('고친 곳이 없으면 올리기 하나',[x.strip() for x in v]==['이대로 올리기'],v);g.locator('#srFbOk').click();g.wait_for_timeout(1300);ok('시리얼로그가 올라감','시리얼로그 보기' in g.inner_text('#saved') and not g.err,g.err)
    b.close()
print('\n실패',len(bad),bad);sys.exit(1 if bad else 0)
