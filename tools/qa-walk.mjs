// 학습자 흐름 QA 워크 (docs/qa-inbox.md 루프용)
// 사용: python3 -m http.server 8765 & → node tools/qa-walk.mjs 390 844 [baseUrl] [outDir]
// 결과: outDir/<폭>-<단계>.png 스크린샷 + 단계별 {overflow(가로 넘침 px), errs(콘솔 오류)} JSON 한 줄
// playwright: /opt/node-tools 에 있으면 그걸, 없으면 `npm i playwright && npx playwright install chromium`
let chromium;
try{({chromium}=await import('/opt/node-tools/node_modules/playwright/index.mjs'))}catch{({chromium}=await import('playwright'))}
const BASE=process.argv[4]||'http://localhost:8765/',OUT=process.argv[5]||'/tmp/qa';
import { mkdirSync } from 'node:fs';mkdirSync(OUT,{recursive:true});
const W=+process.argv[2]||390,H=+process.argv[3]||844;
const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,permissions:['microphone']});
let p=await ctx.newPage();const errs=[];
p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL|jsdelivr|Failed to load resource/.test(m.text()))errs.push(m.text().slice(0,200))});
p.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,200)));
const log=[];const sleep=ms=>p.waitForTimeout(ms);
async function shot(name,extra={}){
  const r=await p.evaluate(()=>{const nav=document.querySelector('.tabbar,nav.tabs,#tabbar,.bnav');const nb=nav&&nav.getBoundingClientRect();
    return {overflow:document.documentElement.scrollWidth-innerWidth,hash:location.hash,navTop:nb?Math.round(nb.top):null}});
  await p.screenshot({path:`${OUT}/${W}-${name}.png`,fullPage:false});
  log.push({name,...r,errs:errs.splice(0),...extra});
}
await p.goto(BASE+'?debug=1&onboarding=1#home');await sleep(2500);
await shot('01-onboarding');
await p.evaluate(()=>tgDebug.v203OnboardingClose&&tgDebug.v203OnboardingClose());await sleep(800);
await shot('02-home');
await p.evaluate(()=>scrollTo(0,500));await sleep(400);await shot('03-home-scroll');await p.evaluate(()=>scrollTo(0,0));
await p.click('#start');await sleep(2500);await shot('04-warmup');
await sleep(10500);await shot('05-onair');
const fin=['Last weekend I went hiking with my friends near the city and it was really fun because the weather was perfect and we ate kimbap on top of the mountain'];
const r1=await p.evaluate(f=>tgDebug.finishQa({fin:f,mode:60,sec:65}),fin).catch(e=>String(e));
await sleep(800);await shot('06-review',{finishQa:typeof r1==='object'?{reviewVisible:r1.reviewVisible,revWords:r1.revWords,doneToday:r1.doneToday}:r1});
const fb=p.getByRole('button',{name:/교정 받기|피드백 받기/}).first();
if(await fb.count()){await fb.click();await sleep(4500);}
await shot('07-saved-or-done');
await p.evaluate(()=>scrollTo(0,0));
const cf=p.getByRole('button',{name:/확정하고 저장|확정하기/}).first();
if(await cf.count()){await cf.click();await sleep(2500);await shot('08-after-confirm');}
const cheer=p.locator('#cheerPrimary:visible');if(await cheer.count()){await cheer.click();await sleep(1500);}
const go=p.locator('#savedGo:visible');if(await go.count()){await go.click();await sleep(1500);await shot('08b-done');}
await p.evaluate(()=>{const d=document.querySelector('#done');if(d)d.scrollTo?.(0,600)});await sleep(400);await shot('09-done-scroll');
// 원본 보기·한국어 해석
await p.evaluate(()=>{try{tgDebug.v203SetFv('orig')}catch(e){}});await sleep(1200);await shot('10-done-orig');
await p.evaluate(()=>{try{tgDebug.closeDone()}catch(e){}});await sleep(800);
await p.goto(BASE+'?debug=1#home');await sleep(2000);await shot('11-home-after');
await p.evaluate(()=>tgDebug.qaSeeReal&&tgDebug.qaSeeReal());await sleep(1200);await shot('12-home-seereal');
for(const [t,n] of [['#words','13-garden'],['#feed','14-feed'],['#my','15-my']]){await p.evaluate(h=>{location.hash=h},t);await sleep(1500);await shot(n);
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight*0.45));await sleep(500);await shot(n+'-mid');await p.evaluate(()=>scrollTo(0,0));}
await p.evaluate(()=>{location.hash='#my/shop'});await sleep(1500);await shot('16-shop');
// v238: 1분 AND 25단어 2조건 인증 모달 (30단어·20초 → 끝내기)
{const c2=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,permissions:['microphone']});const q=await c2.newPage();
q.on('pageerror',e=>errs.push('PAGEERR '+String(e).slice(0,200)));
await q.goto(BASE+'?debug=1#home');await sleep(2000);
await q.click('#start');await sleep(12500);
const cg=await q.evaluate(f=>tgDebug.testFinish(f,true,'qa-cert',20).then(r=>({wordCutOpen:r.wordCutOpen,wordCutText:r.wordCutText,certT:r.certT,certW:r.certW,btn:r.wordCutBtn})),fin).catch(e=>String(e));
await sleep(600);const pp=p;p=q;await shot('17-cert-gate',{certGate:cg});p=pp;await c2.close();}
console.log(JSON.stringify({W,log},null,0));
await b.close();
