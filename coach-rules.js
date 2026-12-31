{
// 자주 틀리는 문법 (수정 요청 05 4.1). 코치 교정본과 "고쳐 볼 표현"에 쓴다
// {re: 찾을 패턴, fix: 고친 말(글자 또는 m=>글자), ko: 한국어 설명, skip: 바로 앞 단어가 이것이면 건너뜀}
// 미국 영어 기준. 새 규칙은 아래에 더하고, 운영자가 설명 문구를 검수한다
// 과거형 → 원형 (did 뒤), 앞에 an이 오는 단어
const CR_BASE={went:'go',saw:'see',ate:'eat',came:'come',made:'make',took:'take',got:'get',bought:'buy',had:'have',met:'meet',left:'leave',felt:'feel',told:'tell',said:'say',found:'find',was:'be',gave:'give',thought:'think'};
const CR_AN='apple|hour|honest|idea|interesting|important|old|amazing|easy|english|example|office|interview|exam|event|umbrella|uncle|art|answer|email|ice|island|issue|opportunity|online|actor|artist|engineer|accident|experience|eight|eleven|awesome|excellent|expensive|apartment|airport|app|album';
const CR_NUM='one|two|three|four|five|six|seven|eight|nine|ten|\\d+',CR_NUM2='two|three|four|five|six|seven|eight|nine|ten|many|several';
const CR_END="\\s*(?:$|[.,!?])|\\s+(?:and|but|so|because|with|at|in|on|to|today|yesterday|tomorrow|every|per|for|from|about|ago|i|we|he|she|they|then|when|this|last|of|right now)\\b";
const CR_PL=(w,n)=>/^(?:one|1)$/i.test(n||'')?w:({child:'children',person:'people',glass:'glasses'}[w.toLowerCase()]||w+'s');
window.COACH_RULES = [
 {re:/\b(?:i'm|i am|i was)(?: very| so| really| kind of)? (boring|exciting|interesting|tiring|confusing|annoying)\b/gi,fix:m=>m[0].replace(/ing$/i,'ed'),ko:'내 기분은 -ed(bored), 무언가의 성질은 -ing(boring)'},
 {re:/\b(?:i'm|i am) agree\b/gi,fix:'I agree',ko:'agree는 동사라 am 없이 써'},
 {re:/\bi very (like|love|enjoy|want|hate)\b/gi,fix:m=>'I really '+m[1],ko:'very는 동사를 꾸미지 못해. really나 a lot을 써'},
 {re:/\bdiscuss about\b/gi,fix:'discuss',ko:'discuss 뒤에는 about을 쓰지 않아'},
 {re:/\bmention about\b/gi,fix:'mention',ko:'mention 뒤에는 about이 필요 없어'},
 {re:/\bexplain me\b/gi,fix:'explain to me',ko:'explain은 to와 함께 써요: explain it to me'},
 {re:/\bmarry with\b/gi,fix:'marry',ko:'marry는 with 없이: marry someone'},
 {re:/\breturn back\b/gi,fix:'return',ko:'return에 이미 back 뜻이 있어'},
 {re:/\b(contact|visit|attend|approach) to\b/gi,fix:m=>m[1],ko:'이 동사는 바로 목적어가 와요 (to 없이)',skip:['a','my','the','his','her','our','their','first','last','this','that']},
 {re:/\bmore (better|worse|easier|harder|bigger|smaller|cheaper|faster|happier|busier)\b/gi,fix:m=>m[1],ko:'비교급 앞에 more를 또 붙이지 않아'},
 {re:/\bpeople is\b/gi,fix:'people are',ko:'people은 복수라 are'},
 {re:/\b(he|she|it) don't\b/gi,fix:m=>m[1]+" doesn't",ko:"3인칭 단수(he, she, it)는 doesn't"},
 {re:/\b(he|she|it) have\b/gi,fix:m=>m[1]+' has',ko:'3인칭 단수(he, she, it)는 has',skip:['does','did','doesn\'t','didn\'t','can','will','would','should','could','to','may','might','must','let','make','made']},
 {re:/\b(he|she|it) (help|like|want|go|make|work|live|need|say|think|know|love|watch|study|play|try|do)\b/gi,fix:m=>m[1]+' '+({go:'goes',do:'does',watch:'watches',study:'studies',try:'tries',say:'says'}[m[2].toLowerCase()]||m[2]+'s'),ko:'3인칭 단수(he, she, it) 현재형은 동사에 -s',skip:['does','did','doesn\'t','didn\'t','can','will','would','should','could','to','may','might','must','is','was','isn\'t','wasn\'t','let','make','made','makes','have','has','had','help','helped','see','saw','watch','watched','hear','heard','feel','felt','get','got','seeing','watching']},
 {re:/\b(i|you|we|they) has\b/gi,fix:m=>m[1]+' have',ko:'I, you, we, they 뒤에는 have'},
 {re:/\b(we|they|you) was\b/gi,fix:m=>m[1]+' were',ko:'we, they, you 뒤에는 were'},
 {re:/\b(did|didn't|did not) (went|saw|ate|came|made|took|got|bought|had|met|left|felt|told|said|found|gave|thought)\b/gi,fix:m=>m[1]+' '+CR_BASE[m[2].toLowerCase()],ko:'did/didn\'t 뒤에는 동사원형'},
 {re:/\bin the weekend\b/gi,fix:'on the weekend',ko:'미국식으로는 on the weekend'},
 {re:/\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|several) years\b/gi,fix:m=>`for ${m[1]} years`,ko:'기간은 for, 시작 시점은 since'},
 {re:/\b(informations|advices|furnitures|homeworks|equipments|luggages|baggages)\b/gi,fix:m=>m[1].replace(/s$/i,''),ko:'셀 수 없는 명사라 s를 붙이지 않아'},
 {re:/\balmost (people|students|koreans|workers|my friends|everybody's)\b/gi,fix:m=>'most '+m[1],ko:'almost는 "거의"라 명사 앞에는 most(대부분)'},
 {re:/\balmost of\b/gi,fix:'most of',ko:'"대부분의"는 most of'},
 {re:new RegExp(`\\ba (${CR_AN})\\b`,'gi'),fix:m=>'an '+m[1],ko:'모음 소리 앞에서는 an'},
 {re:/\baccording to me\b/gi,fix:'in my opinion',ko:'내 생각을 말할 때는 in my opinion / I think'},
 {re:/\bhow to say\b/gi,fix:'how should I put it',ko:'말을 고를 때는 "how should I put it?"이 자연스러워'},
 {re:/\b(?:i'm|i am) (live|work|study|like|love|want|need|think|go|have|know)\b/gi,fix:m=>'I '+m[1],ko:'be동사(am)와 일반동사(live)를 같이 쓰지 않아'},
 {re:/\bcan able to\b/gi,fix:'can',ko:'can과 be able to 중 하나만 써'},
 {re:/\b(go|goes|went|come|comes|came|get|got) to home\b/gi,fix:m=>m[1]+' home',ko:'home 앞에는 to를 쓰지 않아 (go home)'},
 {re:/\blose my weight\b/gi,fix:'lose weight',ko:'"살을 빼다"는 lose weight'},
 {re:/\b(look|looking|looked) forward to (meet|see|hear|work|talk|visit)\b/gi,fix:m=>m[1]+' forward to '+({meet:'meeting',see:'seeing',hear:'hearing',work:'working',talk:'talking',visit:'visiting'}[m[2].toLowerCase()]),ko:'look forward to 뒤에는 -ing'},
 {re:/\b(?:the )?most (best|worst)\b/gi,fix:m=>'the '+m[1],ko:'best, worst에는 이미 "가장" 뜻이 있어'},
 {re:/\b(listen|listens|listened|listening) (music|the radio|podcasts?|songs?)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'listen 뒤에는 to가 와'},
 {re:/\b(enter|entered) into (the|a|my) (room|building|office|house|company|school|university)\b/gi,fix:m=>m[1]+' '+m[2]+' '+m[3],ko:'장소에 들어갈 때 enter는 into 없이'},
 // v81 (은진님 피드백): 시제 어긋남, 소리로 보는 a/an, so fun
 {re:/\b(yesterday|last night|last week|last weekend|last month|last year|this morning)\b([^.!?]{0,40}?)\b(i|we|they|he|she|you)\s+(go|goes|have|has|do|does|eat|eats|see|sees|make|makes|take|takes|get|gets|buy|buys|meet|meets|feel|feels|watch|watches|play|plays|study|studies|work|works|am|is|are)\b/gi,
  fix:m=>{const subj=m[3].toLowerCase(),v=m[4].toLowerCase();const P={go:'went',goes:'went',have:'had',has:'had',do:'did',does:'did',eat:'ate',eats:'ate',see:'saw',sees:'saw',make:'made',makes:'made',take:'took',takes:'took',get:'got',gets:'got',buy:'bought',buys:'bought',meet:'met',meets:'met',feel:'felt',feels:'felt',watch:'watched',watches:'watched',play:'played',plays:'played',study:'studied',studies:'studied',work:'worked',works:'worked'};let p=P[v];if(!p){if(v==='am'||v==='is')p='was';else if(v==='are')p=subj==='i'?'was':'were'}return m[1]+m[2]+m[3]+' '+p},
  ko:'yesterday, last week 같은 과거 시점 이야기라서 동사도 과거형으로 맞춰'},
 {re:/\ban (university|uniform|user|european|one|young|useful|usual|unique|unit)\b/gi,fix:m=>'a '+m[1],ko:'소리가 자음으로 시작하면 an 대신 a를 써요 (a university)'},
 {re:/\bso (fun)\b/gi,fix:'so much fun',ko:'"재미있다"는 so much fun (또는 so fun은 회화에서 가끔)'},
 // v282-r58 (R-026): AI를 연결하기 전에도 자주 나오는 실수. 뒤에 다른 명사가 붙는 말(three hour meeting)은 건드리지 않는다
 {re:new RegExp(`\\b(coffee|tea|water|beer|wine|milk|juice|soju) (${CR_NUM}) (cup|glass|bottle|can)(?:s|es)?\\b`,'gi'),fix:m=>m[2]+' '+CR_PL(m[3],m[2])+' of '+m[1],ko:'양을 먼저 말해: three cups of coffee'},
 {re:new RegExp(`\\b(${CR_NUM2}) (cup|glass|bottle|hour|minute|day|week|month|year|time|friend|kid|child|person|book|movie|song|meeting|dog|cat|coworker|colleague|thing)(?=${CR_END})`,'gi'),fix:m=>m[1]+' '+CR_PL(m[2]),ko:'둘 이상이면 뒤에 -s를 붙여'},
 {re:new RegExp(`\\b(have|has|had|having) (meeting|presentation|headache|cold|fever|question|problem|interview|appointment|day off)(?=${CR_END})`,'gi'),fix:m=>m[1]+(/^[iaeou]/i.test(m[2])?' an ':' a ')+m[2],ko:'하나를 셀 수 있는 말 앞에는 a나 an'},
 {re:/\b(i am|i was|he is|he's|he was|she is|she's|she was|we are|we're|we were|they are|they're|they were)( so| very| really| too)? stress\b(?![- ]free)/gi,fix:m=>m[1]+(m[2]||'')+' stressed',ko:'"스트레스 받은 상태"는 stressed'},
 {re:/\bmy hobby is (watch|read|play|listen|cook|run|travel|swim|take|draw|make|walk|sing|dance|bake)\b/gi,fix:m=>"I'm really into "+({run:'running',swim:'swimming',take:'taking',make:'making',dance:'dancing',bake:'baking'}[m[1].toLowerCase()]||m[1].toLowerCase()+'ing'),ko:'취미는 I\'m really into 뒤에 -ing'},
 {re:/\b(go|goes|went|going) to (shopping|hiking|camping|swimming|fishing|jogging|skiing)\b(?! (mall|malls|center|centre|street|site|pool|class|lesson|area|club))/gi,fix:m=>m[1]+' '+m[2],ko:'go 뒤에 -ing가 오면 to를 빼'},
 {re:/\bthere (is|was) (many|several|two|three|four|five|six|a lot of people)\b/gi,fix:m=>'there '+(m[1].toLowerCase()==='is'?'are':'were')+' '+m[2],ko:'여럿이면 there are'},
];
}
/* v282-r59 (R-027): 말하다 막혔을 때 가장 자주 나오는 한국어 마디(~해서, ~하고, ~에). 낱말만 겹쳐 뜻이 다른 영어(회의가 길어져서 → A meeting)로 바뀌던 것을 막는다.
   [띄어쓰기 없는 한국어, 지난 일, 늘 하는 일, 종류]. {so}는 '너무'가 있을 때만 so. 종류 b = because를 붙인다. 새 줄은 어디에 더해도 된다 */
window.KO_CLAUSES=[
 ['회의가?(?:길어져|길어)서','the meeting ran long','meetings run long','b'],
 ['회의가?많아서','I had a lot of meetings','I have a lot of meetings','b'],
 ['회의가?있어서','I had a meeting','I have a meeting','b'],
 ['(?:일이?|할일이?)많아서','I had a lot of work','I have a lot of work','b'],
 ['일이?안끝나서|일을?못끝내서',"I couldn't finish my work","I can't finish my work",'b'],
 ['바빠서',"I was {so}busy","I'm {so}busy",'b'],
 ['피곤해서',"I was {so}tired","I'm {so}tired",'b'],
 ['(?:배가)?고파서|배고파서',"I was {so}hungry","I'm {so}hungry",'b'],
 ['배(?:가)?불러서',"I was {so}full","I'm {so}full",'b'],
 ['졸려서',"I was {so}sleepy","I'm {so}sleepy",'b'],
 ['심심해서',"I was {so}bored","I'm {so}bored",'b'],
 ['긴장(?:해|돼|되어)서',"I was {so}nervous","I'm {so}nervous",'b'],
 ['화가?나서',"I was {so}angry","I'm {so}angry",'b'],
 ['스트레스를?(?:많이)?받아서',"I was {so}stressed","I'm {so}stressed",'b'],
 ['몸이(?:안좋아|아파)서|아파서',"I was {so}sick","I'm {so}sick",'b'],
 ['머리가?아파서','I had a headache','I have a headache','b'],
 ['배가?아파서','I had a stomachache','I have a stomachache','b'],
 ['감기에?걸려서','I had a cold','I have a cold','b'],
 ['힘들어서',"it was {so}hard","it's {so}hard",'b'],
 ['어려워서',"it was {so}difficult","it's {so}difficult",'b'],
 ['비싸서',"it was {so}expensive","it's {so}expensive",'b'],
 ['(?:날씨가?)?더워서',"it was {so}hot","it's {so}hot",'b'],
 ['(?:날씨가?)?추워서',"it was {so}cold","it's {so}cold",'b'],
 ['날씨가?좋아서',"the weather was {so}nice","the weather is {so}nice",'b'],
 ['날씨가?안좋아서',"the weather was {so}bad","the weather is {so}bad",'b'],
 ['재(?:미있|밌)어서',"it was {so}fun","it's {so}fun",'b'],
 ['맛있어서',"it was {so}delicious","it's {so}delicious",'b'],
 ['기분이?좋아서',"I was in {such }a good mood","I'm in {such }a good mood",'b'],
 ['기분이?안좋아서',"I was in {such }a bad mood","I'm in {such }a bad mood",'b'],
 ['늦어서',"I was {so}late","I'm {so}late",'b'],
 ['늦잠을?자서','I overslept','I oversleep','b'],
 ['늦게일어나서','I got up {so}late','I get up {so}late','b'],
 ['늦게자서','I went to bed {so}late','I go to bed {so}late','b'],
 ['잠을?(?:잘)?못자서|못자서',"I couldn't sleep well","I can't sleep well",'b'],
 ['알람을?못들어서',"I didn't hear my alarm","I don't hear my alarm",'b'],
 ['지하철을?놓쳐서','I missed the subway','I miss the subway','b'],
 ['버스를?놓쳐서','I missed the bus','I miss the bus','b'],
 ['(?:차가?|길이?)막혀서',"traffic was {so}bad","traffic is {so}bad",'b'],
 ['비가?(?:많이)?와서','it was raining','it rains','b'],
 ['눈이?(?:많이)?와서','it was snowing','it snows','b'],
 ['시간이?없어서',"I didn't have time","I don't have time",'b'],
 ['돈이?없어서',"I didn't have money","I don't have money",'b'],
 ['약속이?있어서','I had plans','I have plans','b'],
 ['야근(?:을)?해서','I worked late','I work late','b'],
 ['퇴근(?:하고|하고나서|후에)|(?:일이?|회사가?)끝나고(?:나서)?','after work','after work','a'],
 ['(?:점심을?|점심밥을?)먹고(?:나서)?','after lunch','after lunch','a'],
 ['저녁을?먹고(?:나서)?','after dinner','after dinner','a'],
 ['아침을?먹고(?:나서)?','after breakfast','after breakfast','a'],
 ['밥을?먹고(?:나서)?','after I ate','after I eat','a'],
 ['커피를?마시고(?:나서)?','after I had coffee','after I have coffee','a'],
 ['운동(?:을)?하고(?:나서)?','after I worked out','after I work out','a'],
 ['(?:샤워하|씻)고(?:나서)?','after I took a shower','after I take a shower','a'],
 ['집에(?:가|와)서|집에도착해서','after I got home','after I get home','a'],
 ['아침에일어나서|일어나서','after I got up','after I get up','a'],
 ['(?:아침에)?일어나자마자','as soon as I got up','as soon as I get up','a'],
 ['집에(?:오|가)자마자','as soon as I got home','as soon as I get home','a'],
 ['자기전에','before bed','before bed','a'],
 ['출근(?:하기)?전에','before work','before work','a'],
 ['출근길에|출근하면서','on my way to work','on my way to work','t'],
 ['퇴근길에|퇴근하면서','on my way home','on my way home','t'],
 ['지하철에서','on the subway','on the subway','t'],['버스에서','on the bus','on the bus','t'],['회사에서','at work','at work','t'],['집에서','at home','at home','t'],['카페에서','at a café','at a café','t'],['학교에서','at school','at school','t'],['식당에서','at a restaurant','at a restaurant','t'],['헬스장에서','at the gym','at the gym','t'],
 ['친구를?만나서','I met my friend and','I meet my friend and','t'],
 ['주말에','on the weekend','on weekends','t'],['평일에','on weekdays','on weekdays','t'],
 ['아침에','in the morning','in the morning','t'],['점심에','at lunch','at lunch','t'],['저녁에','in the evening','in the evening','t'],['밤에','at night','at night','t'],
 ['기분이?좋았어','I was in {such }a good mood','','t'],['기분이?안좋았어','I was in {such }a bad mood','','t'],
 ['(?:일이?|할일이?)많았어','I had a lot of work','','t'],['회의가?많았어','I had a lot of meetings','','t'],['회의가?길(?:었|어졌)어','the meeting ran long','','t']
];
/* 낱말 배열 w의 앞에서부터 가장 긴 마디를 찾아 영어로. 남은 말은 say(index.html koMixSay)로 다시 본다. pres = usually처럼 늘 하는 일 */
window.KO_PIECE=(function(){
 var CL=window.KO_CLAUSES.map(function(c){return {re:new RegExp('^(?:'+c[0]+')$'),p:c[1],n:c[2]||c[1],k:c[3]}});
 var SO=/^(?:너무|진짜|정말|엄청|되게|완전)$/,VERY=/^(?:너무|진짜|정말|엄청|되게|완전|아주|많이|좀|조금)$/,ME=/^(?:나|나는|난|내가|저|저는|제가)$/,DAY=/^(?:어제|오늘)$/;
 return function(w,pres,say){
  for(var n=w.length;n;n--){
   var part=w.slice(0,n),so=part.some(function(x){return SO.test(x)}),c0=part.filter(function(x){return !DAY.test(x)&&!ME.test(x)}),keep=c0.join(''),bare=c0.filter(function(x){return !VERY.test(x)}).join('');
   if(!bare)continue;
   var h=CL.find(function(c){return c.re.test(keep)})||CL.find(function(c){return c.re.test(bare)});if(!h)continue;
   var en=(pres?h.n:h.p).replace(/\{(\w+) ?\}/g,function(m,x){return so?x+' ':''});
   if(part.indexOf('어제')>=0&&h.k!=='a')en=/ and$/.test(en)?'yesterday '+en:en+' yesterday';
   if(h.k==='b')en='because '+en;
   var rest=w.slice(n).join(' '),why=h.k==='b'?'~해서 = because':/^after I/.test(en)?'~하고 나서 = after':'이럴 때 쓰는 말이야';
   if(rest){var r=say(rest,pres),e=r?(r.drop?'':r.en):rest;if(e)en+=(h.k==='t'?' ':', ')+(/^I\b/.test(e)?e:e[0].toLowerCase()+e.slice(1))}
   return {ko:w.join(' '),en:en,ex:'',why:why,src:'mix'}}
  return null}})();
