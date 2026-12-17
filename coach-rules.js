{
// 자주 틀리는 문법 (수정 요청 05 4.1). 코치 교정본과 "고쳐 볼 표현"에 쓴다
// {re: 찾을 패턴, fix: 고친 말(글자 또는 m=>글자), ko: 한국어 설명, skip: 바로 앞 단어가 이것이면 건너뜀}
// 미국 영어 기준. 새 규칙은 아래에 더하고, 운영자가 설명 문구를 검수한다
// 과거형 → 원형 (did 뒤), 앞에 an이 오는 단어
const CR_BASE={went:'go',saw:'see',ate:'eat',came:'come',made:'make',took:'take',got:'get',bought:'buy',had:'have',met:'meet',left:'leave',felt:'feel',told:'tell',said:'say',found:'find',was:'be',gave:'give',thought:'think'};
const CR_AN='apple|hour|honest|idea|interesting|important|old|amazing|easy|english|example|office|interview|exam|event|umbrella|uncle|art|answer|email|ice|island|issue|opportunity|online|actor|artist|engineer|accident|experience|eight|eleven|awesome|excellent|expensive|apartment|airport|app|album';
window.COACH_RULES = [
 {re:/\b(?:i'm|i am|i was)(?: very| so| really| kind of)? (boring|exciting|interesting|tiring|confusing|annoying)\b/gi,fix:m=>m[0].replace(/ing$/i,'ed'),ko:'내 기분은 -ed(bored), 무언가의 성질은 -ing(boring)'},
 {re:/\b(?:i'm|i am) agree\b/gi,fix:'I agree',ko:'agree는 동사라 am 없이 써요'},
 {re:/\bi very (like|love|enjoy|want|hate)\b/gi,fix:m=>'I really '+m[1],ko:'very는 동사를 꾸미지 못해요. really나 a lot을 써요'},
 {re:/\bdiscuss about\b/gi,fix:'discuss',ko:'discuss 뒤에는 about을 쓰지 않아요'},
 {re:/\bmention about\b/gi,fix:'mention',ko:'mention 뒤에는 about이 필요 없어요'},
 {re:/\bexplain me\b/gi,fix:'explain to me',ko:'explain은 to와 함께 써요: explain it to me'},
 {re:/\bmarry with\b/gi,fix:'marry',ko:'marry는 with 없이: marry someone'},
 {re:/\breturn back\b/gi,fix:'return',ko:'return에 이미 back 뜻이 있어요'},
 {re:/\b(contact|visit|attend|approach) to\b/gi,fix:m=>m[1],ko:'이 동사는 바로 목적어가 와요 (to 없이)',skip:['a','my','the','his','her','our','their','first','last','this','that']},
 {re:/\bmore (better|worse|easier|harder|bigger|smaller|cheaper|faster|happier|busier)\b/gi,fix:m=>m[1],ko:'비교급 앞에 more를 또 붙이지 않아요'},
 {re:/\bpeople is\b/gi,fix:'people are',ko:'people은 복수라 are'},
 {re:/\b(he|she|it) don't\b/gi,fix:m=>m[1]+" doesn't",ko:"3인칭 단수(he, she, it)는 doesn't"},
 {re:/\b(he|she|it) have\b/gi,fix:m=>m[1]+' has',ko:'3인칭 단수(he, she, it)는 has',skip:['does','did','doesn\'t','didn\'t','can','will','would','should','could','to','may','might','must','let','make','made']},
 {re:/\b(he|she|it) (help|like|want|go|make|work|live|need|say|think|know|love|watch|study|play|try|do)\b/gi,fix:m=>m[1]+' '+({go:'goes',do:'does',watch:'watches',study:'studies',try:'tries',say:'says'}[m[2].toLowerCase()]||m[2]+'s'),ko:'3인칭 단수(he, she, it) 현재형은 동사에 -s',skip:['does','did','doesn\'t','didn\'t','can','will','would','should','could','to','may','might','must','is','was','isn\'t','wasn\'t','let','make','made','makes','have','has','had','help','helped','see','saw','watch','watched','hear','heard','feel','felt','get','got','seeing','watching']},
 {re:/\b(i|you|we|they) has\b/gi,fix:m=>m[1]+' have',ko:'I, you, we, they 뒤에는 have'},
 {re:/\b(we|they|you) was\b/gi,fix:m=>m[1]+' were',ko:'we, they, you 뒤에는 were'},
 {re:/\b(did|didn't|did not) (went|saw|ate|came|made|took|got|bought|had|met|left|felt|told|said|found|gave|thought)\b/gi,fix:m=>m[1]+' '+CR_BASE[m[2].toLowerCase()],ko:'did/didn\'t 뒤에는 동사원형'},
 {re:/\bin the weekend\b/gi,fix:'on the weekend',ko:'미국식으로는 on the weekend'},
 {re:/\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|several) years\b/gi,fix:m=>`for ${m[1]} years`,ko:'기간은 for, 시작 시점은 since'},
 {re:/\b(informations|advices|furnitures|homeworks|equipments|luggages|baggages)\b/gi,fix:m=>m[1].replace(/s$/i,''),ko:'셀 수 없는 명사라 s를 붙이지 않아요'},
 {re:/\balmost (people|students|koreans|workers|my friends|everybody's)\b/gi,fix:m=>'most '+m[1],ko:'almost는 "거의"라 명사 앞에는 most(대부분)'},
 {re:/\balmost of\b/gi,fix:'most of',ko:'"대부분의"는 most of'},
 {re:new RegExp(`\\ba (${CR_AN})\\b`,'gi'),fix:m=>'an '+m[1],ko:'모음 소리 앞에서는 an'},
 {re:/\baccording to me\b/gi,fix:'in my opinion',ko:'내 생각을 말할 때는 in my opinion / I think'},
 {re:/\bhow to say\b/gi,fix:'how should I put it',ko:'말을 고를 때는 "how should I put it?"이 자연스러워요'},
 {re:/\b(?:i'm|i am) (live|work|study|like|love|want|need|think|go|have|know)\b/gi,fix:m=>'I '+m[1],ko:'be동사(am)와 일반동사(live)를 같이 쓰지 않아요'},
 {re:/\bcan able to\b/gi,fix:'can',ko:'can과 be able to 중 하나만 써요'},
 {re:/\b(go|goes|went|come|comes|came|get|got) to home\b/gi,fix:m=>m[1]+' home',ko:'home 앞에는 to를 쓰지 않아요 (go home)'},
 {re:/\blose my weight\b/gi,fix:'lose weight',ko:'"살을 빼다"는 lose weight'},
 {re:/\b(look|looking|looked) forward to (meet|see|hear|work|talk|visit)\b/gi,fix:m=>m[1]+' forward to '+({meet:'meeting',see:'seeing',hear:'hearing',work:'working',talk:'talking',visit:'visiting'}[m[2].toLowerCase()]),ko:'look forward to 뒤에는 -ing'},
 {re:/\b(?:the )?most (best|worst)\b/gi,fix:m=>'the '+m[1],ko:'best, worst에는 이미 "가장" 뜻이 있어요'},
 {re:/\b(listen|listens|listened|listening) (music|the radio|podcasts?|songs?)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'listen 뒤에는 to가 와요'},
 {re:/\b(enter|entered) into (the|a|my) (room|building|office|house|company|school|university)\b/gi,fix:m=>m[1]+' '+m[2]+' '+m[3],ko:'장소에 들어갈 때 enter는 into 없이'},
 // v81 (은진님 피드백): 시제 어긋남, 소리로 보는 a/an, so fun
 {re:/\b(yesterday|last night|last week|last weekend|last month|last year|this morning)\b([^.!?]{0,40}?)\b(i|we|they|he|she|you)\s+(go|goes|have|has|do|does|eat|eats|see|sees|make|makes|take|takes|get|gets|buy|buys|meet|meets|feel|feels|watch|watches|play|plays|study|studies|work|works|am|is|are)\b/gi,
  fix:m=>{const subj=m[3].toLowerCase(),v=m[4].toLowerCase();const P={go:'went',goes:'went',have:'had',has:'had',do:'did',does:'did',eat:'ate',eats:'ate',see:'saw',sees:'saw',make:'made',makes:'made',take:'took',takes:'took',get:'got',gets:'got',buy:'bought',buys:'bought',meet:'met',meets:'met',feel:'felt',feels:'felt',watch:'watched',watches:'watched',play:'played',plays:'played',study:'studied',studies:'studied',work:'worked',works:'worked'};let p=P[v];if(!p){if(v==='am'||v==='is')p='was';else if(v==='are')p=subj==='i'?'was':'were'}return m[1]+m[2]+m[3]+' '+p},
  ko:'yesterday, last week 같은 과거 시점 이야기라서 동사도 과거형으로 맞춰요'},
 {re:/\ban (university|uniform|user|european|one|young|useful|usual|unique|unit)\b/gi,fix:m=>'a '+m[1],ko:'소리가 자음으로 시작하면 an 대신 a를 써요 (a university)'},
 {re:/\bso (fun)\b/gi,fix:'so much fun',ko:'"재미있다"는 so much fun (또는 so fun은 회화에서 가끔)'},
];
}
