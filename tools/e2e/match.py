# 다음 주 같이하기(R-168), 첫 화면 0.5초(R-160), 아이패드 폭(R-165): python3 tools/e2e/match.py   가짜 서버와 가짜 시계로
import sys,os,threading,http.server,functools
ROOTD=os.path.dirname(os.path.abspath(__file__))
src=open(ROOTD+'/walk.py').read().split('with sync_playwright() as p:')[0].replace('os.path.dirname(__file__)','ROOTD')
sys.argv=['x','390','844'];exec(src)
import time
at=lambda d:"(()=>{const D=Date,o=D.parse('"+d+"+09:00')-D.now();window.Date=class extends D{constructor(...a){super(...(a.length?a:[D.now()+o]))}static now(){return D.now()+o}}})()"
MK="""()=>{const ok=x=>Promise.resolve(JSON.parse(JSON.stringify(x))),C=window.C={calls:[],err:null,res:false,group:null,cur:null,done:{},pokes:[]};
 const c=(n,f)=>(...a)=>{C.calls.push([n,...a]);return C.err?Promise.reject(Object.assign(new Error(C.err),{reason:C.err})):ok(f(...a))};
 const k=n=>{const d=new Date(Date.now()+324e5);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7+n);return d.toISOString().slice(0,10)},day=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);
 TGLIVE._.api({session:()=>ok({userId:'u1'}),profile:{save:c('name',()=>true)},talks:{save:c('save',()=>({id:'t'})),share:c('share',()=>true),remove:c('del',()=>true),feed:c('feed',()=>[])},social:{reactions:c('r',()=>({}))},safety:{block:c('block',()=>true)},
 seereal:{feed:c('sr',()=>C.cur?[{id:'s1',userId:'ua',nickname:'Mina',mine:false,photoUrl:'assets/seereal/jun-cooking-apples.webp',transcript:'I am cooking.',corrected:"I'm cooking.",createdAt:Date.now()-6e5,phrases:null}]:[])},
 challenge:{status:c('status',()=>({nextWeek:k(7),reserved:C.res,nextGroup:C.group})),board:c('board',()=>({week:k(0),day:day(),mode:C.cur?'random':'none',members:[{userId:'u1',me:true,nickname:'Jamie',done:false,weekDone:1}].concat((C.cur||[]).map(x=>({userId:x[0],me:false,nickname:x[1],done:!!C.done[x[0]],weekDone:2})))})),
  reserve:c('reserve',v=>{C.res=v;return {}}),poke:c('poke',()=>true),pokes:c('pokes',()=>C.pokes),people:c('people',()=>[{userId:'ua',nickname:'Mina'},{userId:'ub',nickname:'Tori'}])}});return TGLIVE._.load()}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    def page(q,init):
        c=b.new_context(viewport={'width':390,'height':844},service_workers='block',permissions=['microphone'],device_scale_factor=1.5);g=c.new_page();g.err=[]
        g.on('pageerror',lambda e:g.err.append(str(e)[:200]));g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort());g.add_init_script(init);g.goto(U+q);g.wait_for_timeout(1300);g.evaluate(CL)
        g.evaluate("document.querySelectorAll('[class*=dbg]').forEach(e=>e.style.display='none')");g.evaluate(MK);g.wait_for_timeout(300)
        if g.locator('.sqbar').get_attribute('aria-expanded')=='false':g.locator('.sqbar').click()
        g.wait_for_timeout(200);return g
    def shot(g,n):g.screenshot(path=f'/tmp/e2e/ch-{n}.png')
    g=page('?debug=1',at('2027-01-03T18:00:00'));v=g.inner_text('#v2Sq');ok('예약 전: 혼자, 지어낸 친구 없음','혼자' in v and 'Jun' not in v and '다음 주 같이하기' in v,v)
    g.locator('.sqtk').click();g.locator('#v2Sheet button').first.click();g.wait_for_timeout(500);v=g.inner_text('#v2Sq');ok('예약이 서버로',g.evaluate("C.calls.filter(x=>x[0]==='reserve').map(x=>x[1])")==[True] and '예약했어' in v,v);shot(g,'res')
    g.evaluate("C.err='offline'");g.locator('.sqtk').click();g.locator('#v2Sheet button').nth(1).click();g.wait_for_timeout(400);ok('끊기면 예약 그대로','예약했어' in g.inner_text('#v2Sq') and '인터넷' in g.inner_text('#toast'),g.inner_text('#toast'));g.evaluate("C.err='closed'");g.locator('.sqtk').click();g.locator('#v2Sheet button').nth(1).click();g.wait_for_timeout(400);ok('마감','예약이 끝났어' in g.inner_text('#toast'))
    g.evaluate("C.err=null");g.evaluate("location.hash='feed'");g.wait_for_timeout(500);ok('피드 예약도 같음','예약 완료' in g.inner_text('#vFeed'));g.locator('.chresbtn').first.click();g.wait_for_timeout(300);ok('피드에서 누르면 같은 창','다음 주 예약 끝' in g.inner_text('#v2Sheet'));g.evaluate(CL);ok('오류 없음',not g.err,g.err)
    g=page('?debug=1',at('2027-01-03T22:05:00'));g.evaluate("C.res=true;C.group={size:3,solo:false};TGLIVE._.load()");g.wait_for_timeout(400);v=g.inner_text('#v2Sq');ok('친구 발표','친구가 정해졌어' in v,v);g.locator('.sqtk').click();ok('진짜 이름','Mina, Tori' in g.inner_text('#v2Sheet'),g.inner_text('#v2Sheet'));shot(g,'match');g.evaluate(CL);g.evaluate("C.group={size:1,solo:true};TGLIVE._.load()");g.wait_for_timeout(400);ok('혼자면 혼자','다음 주는 혼자 하기' in g.inner_text('#v2Sq'));shot(g,'solo');ok('오류 없음',not g.err,g.err)
    g=page('?debug=1',at('2027-01-04T10:00:00'));g.evaluate("C.cur=[['ua','Mina'],['ub','Tori']];C.done={ua:1};C.pokes=['ub'];TGLIVE._.load()");g.wait_for_timeout(900);v=g.inner_text('#v2Sq');ok('월요일: 진짜 친구 둘','Mina' in v and 'Tori' in v and 'Jun' not in v and '1/3' in v,v);ok('콕 받음','Tori가 나를 콕' in g.inner_text('body'));shot(g,'week')
    g.locator('.sqbd.kk').click();g.wait_for_timeout(300);ok('콕이 서버로',g.evaluate("C.calls.filter(x=>x[0]==='poke').map(x=>x[1])")==['ub']);g.locator('.sqnm2',has_text='Tori').click();g.wait_for_timeout(300);shot(g,'person');ok('친구 창','이번 주 2일' in g.inner_text('#v2Sheet') and g.locator('#memPage').is_hidden());g.evaluate(CL)
    ok('시리얼로그 딱지',g.locator('.sqsr').count()==1);g.locator('.sqpic').nth(1).click();g.wait_for_timeout(300);shot(g,'sr');g.evaluate(CL)
    g.evaluate("C.done={ua:1,ub:1};TGLIVE._.load()");g.wait_for_timeout(400);g.evaluate("tgDebug.dbgQuickDone()");g.wait_for_timeout(1500);ok('모두 말하면 전원 퀘스트','전원 퀘스트 달성' in g.inner_text('body') and not g.err,g.err);shot(g,'quest')
    # 첫 화면 0.5초: 온보딩을 끝낸 사람에게만. 저절로 사라지고 누르기를 막지 않는다
    def fresh(q,seed=None,w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',permissions=['microphone'],device_scale_factor=1.5);g=c.new_page();g.err=[];g.on('pageerror',lambda e:g.err.append(str(e)[:200]));g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort())
        if seed:g.add_init_script("if(!localStorage.getItem('tgdaily-v1'))localStorage.setItem('tgdaily-v1',JSON.stringify("+seed+"))")
        g.goto(U+q,wait_until='commit');return g
    SP="(e=>e?[getComputedStyle(e).display,getComputedStyle(e).visibility]:null)(document.querySelector('#v2Splash'))"
    g=fresh('');g.wait_for_timeout(1500);ok('처음 온 사람은 온보딩만',g.evaluate(SP)[0]=='none' and g.locator('#onboarding').is_visible() and g.locator('.obskip').count()==0)
    g=fresh('',"{onboardingSeen:true,profile:{name:'Jamie'}}");g.wait_for_selector('#v2Splash',state='visible');shot(g,'splash');g.wait_for_timeout(2500);ok('다시 온 사람은 첫 화면이 지나가고 바로 홈',g.evaluate(SP)[1]=='hidden' and g.locator('#onboarding').is_hidden() and g.locator('#start').is_visible() and not g.err,g.err)
    # 다른 폰에서 로그인: 서버에 영어 이름이 있으면 이름을 다시 안 묻는다
    for nick,home in(('Jamie',True),('나',False)):
        g=fresh('');g.wait_for_timeout(1500);g.evaluate("n=>{const o=window.TGAUTH;window.TGAUTH=Object.assign({},o,{ready:()=>true,user:()=>Promise.resolve({id:'u',guest:false}),terms:{accepted:()=>true,accept(){}},onChange(f){window.F=f}});window.TGAPI=Object.assign({},window.TGAPI,{ready:()=>true,profile:{get:()=>Promise.resolve({nickname:n}),save:()=>Promise.resolve(true)}});TGV2.signup()}",nick);g.wait_for_timeout(700);ok(nick+': '+('바로 홈' if home else '이름 짓기'),g.locator('#onboarding').is_hidden()==home and g.locator('#levelDlg').is_visible()!=home,g.err)
    for w,h in((820,1180),(1180,820),(1440,900)):
        g=fresh('?debug=1&squad=5',None,w,h);g.wait_for_timeout(1500);g.evaluate(CL);o=[]
        for t in('home','words','feed','my','my/shop'):g.evaluate(f"location.hash='{t}'");g.wait_for_timeout(300);o.append(g.evaluate(OV))
        g.evaluate("location.hash='home'");g.wait_for_timeout(300);g.evaluate("startFlow(false)") if False else g.locator('#start').click();g.wait_for_timeout(900)
        z=g.evaluate("(()=>{const r=document.querySelector('#session').getBoundingClientRect();return [Math.round(r.x+r.width/2-innerWidth/2),r.width<=520]})()");ok(f'{w}x{h} 넘침 없음, 가운데 한 줄',max(o)<=0 and abs(z[0])<=1 and z[1] and not g.err,(o,z,g.err))
    # 뜻 채우기(R-161): 표현은 앱 사전에서 저절로, 문장은 눌러서. 번역 서비스는 가짜로
    g=fresh('?debug=1&squad=5');g.unroute('**/*');HIT=[]
    def rt(r):
        u=r.request.url
        if 'mymemory' in u:HIT.append(u);r.fulfill(json={'responseStatus':200,'responseData':{'translatedText':'나는 &quot;모리&quot;를 매주 만났다.'},'matches':[]},headers={'access-control-allow-origin':'*'})
        elif '127.0.0.1' in u:r.continue_()
        else:r.abort()
    g.route('**/*',rt);g.wait_for_timeout(1500);g.evaluate(CL);g.evaluate("TGCLUB.open();TGCLUB._.at('2027-01-13')");g.wait_for_timeout(300);g.locator('#clubRoom .cbgo').click();g.wait_for_timeout(400)
    fld=lambda k:g.locator('#clubForm textarea').nth(g.evaluate("k=>[...document.querySelectorAll('#clubForm textarea')].findIndex(t=>t._k===k)",k))
    ok('빈 칸이면 단추 없음',g.locator('.cbfill:visible').count()==0);fld('en').fill('figure out');fld('ex').fill('I figured it out.');fld('en').focus();fld('ex').focus();g.wait_for_timeout(900);ok('표현 뜻은 사전에서 저절로',fld('ko').input_value().startswith('알아내다') and not HIT,(fld('ko').input_value(),HIT))
    fld('en').fill('run out of');fld('ex').focus();g.wait_for_timeout(400);ok('표현을 바꾸면 뜻도 바뀜','떨어지다' in fld('ko').input_value());fld('ko').fill('다 쓰다');fld('en').fill('put off');fld('ex').focus();g.wait_for_timeout(400);ok('직접 쓴 뜻은 그대로',fld('ko').input_value()=='다 쓰다')
    fld('ex').evaluate("()=>document.querySelectorAll('.cbjb')[1].click()");g.locator('#cbS2 .cbopt',has_text='+ 뜻').click();fld('sentence').fill('I met Morrie every week.');g.wait_for_timeout(200);g.locator('.cbfill:visible').last.scroll_into_view_if_needed();shot(g,'fill');g.locator('.cbfill:visible').last.click();g.wait_for_timeout(500);ok('문장 뜻은 눌러서',fld('sentence_ko').input_value()=='나는 "모리"를 매주 만났다.' and len(HIT)==1 and g.locator('.cbfill:visible').count()==0,(fld('sentence_ko').input_value(),HIT));shot(g,'filled')
    g.unroute('**/*');g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort());fld('sentence_ko').fill('');fld('sentence').fill('We laughed a lot that day.');g.locator('.cbfill:visible').first.click();g.wait_for_timeout(500);ok('못 가져오면 그렇게 말함','직접 적어도 돼' in g.inner_text('#toast') and not g.err,(g.inner_text('#toast'),g.err))
    b.close()
print('실패',bad)
