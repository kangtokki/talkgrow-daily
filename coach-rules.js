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
/* r66: 지난 일 표시가 같은 문장 앞쪽에 있으면 과거형, 아니면 -s */
const CR_WHEN="(?:yesterday|last (?:night|week|weekend|month|year|summer|winter|spring|fall|(?:mon|tues|wednes|thurs|fri|satur|sun)day)|(?:a|two|three|four|five|few|\\d+) (?:days?|weeks?|months?|years?) ago)";
const CR_ED={go:'went',have:'had',do:'did',eat:'ate',see:'saw',make:'made',take:'took',get:'got',buy:'bought',meet:'met',feel:'felt',watch:'watched',play:'played',study:'studied',drink:'drank',come:'came',talk:'talked',walk:'walked',sleep:'slept',cook:'cooked',give:'gave',tell:'told',say:'said',think:'thought',know:'knew',call:'called',ask:'asked',start:'started',look:'looked',want:'wanted',like:'liked',live:'lived',work:'worked',speak:'spoke',cost:'cost',sound:'sounded',taste:'tasted',happen:'happened',seem:'seemed',listen:'listened',help:'helped',love:'loved',hate:'hated',visit:'visited',wake:'woke',drive:'drove',need:'needed',clean:'cleaned',leave:'left',finish:'finished',spend:'spent',stay:'stayed',find:'found',arrive:'arrived',bring:'brought',send:'sent',use:'used',pay:'paid',keep:'kept',learn:'learned',teach:'taught',write:'wrote',wait:'waited',understand:'understood',run:'ran',become:'became',miss:'missed',forget:'forgot',lose:'lost',break:'broke',oversleep:'overslept',laugh:'laughed',cry:'cried',travel:'traveled',move:'moved',order:'ordered',enjoy:'enjoyed',wear:'wore',dance:'danced',sing:'sang',fight:'fought',fall:'fell',"don't":"didn't"};
const CR_V='go|have|eat|see|make|take|get|buy|meet|feel|watch|play|study|drink|come|talk|walk|sleep|cook|finish|spend|stay',CR_VS=CR_V+'|goes|has|eats|sees|makes|takes|gets|buys|meets|feels|watches|plays|studies|drinks|comes|talks|walks|sleeps|cooks';
const CR_PAST=v=>{const k=v.toLowerCase(),b={goes:'go',has:'have',watches:'watch',studies:'study'}[k]||k;return CR_ED[b]||CR_ED[b.replace(/s$/,'')]||v};
const CR_3=(m,v)=>{const k=v.toLowerCase();if(new RegExp('\\b'+CR_WHEN+'\\b[^.!?]*$','i').test(m.input.slice(0,m.index)))return CR_PAST(k);return {go:'goes',have:'has',watch:'watches',study:'studies',finish:'finishes',teach:'teaches',"don't":"doesn't"}[k]||(/(?:s|sh|ch|x|z|o)$/.test(k)?k+'es':/[^aeiou]y$/.test(k)?k.slice(0,-1)+'ies':k+'s')};
/* 앞에 was·went처럼 지난 일이 있고 늘 하는 일이라는 말이 없으면 과거형 (R-110) */
const CR_3P=(m,v)=>{const b=m.input.slice(0,m.index).split(/[.!?\u2028]/).pop();if(/\b(?:when (?:i|we) (?:was|were)|used to)\b/i.test(b)){const p=CR_PAST(v);if(p!==v)return p}return CR_3(m,v)};
const CR_ONE='mother|father|mom|dad|husband|wife|boss|brother|sister|son|daughter|friend|boyfriend|girlfriend|teacher|coworker|colleague|manager|dog|cat|baby|grandmother|grandfather|grandma|grandpa|roommate';
const CR_SKIP=['does','did',"doesn't","didn't",'do',"don't",'can',"can't",'could','will',"won't",'would','should','might','may','must','to','let','lets','make','makes','made','making','help','helps','helped','see','saw','watch','watched','hear','heard','have','had','has','if','is','was'];
const CR_PL2=w=>({country:'countries',city:'cities',story:'stories',baby:'babies',family:'families',class:'classes',sandwich:'sandwiches'}[w.toLowerCase()]||w+'s');
const cr2=x=>{try{return new RegExp(x,'gi')}catch(e){return /(?!)/g}}; // 뒤돌아보기를 모르는 옛 아이폰에서는 이 규칙만 쉰다
window.CR_NAME=/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|september|october|november|december|korean?|japan|japanese|english|american?|americano|chinese|seoul|busan|jeju|tokyo|london|paris|europe|christmas)(?=s?\b)/g; // 늘 대문자로 쓰는 이름(may·march·china처럼 다른 뜻이 있으면 뺌)
/* v282-r84 (R-132): 첫날 자기소개와 하루 이야기에서 그대로 남던 실수. 다른 규칙보다 먼저 본다 */
const CR_ING=v=>{const k=v.toLowerCase();return ({run:'running',swim:'swimming',get:'getting',shop:'shopping',sit:'sitting',stop:'stopping',be:'being',lie:'lying',put:'putting',cut:'cutting',jog:'jogging',plan:'planning'})[k]||(/[^eo]e$/.test(k)?k.slice(0,-1):k)+'ing'};
const CR_BV='play|watch|cook|read|talk|speak|listen|study|learn|work|drink|eat|sleep|walk|drive|travel|swim|run|shop|sing|dance|draw|write|make|take|go|clean|exercise|meet|ski|bake|use|wash|spend|stay|help|do|buy|teach|think|change|ride',CR_UNING=Object.fromEntries(CR_BV.split('|').map(v=>[CR_ING(v),v])),CR_INGS=Object.keys(CR_UNING).join('|');
const CR_ADJ='angry|happy|hungry|tired|busy|sleepy|nervous|scared|sure|sad|sick|late|expensive|difficult|interested|surprised|worried|ready|afraid|comfortable|easy|important|lonely|bored|good|bad';
const CR_JOB='student|teacher|nurse|doctor|designer|engineer|developer|programmer|housewife|office worker|manager|freelancer|accountant|marketer|salesperson|pharmacist|lawyer|writer|chef|mother|father|worker|college student|university student|high school student|beginner|morning person|night owl|early bird|homebody';
const CR_A=w=>(/^(?:[aeio]|u(?!ni))/i.test(w)?'an ':'a ')+w;
const CR_BE=(s,past)=>{const k=s.toLowerCase();return k==='i'?(past?'was':'am'):/^(?:we|they|you|my (?:friends|parents|coworkers|kids))$/.test(k)?(past?'were':'are'):past?'was':'is'};
const CR_R84=[
 {re:cr2(`\\b(when (?:i|he|she) (?:was|were) )((?:(?:elementary|middle|high) school |college |university )?(?:child|kid|student|baby|teenager))( i don['’]t| i (?:${CR_V}))?\\b`),fix:m=>m[1]+CR_A(m[2])+(m[3]?m[3].replace(/\S+$/,v=>CR_PAST(v.replace('’',"'"))):''),ko:'"어릴 때"는 when I was a child'},
 {re:new RegExp(`\\b(i'm|i am|i was|he's|she's|he is|she is|he was|she was|(?:my|his|her) (?:${CR_ONE}) (?:is|was)|not) ((?:very |really |just )?)(${CR_JOB})(?=${CR_END}|\\s+(?:who|like|by|as)\\b)`,'gi'),fix:m=>m[1]+' '+(m[2]||'')+CR_A(m[3]),ko:'직업이나 어떤 사람인지 말할 때는 앞에 a나 an: I\'m an office worker',skip:['if','to']},
 {re:cr2(`\\b(when (?:i|we) (?:was|were) (?:young|little|small|a (?:kid|child|student|baby|teenager)),? (?:i|we)) don['’]t\\b`),fix:m=>m[1]+" didn't",ko:'어릴 때처럼 지난 일이면 didn\'t'},
 {re:cr2(`\\b(i|we|they|he|she) (go|goes|come|comes|drive|drives|walk|walks|travel|travels|move|moves) ((?:to (?!(?:go|see|meet|eat|buy|do|get|have|take|work|make|watch|play)\\b)(?:the |my |a |our )?[a-z']+(?: (?!(?:and|but|so|because|every|to|when|if|that|who|yesterday|last|a|two|three|four|five|with)\\b)[a-z']+){0,2}|there|home|out|shopping|hiking|camping|skiing|fishing|swimming)(?: (?:with|by) (?:my )?[a-z]+)?) (${CR_WHEN})(?!['’])`),fix:m=>m[1]+' '+CR_PAST(m[2])+' '+m[3].replace(/^to (?=(?:hospital|gym|park|beach|mall|library|office|bank|cafe|restaurant|market|movie theater|dentist)\b)/i,/^to (?:cafe|restaurant)/i.test(m[3])?'to a ':'to the ')+' '+m[4],ko:'지난 일은 과거형으로',skip:['did',"didn't",'do','does','to','let','can','could','will','would','should','if','when','after','before']},
 {re:cr2(`\\b((?:last (?:week|weekend|month|year|summer|winter|spring|fall)|yesterday|two days ago|a few days ago),? (?:i|we|they|he|she)) (travel|miss(?= (?:the|my) (?:bus|train|subway|stop|flight|alarm|class|meeting|call|lunch|deadline|chance)\\b)|forget|lose|order|enjoy|move|wear|oversleep)\\b`),fix:m=>m[1]+' '+CR_PAST(m[2]),ko:'지난 일은 과거형으로'},
 {re:cr2(`(?<=\\b${CR_WHEN}\\b(?:(?!\\b(?:can|could|would|should|will|every|usually|always|often|now|these days|today)\\b)[^.!?]){0,120}\\b(?:because|and|but|so|then) (?:i|we|they|he|she) )(miss(?= (?:the|my) (?:bus|train|subway|stop|flight|alarm|class|meeting|call|lunch|deadline|chance)\\b)|forget|lose|break|oversleep|laugh|cry|travel|move|order|wear|fall)\\b(?![^.!?]{0,40}\\b(?:every|usually|always|these days)\\b)`),fix:m=>CR_PAST(m[0]),ko:'앞이 지난 일이면 뒤에 이어지는 동사도 과거형'},
 {re:cr2("(?<=\\b(?:i|we|they) (?:talked|went|ate|drank|watched|walked|met|played|danced|sang|hung out)\\b(?:(?!\\b(?:to|can|could|would|should|will|did|didn't|people|them|him|her|who|that|when|if|i|we|they|he|she)\\b)[^.!?]){0,60} and )(laugh|cry|sing|dance|order|enjoy)\\b(?![^.!?]{0,40}\\b(?:every|usually|always)\\b)"),fix:m=>CR_PAST(m[0]),ko:'앞이 지난 일이면 뒤에 이어지는 동사도 과거형'},
 {re:new RegExp(`\\b(i|we|they|he|she|it|my (?:${CR_ONE})|the (?:movie|food|test|weather)) (didn['’]t|don['’]t|doesn['’]t) ((?:very |so |really |that )?)(${CR_ADJ})(?=${CR_END}|\\s+(?:when|about|with|enough)\\b)`,'gi'),fix:m=>{const p=/^did/i.test(m[2]),b=CR_BE(m[1],p);return b==='am'?"I'm not "+m[3]+m[4]:m[1]+' '+b+"n't "+m[3]+m[4]},ko:'angry, busy 같은 말은 do가 아니라 be로 아니라고 해: wasn\'t angry',skip:['if','that']},
 {re:new RegExp(`\\bmore (early|late|hard|fast|cheap|tall|strong|cold|hot|long|high|old|young)(?=${CR_END}|\\s+than\\b)`,'gi'),fix:m=>({early:'earlier',late:'later',hot:'hotter'})[m[1].toLowerCase()]||m[1]+'er',ko:'짧은 말은 more 대신 뒤에 -er: earlier, harder',skip:['no','any','two','three','one','some']},
 {re:/\b(in front of|next to|near|from|at) (station|subway station|bus stop)(?! to (?:station|stop))(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|to|i|we|every)\b)/gi,fix:m=>m[1]+' the '+m[2],ko:'서로 아는 그 역이면 the station'},
 {re:/\bin front of (house|school|office|company|building|hotel|bank)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|i|we)\b)/gi,fix:m=>'in front of '+(/^(?:house|school|office|company)$/i.test(m[1])?'my ':'the ')+m[1],ko:'장소 앞에는 my나 the를 붙여'},
 {re:/\bmany (homeworks|informations|advices|furnitures|luggages)\b/gi,fix:m=>'a lot of '+m[1].replace(/s$/i,''),ko:'셀 수 없는 말 앞에는 many 대신 a lot of',skip:['how','so','too','as']},
 {re:/\bmy weight (is|was) (increase|increasing|increased|decrease|decreasing|decreased)\b/gi,fix:m=>(/^was/i.test(m[1])?'I was ':"I'm ")+(/^inc/i.test(m[2])?'gaining':'losing')+' weight',ko:'살이 찌다는 gain weight, 빠지다는 lose weight'},
 {re:/\b(lost|lose|losing|gained|gain) (?:my )?weight (?:about )?(\w+) (?:kilograms?|kg|kilos?)\b/gi,fix:m=>m[1]+' '+m[2]+(/^(?:one|1)$/i.test(m[2])?' kilo':' kilos'),ko:'"5킬로 빠졌어"는 I lost five kilos'},
 {re:/\b(it|that|this) (was|is) (?:(very|really|so) )?(fun|good|great|nice|exciting|interesting|long|hard|special|amazing|beautiful|happy) and (fun|good|great|nice|exciting|interesting|long|hard|special|amazing|beautiful|happy|memorable|relaxing) (time|day|experience|trip|weekend|week|memory|movie|place)\b/gi,fix:m=>{const d=m[3]?(/very/i.test(m[3])&&/^fun/i.test(m[4])||/so/i.test(m[3])?'really':m[3])+' ':'';return m[1]+' '+m[2]+' '+CR_A(d+m[4])+' and '+m[5]+' '+m[6]},ko:'하나를 셀 수 있는 말 앞에는 a나 an: a fun and exciting trip'},
 {re:/\b(i|we) (live|work|study) ((?:(?!\b(?:and|but|so|because|when|if|that|every|i|we|to)\b)[^.!?,]){0,30}?)(?:since|for) ((?:about |over |almost )?(?:\d+|two|three|four|five|six|seven|eight|nine|ten|many|several) (?:years|months))\b(?! (?:old|ago|before|later|and then))/gi,fix:m=>m[1]+"'ve "+({live:'lived',work:'worked',study:'studied'})[m[2].toLowerCase()]+' '+m[3]+'for '+m[4],ko:'예전부터 지금까지면 have + 과거분사: I\'ve lived here for ten years',skip:['did','to','can','will','when','if','would','should','and']},
 {re:/\b(i|we) (learn|study|live|work) ((?:(?!\b(?:and|but|so|because|when|if|that|every|i|we|to)\b)[^.!?,]){0,30}?)since ((?:19|20)\d\d|last (?:year|month|week|summer|winter|spring|fall)|i was)\b/gi,fix:m=>m[1]+"'ve been "+CR_ING(m[2])+' '+m[3]+'since '+m[4],ko:'예전부터 지금까지 하고 있으면 have been -ing',skip:['did','to','can','will']},
 {re:cr2(`\\b(enjoy|enjoys|enjoyed|finish|finished|avoid) to (${CR_BV})\\b`),fix:m=>m[1]+' '+CR_ING(m[2]),ko:'enjoy, finish 뒤에는 -ing: enjoy playing'},
 {re:cr2(`\\b(like|likes|liked|love|loves|loved|hate|hates) to (${CR_INGS})( music)?\\b`),fix:m=>m[1]+' '+m[2]+(m[3]?(/^listening/i.test(m[2])?' to':'')+m[3]:''),ko:'like 뒤에는 listening이나 to listen 중 하나만'},
 {re:cr2(`\\b(want to|need to|have to|has to|had to|wanted to|can|can['’]t|cannot|could|couldn['’]t|will|won['’]t|should|must|didn['’]t|don['’]t) (${CR_INGS})(?! (?:is|was|and|class|trip|shoes|pool|team|program)\\b)\\b`),fix:m=>m[1]+' '+CR_UNING[m[2].toLowerCase()],ko:'can, to, didn\'t 뒤에는 -ing 없이 그대로: can speak',skip:['trash','tin','drink','like','love','enjoy']},
 {re:/\b(good|bad|interested|better|great) (at|in) (cook|swim|draw|sing|dance|drive|speak|write|read|study|play|run|teach|learn|listen|make|talk|ski)\b/gi,fix:m=>m[1]+' '+m[2]+' '+CR_ING(m[3]),ko:'at, in 뒤에 동사가 오면 -ing: good at cooking'},
 {re:/\b(think|thinking|thought|worry|worried|talk|talked|talking|dream|dreaming) about (buy|go|quit|learn|get|make|take|eat|become|meet|(?:change|move|travel|start|study|leave)(?= (?:my|to|the|a|jobs?|abroad|english)\b))\b(?! (?:is|was|in)\b)/gi,fix:m=>m[1]+' about '+(/^quit$/i.test(m[2])?'quitting':CR_ING(m[2])),ko:'about 뒤에 동사가 오면 -ing'},
 {re:/\b(thank you|thanks) for (listen|watch|read|help|come|invite|wait|teach|cook|make|give|tell|share)\b(?! me\b)/gi,fix:m=>m[1]+' for '+CR_ING(m[2]),ko:'for 뒤에 동사가 오면 -ing: thank you for listening'},
 {re:/\b(?:i'm|i am|i was) ((?:very |so |really |too )?)(difficult|hard|easy) to (speak|learn|study|say|explain|make|wake up|get up|find|memorize|use|do|focus|concentrate|sleep)\b/gi,fix:m=>(/was/i.test(m[0])?'it was ':"it's ")+m[1]+m[2]+' for me to '+m[3],ko:'내가 어려운 게 아니라 그 일이 어려운 거라서 it\'s difficult for me to'},
 {re:/\b(difficult|hard|easy) to me\b(?! to (?:me|you))/gi,fix:m=>m[1]+' for me',ko:'"나한테 어려워"는 difficult for me'},
 {re:/\bat (last (?:night|week|weekend|month|year)|next (?:week|weekend|month|year))\b(?!['’]s| (?:class|meeting|party|event))/gi,fix:m=>m[1],ko:'last, next 앞에는 at을 쓰지 않아',skip:['better','good','best','bad','great','look','looked','looking','back','was','were','is','are']},
 {re:/\bnear from\b/gi,fix:'near',ko:'near 뒤에는 from 없이'},
 {re:/\b(close|far) (from|to) (?=(?:my|the|our|here|home|work)\b)/gi,fix:m=>m[1]+(/^close/i.test(m[1])?' to ':' from '),ko:'가까우면 close to, 멀면 far from',skip:['so','as']},
 {re:/\b(go|goes|went|going|get|gets|got|come|commute) to (?:my )?company(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|by|at|in|on|every|early|late|with|i)\b)/gi,fix:m=>m[1]+' to work',ko:'"회사에 가다"는 go to work'},
 {re:/\bbecause of (i|we|he|she|they|it) (?=(?:was|were|am|is|are|had|have|has|didn|don|doesn|can|could)\b)/gi,fix:m=>'because '+(m[1].toLowerCase()==='i'?'I':m[1])+' ',ko:'뒤에 문장이 오면 of 없이 because'},
 {re:/\b(i|we|he|she|they)( still| also)? (very|so) (tired|happy|busy|hungry|sad|sleepy|angry|nervous|excited|bored|sick|lonely|proud|surprised|cold|full)\b/gi,fix:m=>{const b=m.input.slice(0,m.index),p=/\b(?:was|were|went|had|got|arrived|did|ate|came|yesterday|last|ago|finished|worked|walked|met)\b/i.test(b);return (m[1].toLowerCase()==='i'?'I':m[1])+' '+CR_BE(m[1],p)+(m[2]||'')+' '+m[3]+' '+m[4]},ko:'tired, happy 앞에는 be동사가 있어야 해: I was very tired',skip:['make','makes','made','are','am','were','was','is']},
 {re:/\bit['’]s (name|owner|color|nickname)(?= (?:is|was)\b)/gi,fix:m=>'its '+m[1],ko:'"그것의 이름"은 its name'},
 {re:/\b(travel|travels|traveled|traveling|study|studied|live|lived|living|move|moved|work|worked) (?:to|in|at) (abroad|overseas)\b/gi,fix:m=>m[1]+' '+m[2],ko:'abroad 앞에는 to나 in을 쓰지 않아'},
 {re:/\bmore well\b(?!-)/gi,fix:'better',ko:'well의 비교는 better: speak better'},
 {re:/\bhope (i|we) will can\b/gi,fix:m=>'hope '+(m[1].toLowerCase()==='i'?'I':m[1])+' can',ko:'will과 can은 같이 못 써'},
 {re:/\b(?:will can)\b/gi,fix:'will be able to',ko:'will과 can은 같이 못 써: will be able to'},
 {re:/\b(gave|give|gives|sent|told|showed) to (me|us|him|her|them) (a|an|the|some|my|many)\b/gi,fix:m=>m[1]+' '+m[2]+' '+m[3],ko:'"나한테 선물을 줬어"는 gave me a present'},
 {re:new RegExp(`\\b(feel|feels|felt|feeling)( so| very| really| more)? (relax|refresh|excite|bore|embarrass)(?=${CR_END})`,'gi'),fix:m=>m[1]+(m[2]||'')+' '+m[3].replace(/e$/,'')+'ed',ko:'내 기분은 -ed: feel relaxed'},
 {re:new RegExp(`\\b(he|she|(?:my|his|her) (?:${CR_ONE})) is (cook|sing|dance|speak|play|eat|drink|drive|run|swim)(?= (?:very|so|really|well|a|the|my|too|every|english|korean|piano|guitar|golf)\\b)`,'gi'),fix:m=>m[1]+' '+CR_3(m,m[2]),ko:'동사가 있으면 is는 빼고 동사에 -s'},
 {re:/\b(wake|wakes|woke|get|gets|got) up (?=(?:\d{1,2}|six|seven|eight|nine|ten|eleven|twelve|five)(?::\d\d)?(?: (?:o'clock|thirty|am|pm|a\.m|p\.m)\b|\s*(?:$|[.,!?])|\s+(?:and|but|so|every)\b))/gi,fix:m=>m[1]+' up at ',ko:'시각 앞에는 at: wake up at seven'},
 {re:/\blike (?!(?:more|better|less|nothing|rather|other)\b)(\w+) than (\w+)\b/gi,fix:m=>'like '+m[1]+' more than '+m[2],ko:'"~보다 더 좋아해"는 like A more than B',skip:['more','better','is','was','look','looks','feel','feels','something']},
 {re:/\bprefer (\w+) than (\w+)(?=\s*(?:$|[.,!?])|\s+(?:because|and|but|so)\b)/gi,fix:m=>'prefer '+m[1]+' to '+m[2],ko:'prefer는 than 대신 to: prefer coffee to tea'},
 {re:/\b(my english) skill\b(?!s)/gi,fix:m=>m[1]+' skills',ko:'실력은 skills'},
 {re:/\b(in the|in a|in) (marketing|sales|finance|design|hr|planning|accounting|development|it) team\b(?! (?:meeting|lunch|dinner))/gi,fix:m=>'on the '+(/^(?:hr|it)$/i.test(m[2])?m[2].toUpperCase():m[2])+' team',ko:'팀에서 일해는 on the marketing team'},
 {re:/\b(had|have) a lot of (meeting|plan|friend|problem|question|dream|hobby)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|today|yesterday|at|with|in|these)\b)/gi,fix:m=>m[1]+' a lot of '+(/^hobby$/i.test(m[2])?'hobbies':m[2]+'s'),ko:'a lot of 뒤에 셀 수 있는 말은 여러 개로'},
 {re:/\bmake (new )?friend(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|in|at|here|there)\b)/gi,fix:m=>'make '+(m[1]||'')+'friends',ko:'"친구를 사귀다"는 make friends'},
 {re:/\b(recently|lately),? (i|we) (start|begin|move|buy)\b/gi,fix:m=>m[0].slice(0,-m[3].length)+(({begin:'began',buy:'bought',start:'started',move:'moved'})[m[3].toLowerCase()]),ko:'"최근에 시작했어"처럼 이미 한 일은 과거형'},
 {re:/\b(have|eat|had|ate|skip|skipped) a (breakfast|lunch|dinner)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|at|with|in|every)\b)/gi,fix:m=>m[1]+' '+m[2],ko:'아침·점심·저녁 앞에는 a를 안 붙여'},
 {re:/\bmy first time to (go|visit|eat|see|try|meet|make|travel|watch)\b/gi,fix:m=>'my first time '+CR_ING(m[1]),ko:'"처음 가 봐"는 my first time going'},
 {re:/\b(my (?:friends?|coworkers?|boss|husband|wife|sister|brother|mom|dad)) recommend (this|that|the|it|a)\b/gi,fix:m=>m[1]+' recommended '+m[2],ko:'추천해 준 건 지난 일이라 recommended'},
 // 둘째 묶음: 가족·여행·회사 이야기
 {re:/\bmajored (?!in\b|at\b)(?=[a-z]+\b)/gi,fix:'majored in ',ko:'전공했다는 majored in'},
 {re:/\b(feel|feels|felt) (?:a )?headache\b/gi,fix:m=>(/^felt/i.test(m[1])?'had':'get')+' a headache',ko:'머리가 아프다는 have / get a headache'},
 {re:/\b(when|if) it(?: is|'s) (snow|rain)\b/gi,fix:m=>m[1]+' it '+m[2]+'s',ko:'눈이 오면은 when it snows'},
 {re:new RegExp(`\\bit(?: is|'s) (snow|rain)(?=${CR_END})`,'gi'),fix:m=>"it's "+m[1]+'ing',ko:'지금 오고 있으면 it\'s snowing'},
 {re:/\b(to|at|in) (new|small|big|famous|nice|good|cozy|fancy) (cafe|café|restaurant|shop|store|bakery|place|hotel|resort|gym|bar|company|hospital)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|in|near|with|on|for|yesterday|today|tomorrow|last|this)\b)/gi,fix:m=>m[1]+' a '+m[2]+' '+m[3],ko:'처음 말하는 한 곳은 앞에 a: a new cafe',skip:['according','similar']},
 {re:/\bto (ski resort|amusement park|water park|theme park|art museum|flower shop|hair salon)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|in|near|with|on|for|yesterday|today|last|this)\b)/gi,fix:m=>'to '+CR_A(m[1]),ko:'한 곳을 말할 때는 앞에 a나 an'},
 {re:/\b(go|goes|went|going|travel|traveled|traveling|move|moved) (jeju|busan|seoul|japan|europe|vietnam|thailand|tokyo|osaka|taiwan|china|america|canada|australia|london|paris|italy|spain|hawaii|guam|danang|bangkok|incheon|daegu|daejeon|gangneung)\b(?!-)/gi,fix:m=>m[1]+' to '+m[2][0].toUpperCase()+m[2].slice(1),ko:'어디로 가다는 go to'},
 {re:/\b(it (?:always |really )?makes me \w+ and) (give|help|make)\b/gi,fix:m=>m[1]+' '+m[2]+'s',ko:'it에 이어지는 동사에도 -s'},
 {re:/\bmy mood (is|was) (?:so |very |really )?(good|bad|not good)\b/gi,fix:m=>(/^was/i.test(m[1])?'I was':"I'm")+' in a '+(/^good/i.test(m[2])?'good':'bad')+' mood',ko:'기분이 좋다/나쁘다는 in a good/bad mood'},
 {re:/\b(is|are|was|isn['’]t|aren['’]t|is not) (increase|decrease|improve)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|a lot|these|every|day|now|little)\b)/gi,fix:m=>m[1]+' '+CR_ING(m[2]),ko:'늘고 있다는 be + -ing'},
 {re:/\b(it is|it's|it was|this is|this was|that was) best (?!known\b|friends?\b|when\b|if\b|to\b|for\b|not\b)(?=[a-z])/gi,fix:m=>m[1]+' the best ',ko:'"제일"은 the best'},
 {re:/\b(have|had) a plan with (?=(?:my|a|some|him|her|them)\b)/gi,fix:m=>m[1]+' plans with ',ko:'약속이 있다는 have plans'},
 {re:/\b(i|we) married (?=(?:\d+|two|three|four|five|six|seven|eight|nine|ten|a few|last|in)\b)/gi,fix:m=>m[1]+' got married ',ko:'결혼했다는 got married'},
 {re:/\b(he|she)(?: is|'s) ((?:very |really |so )?)(kind|nice|funny|smart|good|cute|quiet|warm|friendly|great|generous|strong|shy|lovely)( and \w+)? (person|guy|man|woman|friend|boy|girl|teacher|boss|cook|dad|mom|husband|wife)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|who|to|with|for)\b)/gi,fix:m=>m[1]+' is '+CR_A((/^so/i.test(m[2])?'really ':m[2])+m[3])+(m[4]||'')+' '+m[5],ko:'한 사람을 말할 때는 앞에 a: a kind person'},
 {re:/\brecommend you (this|that|the) (\w+)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because)\b)/gi,fix:m=>'recommend '+m[1]+' '+m[2]+' to you',ko:'추천하는 것을 먼저 말해: recommend this book to you'},
 {re:/\bfrom now(?=\s*(?:$|[.,!?]))/gi,fix:'from now on',ko:'"이제부터"는 from now on',skip:['year','years','week','weeks','month','months','day','days','minutes','hours','hour']},
 {re:/\b(don['’]t know|didn['’]t know|not sure|wasn['’]t sure|wonder|think about) (what|where|how|when) (should|can|could) (i|we|he|she|they)\b/gi,fix:m=>m[1]+' '+m[2]+' '+(m[4].toLowerCase()==='i'?'I':m[4])+' '+m[3],ko:'문장 안에서는 묻는 순서가 아니라 what I should do'},
 {re:new RegExp(`\\b((?:tell|ask|asked|told) (?:me|him|her|them|you)|don['’]t know|didn['’]t know) (what|where|who) (is|was) ((?:his|her|the|my|your|their|this|that) \\w+)(?=${CR_END})`,'gi'),fix:m=>m[1]+' '+m[2]+' '+m[4]+' '+m[3],ko:'문장 안에서는 묻는 순서가 아니라 where the station is'},
 {re:cr2(`\\b(i'm|i am|i'm not|we're|get|got|getting) used to (${CR_BV}|get up|wake up|live)\\b`),fix:m=>m[1]+' used to '+(/ up$/i.test(m[2])?(/^get/i.test(m[2])?'getting up':'waking up'):CR_ING(m[2])),ko:'"~에 익숙해"는 be used to + -ing'},
 {re:cr2(`\\b(i|we|he|she|they) used to (living|${CR_INGS})\\b`),fix:m=>m[1]+' used to '+(CR_UNING[m[2].toLowerCase()]||'live'),ko:'"예전에 ~했어"는 used to + 동사 그대로'},
 {re:/\b(get|got) a stress\b/gi,fix:m=>m[1]+' stressed',ko:'스트레스 받다는 get stressed'},
 {re:/\bplanning travel to\b/gi,fix:'planning a trip to',ko:'여행 계획은 plan a trip'},
 {re:/\b(is|was|are|were|have|had|has) no any\b/gi,fix:m=>m[1]+' no',ko:'no와 any는 같이 쓰지 않아'},
 {re:/\b(met|meet|worked|work) ((?:\w+ ){0,5}?)in company(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because)\b)/gi,fix:m=>m[1]+' '+m[2]+'at work',ko:'"회사에서"는 at work'},
];
/* v282-r85 (R-129, R-139): 출근·회의 이야기. until은 끝내는 일(make a presentation)에만 by로 바꾸고 work until 7, stay until Friday는 둔다 */
const CR_DUE='(?:this |next )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|tomorrow(?: (?:morning|afternoon|evening|night))?|tonight|noon|next (?:week|month)|the end of',CR_TEAM='team member|team leader|coworker|teammate|neighbor|nephew|niece|kid|child|cousin|uncle|aunt|wife\'s mother';
const CR_R85=[
 {re:cr2(`(?<!(?:n['’]t|\\bnot|\\bnever)\\b[^.!?]{0,15})\\b((?:have to|has to|had to|need to|needs to|must|should) (?:make|finish|complete|submit|send|write|prepare|fix|upload|pay|return) (?:(?:the|a|an|my|our|this|it|some) ?)(?:(?!(?:and|but|so|because|from|until)\\b)[a-z]+ ){0,3})until (?=(?:${CR_DUE})\\b)`),fix:m=>m[1]+'by ',ko:'"언제까지 끝내다"는 until이 아니라 by'},
 {re:/\b(?:one hour and (?:a )?half|an? hour and half)\b/gi,fix:'an hour and a half',ko:'한 시간 반은 an hour and a half'},
 {re:/\b(two|three|four|five) hours? and (?:a )?half\b/gi,fix:m=>m[1]+' and a half hours',ko:'두 시간 반은 two and a half hours'},
 {re:/\b((?:my|the) (?:commute|trip|drive|flight|meeting|project|bus|train|subway)) (take|last)(?= (?:me |about |around |almost |over |only |more than )*(?:an?|one|two|three|four|five|half|\d+|a lot of|a long|long|too long|forever)\b)/gi,fix:m=>m[1]+' '+m[2]+'s',ko:'하나를 말할 때는 동사에 -s: my commute takes',skip:['does','did','can','will','would','made','make','let']},
 {re:cr2(`\\b((?:my|our|his|her) (?:${CR_TEAM})) (help|like|want|go|have|work|live|need|say|know|love|talk|come|speak|look|ask|don['’]t)\\b(?= (?:me|to|a|an|the|my|in|at|from|with|very|too|really|us|him|her|so|that|about|know|like|want|have|work|for|every|always)\\b)`),fix:m=>m[1]+' '+CR_3(m,m[2]),ko:'한 사람을 말할 때는 동사에 -s: my team member helps',skip:['does','did','can','will','would','should','could','made','make','let','help','helped','see','saw','and','if']},
 {re:/\b(i'm|i am|i was|we were|we are|he was|she was)(?: (?:very|so|really|too))? hurry\b/gi,fix:m=>m[1]+' in a hurry',ko:'"급해"는 in a hurry'},
 {re:/\b(i|we|they|he|she) (hurry|hurried) up to (?=(?:go|get|catch|finish)\b)/gi,fix:m=>m[1]+' '+m[2].toLowerCase()+' to ',ko:'서둘러 ~하다는 hurry to'},
 {re:/\b(bus|train|subway|flight|taxi|elevator) was already (left|gone|arrived|came)\b/gi,fix:m=>m[1]+' had already '+(/^came$/i.test(m[2])?'come':m[2].toLowerCase()),ko:'내가 갔을 때 이미 떠난 것은 had already left'},
 {re:/\b(stay|stayed|stays|staying|work|worked|works|working|eat|ate|lunch|dinner|sleep|slept|alone|late|was|were|am|i'm|arrive|arrived) (at|in) office\b(?! (?:building|job|worker|hours|party|lunch))/gi,fix:m=>m[1]+' '+m[2]+' the office',ko:'내가 다니는 사무실은 the office'},
 {re:/\bmy (legs|arms|feet|eyes|shoulders|knees|hands) (?:was|were|is|are) (hurt|ached|ache)\b/gi,fix:m=>'my '+m[1].toLowerCase()+' hurt',ko:'"다리가 아팠어"는 be 없이 my legs hurt'},
 {re:/\bnext day(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|i|we|my|it|he|she|they|was|when)\b)/gi,fix:'the next day',ko:'"그다음 날"은 the next day',skip:['the','very','every','my','our']},
];
/* v282-r86 (R-150): 일주일 쓴 사람의 이야기(스트레스·돈·습관·날씨)에서 그대로 남던 실수와, 앱이 틀리게 바꾸던 것(have visited … last summer → had visited, since three years ago → for three years ago) */
const CR_ST="(^|[.!?,\\u2028]\\s*|\\b(?:and|but|so|because) )",CR_BE3='am|is|are|was|were|be|been|i\'m|he\'s|she\'s|we\'re|they\'re|it\'s',CR_WEAR='shoes|clothes|pants|jeans|sneakers|boots|gloves|socks|pajamas|headphones|sunglasses';
const CR_EDING={boring:'bored',exciting:'excited',confusing:'confused',annoying:'annoyed',tiring:'tired',interesting:'interested',surprising:'surprised',disappointing:'disappointed',shocking:'shocked'},CR_INGED=Object.fromEntries(Object.entries(CR_EDING).map(x=>[x[1],x[0]]));
const CR_ER={healthy:'healthi',happy:'happi',easy:'easi',busy:'busi',pretty:'pretti',funny:'funni',early:'earli',big:'bigg',hot:'hott'},CR_CMP=(w,e)=>(CR_ER[w.toLowerCase()]||w.toLowerCase())+e,CR_SHORT='healthy|happy|easy|busy|pretty|funny|big|hot|cheap|small|fast|strong|long|short|old|young|tall|cold|high|warm';
const CR_PL3=w=>({hobby:'hobbies',memory:'memories',dish:'dishes'})[w.toLowerCase()]||CR_PL2(w);
const CR_R86=[
 {re:/\b(i|we|they) will going to (?=[a-z])/gi,fix:m=>m[1]+(/^i$/i.test(m[1])?"'m":"'re")+' going to ',ko:'will과 be going to는 하나만'},
 {re:/\b(have|has|['’]ve) been (work|study|learn|live|wait|think|play|exercise|practice)(?=\s*(?:$|[.,!?\u2028])|\s+(?:here|there|at|in|on|for|with|about|english|since|as|hard|out|a|the|too)\b)/gi,fix:m=>m[1]+' been '+CR_ING(m[2]),ko:'have been 뒤에는 -ing'},
 {re:cr2(`\\b((?:started|began) (?:(?!\\b(?:and|but|so|because|since)\\b)[^.!?,\\u2028]){1,40}? )since (${CR_WHEN}|this (?:week|month|year))`),fix:m=>m[1]+m[2],ko:'시작한 때를 말할 때는 since 없이 started last month'},
 {re:new RegExp(`\\b(${CR_NUM2}|\\d+) time (?=(?:a|per|every|this|last) )`,'gi'),fix:m=>m[1]+' times ',ko:'둘 이상이면 times'},
 {re:/\btoo much (expensive|busy|tired|hot|cold|difficult|far|spicy|late|hard|big|small|long|heavy|loud|noisy|sweet|salty|crowded)\b/gi,fix:m=>'too '+m[1],ko:'형용사 앞에는 much 없이 too'},
 {re:new RegExp(`\\b(planning|plan|plans|decided|hope|want|wanted|need|try|tried|(?:goal|dream|job|plan|resolution) is) to (${CR_INGS}|waking|quitting|having|losing|saving|reading|becoming)\\b`,'gi'),fix:m=>m[1]+' to '+(CR_UNING[m[2].toLowerCase()]||{waking:'wake',quitting:'quit',having:'have',losing:'lose',saving:'save',reading:'read',becoming:'become'}[m[2].toLowerCase()]),ko:'여기서는 to 뒤에 동사원형'},
 {re:/\b(goal|dream|resolution|wish) (is|was) (read|learn|travel|go|make|speak|save|lose|get|become|exercise|study|write|buy|run|teach|help|visit|live|wake|quit|finish|be|work)\b(?! that\b)/gi,fix:m=>m[1]+' '+m[2]+' to '+m[3],ko:'"목표는 ~하는 거야"는 my goal is to'},
 {re:/\b(i|we|they|he|she) (always|usually|often|sometimes|still) (late|busy|tired|hungry|sleepy|nervous|happy|sick|lazy|shy)\b/gi,fix:m=>m[1]+' '+CR_BE(m[1])+' '+m[2]+' '+m[3],ko:'late, busy 같은 말 앞에는 be가 있어야 해'},
 {re:/\b(i|we|they) (never|already|just) been\b/gi,fix:m=>m[1]+"'ve "+m[2]+' been',ko:'가 본 적은 have been'},
 {re:/\b(have|has|haven['’]t|hasn['’]t|['’]ve)( never| already| just| not| ever)? (went|saw|ate|came|drank|wrote|spoke|drove|forgot|broke|began|rode)\b/gi,fix:m=>m[1]+(m[2]||'')+' '+({went:'gone',saw:'seen',ate:'eaten',took:'taken',came:'come',did:'done',drank:'drunk',wrote:'written',spoke:'spoken',drove:'driven',forgot:'forgotten',gave:'given',broke:'broken',began:'begun',rode:'ridden'})[m[3].toLowerCase()],ko:'have 뒤에는 gone, seen, eaten 꼴'},
 {re:new RegExp(CR_ST+"((?:what|where|when|why|how) )?did(n['’]t)? (you|he|she|they|we) ("+Object.keys(CR_BASE).join('|')+")\\b",'gi'),fix:m=>m[1]+(m[2]||'')+'did'+(m[3]||'')+' '+m[4]+' '+CR_BASE[m[5].toLowerCase()],ko:'did로 물으면 동사는 원형'},
 {re:new RegExp(CR_ST+`(my (?:best )?(?:${CR_ONE})) (?:he|she) (is|was|has|had|likes|loves|lives|works|always|really)\\b`,'gi'),fix:m=>m[1]+m[2]+' '+m[3],ko:'my friend 뒤에 she를 또 쓰지 않아'},
 {re:new RegExp(`\\b(${CR_BE3}) (much |even )?(delicious|expensive|difficult|beautiful|important|interesting|comfortable|crowded|popular|exciting|boring) than\\b`,'gi'),fix:m=>m[1]+' '+(m[2]||'')+'more '+m[3]+' than',ko:'긴 말은 앞에 more: more delicious than'},
 {re:/\b(i|we|they) have (a cold|a fever|a headache|a cough) since\b/gi,fix:m=>m[1]+"'ve had "+m[2]+' since',ko:'그때부터 지금까지면 have had'},
 {re:/\bmy (throat|head|back|stomach|leg|neck|shoulder|knee|tooth|arm|wrist|foot) (is|was) (?:very |so |really )?(?:pain|hurt|ache)\b/gi,fix:m=>'my '+m[1]+(/^is$/i.test(m[2])?' hurts':' hurt'),ko:'"머리가 아파"는 be 없이 my head hurts'},
 {re:/\bi(?:['’]m| am) (?:very|really|so) (like|love|want|enjoy|hate|miss)\b/gi,fix:m=>'I really '+m[1],ko:'동사 앞에는 am 없이 really'},
 {re:/\b(is|was) (help|make|give) (me|us)( to (?=[a-z]))?/gi,fix:m=>({is:{help:'helps',make:'makes',give:'gives'},was:{help:'helped',make:'made',give:'gave'}})[m[1].toLowerCase()][m[2].toLowerCase()]+' '+m[3]+(m[4]?' ':''),ko:'is와 help를 같이 쓰지 않아'},
 {re:/\b(am|is|was|i'm|he's|she's|it's) (very|really) ([a-z]+) (person|place|movie|book|city|company|teacher|boss|friend|cook|day|job|idea|experience|restaurant|town)\b/gi,fix:m=>m[1]+' a '+m[2]+' '+m[3]+' '+m[4],ko:'사람이나 물건 하나 앞에는 a'},
 {re:/\b(be|become|became|am|is|was|i'm|he's|she's) (good|better|great|fluent|nice|kind|shy|quiet|outgoing|lazy|positive|calm|healthy|strict|smart|friendly|honest|creative|famous) (person|speaker|cook|teacher|leader|driver|listener|mom|dad|mother|father|student|worker|singer|dancer|designer|writer|player)\b/gi,fix:m=>m[1]+' '+CR_A(m[2])+' '+m[3],ko:'사람 한 명 앞에는 a'},
 {re:/\b(talk|talking|talked|speak|speaking) (to|with) (stranger|foreigner)\b(?!['’])/gi,fix:m=>m[1]+' '+m[2]+' '+m[3]+'s',ko:'누구든 낯선 사람들은 strangers'},
 {re:/\b((?:want|wanted|need|hope) )?(speak|speaking|spoke|talk) ((?:english |korean |more |very |so )*)fluent(?! [a-z]*(?:english|korean))\b/gi,fix:m=>(m[1]?m[1]+'to ':'')+m[2]+' '+(m[3]||'')+'fluently',ko:'어떻게 말하는지는 -ly: fluently'},
 {re:/\b(speak|spoke|sing|cook|drive) ((?:english )?(?:very |so |really |too ))bad\b/gi,fix:m=>m[1]+' '+m[2]+'badly',ko:'어떻게 하는지는 badly'},
 {re:/\blittle bit\b/gi,fix:'a little bit',ko:'"조금"은 a little bit',skip:['a','the','this','that','every','any','my','one']},
 {re:new RegExp(`\\b((?:he|she|(?:my|his|her) (?:${CR_ONE})) )?(like|likes|love|loves) (dog|cat|dinosaur|flower|animal|movie|book|game|child|kid)(?=${CR_END})`,'gi'),fix:m=>(m[1]||'')+(m[1]&&/e$/i.test(m[2])&&!/\b(?:do|does|did|can|will|would|should|make|let)(?:n['’]t)? *$/i.test(m.input.slice(0,m.index))?m[2]+'s':m[2])+' '+CR_PL(m[3]),ko:'좋아하는 종류를 말할 때는 여럿으로: I like dogs',skip:['look','looks','looked','feel','feels']},
 {re:/\b(he|she|it) likes? (walk|play|eat|sleep|run|read|watch|go|cook|swim|sing|dance|travel|draw)\b/gi,fix:m=>m[1]+' likes to '+m[2],ko:'like 뒤에 동사가 오면 to',skip:CR_SKIP},
 {re:/\bmy (dog|cat|son|daughter|kid|baby|parents) (name|house|birthday|room|school)\b/gi,fix:m=>'my '+m[1]+(/^parents$/i.test(m[1])?"' ":"'s ")+m[2],ko:"누구의 것은 's: my dog's name"},
 {re:/\b(in|at|to) theater\b/gi,fix:m=>(/^to$/i.test(m[1])?'to':'at')+' the theater',ko:'극장은 the theater'},
 {re:new RegExp(`\\b(to|in|into|buy|bought|have|found|find|got|get|need|want|started|start|moved to) new (house|apartment|job|phone|car|company|office|computer|laptop|bag|hobby)(?=${CR_END})`,'gi'),fix:m=>m[1]+' a new '+m[2],ko:'하나를 셀 수 있는 말 앞에는 a'},
 {re:/\brecommend ((?:this|that|the|my) [a-z]+|it|them) for (you|everyone)\b/gi,fix:m=>'recommend '+m[1]+' to '+m[2],ko:'추천은 recommend … to'},
 {re:/\b(have|has|had|got) (hangover|cough|runny nose|sore throat|stomachache|toothache|stomach ache)\b/gi,fix:m=>m[1]+' a '+m[2],ko:'아픈 것도 앞에 a: a hangover'},
 {re:/\bbecause of (?=(?:the|my|our|his|her|this) [a-z]+ (?:is|was|are|were|didn['’]t|don['’]t|doesn['’]t|can['’]t|couldn['’]t)\b)/gi,fix:'because ',ko:'뒤에 문장이 오면 of 없이 because'},
 {re:new RegExp(`\\b(${CR_BE3}|so|very|too|really) crowd(?=${CR_END})`,'gi'),fix:m=>m[1]+' crowded',ko:'"붐비는"은 crowded'},
 {re:new RegExp(`\\b(?:in|on) (subway|bus)(?=${CR_END})`,'gi'),fix:m=>'on the '+m[1],ko:'지하철이나 버스 안은 on the subway'},
 {re:/\b(quit|quitting) my company\b/gi,fix:m=>m[1]+' my job',ko:'회사를 그만두는 것은 quit my job'},
 {re:/\b(transfer|change|changed|transferred) my company\b(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because|next|this|last|to|in|two|three)\b)/gi,fix:m=>(/ed$/i.test(m[1])?'changed':'change')+' jobs',ko:'"이직하다"는 change jobs'},
 {re:/\b(get|got) (?:a|my) salary\b(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|on|today|yesterday|last|this|every)\b)/gi,fix:m=>m[1]+' paid',ko:'"월급 받다"는 get paid'},
 {re:new RegExp(`\\b(${CR_BE3}) (?:very|really|too) (beautiful|delicious|cold|hot|crowded|noisy|expensive|spicy|far|difficult|heavy) that (?=(?:i|we|he|she|they) )`,'gi'),fix:m=>m[1]+' so '+m[2]+' that ',ko:'"너무 ~해서"는 so … that'},
 {re:/\b(look|looking|looked) forward (?=(?:next|my|our|the|this|seeing|meeting|going)\b)/gi,fix:m=>m[1]+' forward to ',ko:'look forward 뒤에는 to'},
 {re:/\b(gain|gained|lose|lost) weight a lot\b/gi,fix:m=>m[1]+' a lot of weight',ko:'"살이 많이"는 a lot of weight'},
 {re:cr2(`\\b(i|we|they|you|he|she)(?:['’]ve|['’]s| have| has) (been to|gone to|visited|seen|eaten|met|bought|watched|started|finished|moved) ((?:(?!\\b(?:since|until|from|than|and|but|so|because|when|before)\\b)[^.!?\\u2028]){0,30}?)(${CR_WHEN}|in (?:19|20)\\d\\d)(?!['’])`),fix:m=>m[1]+' '+({'been to':'went to','gone to':'went to',seen:'saw',eaten:'ate'}[m[2].toLowerCase()]||m[2].toLowerCase())+' '+m[3]+m[4],ko:'last year처럼 때를 말하면 have 없이 과거형'},
 {re:cr2(`\\b(i|we) (learn|study|live|work) ((?:(?!\\b(?:and|but|so|because|when|if|that|every|i|we|to)\\b)[^.!?,\\u2028]){0,30}?)since ((?:about )?(?:an?|a few|many|several|${CR_NUM}) (?:years?|months?|weeks?)) ago\\b`),fix:m=>m[1]+"'ve been "+CR_ING(m[2])+' '+m[3]+'for '+m[4],ko:'예전부터 지금까지 하고 있으면 have been -ing, 기간은 for'},
 {re:cr2(`\\bsince ((?:about )?(?:an?|a few|many|several|${CR_NUM}) (?:years?|months?|weeks?|days?|hours?)) ago\\b`),fix:m=>'for '+m[1],ko:'기간은 for: for three years'},
 {re:cr2(`\\b(i|we)(?:['’]m|['’]re| am| are) (living|working|studying|learning|dating) ((?:(?!\\b(?:and|but|so|because|when|if|that|to)\\b)[^.!?,\\u2028]){0,30}?)(since (?:(?:19|20)\\d\\d|last|i was)|for (?:about |almost |over )?(?:an?|a few|many|several|${CR_NUM}) (?:years?|months?))\\b`),fix:m=>m[1]+"'ve been "+m[2]+' '+m[3]+m[4],ko:'예전부터 지금까지 하고 있으면 have been -ing'},
 {re:new RegExp(`\\b(a lot of|lots of|so many|too many) (deadline|meeting|customer|client|email|report|task|project|call|document|friend|coworker|book|photo|problem|question|movie|place|tourist|student|mistake|idea|restaurant|cafe|song|dish|thing|plan|event|reason|memory)(?=${CR_END})`,'gi'),fix:m=>m[1]+' '+CR_PL3(m[2]),ko:'여럿이면 뒤에 -s'},
 {re:new RegExp(`\\b(${CR_NUM2}|\\d+) (kilometer|kilo|kilogram|meter|pound|dollar|step)(?=${CR_END})`,'gi'),fix:m=>m[1]+' '+CR_PL(m[2],m[1]),ko:'둘 이상이면 뒤에 -s를 붙여'},
 {re:new RegExp(`\\b(${CR_BE3}|feel|feels|felt|looks?|looked) little (boring|tired|sad|difficult|hard|nervous|busy|sleepy|cold|hot|expensive|far|late|early|different|scary|scared|worried|sick|angry|hungry|shy|strange|noisy|salty|spicy|sweet|disappointed|embarrassed|surprised|lonely|bored)\\b`,'gi'),fix:m=>m[1]+' a little '+m[2],ko:'"조금"은 a little. little만 쓰면 "거의 안"이 돼'},
 {re:new RegExp(`\\b(stop|stops|stopped) to (${CR_BV}|smoke)\\b(?=[^.!?\\u2028]{0,30}(?:\\bevery ?day|\\bany ?more|\\blast (?:year|month)|\\b(?:years?|months?) ago)\\b)`,'gi'),fix:m=>m[1]+' '+(m[2].toLowerCase()==='smoke'?'smoking':CR_ING(m[2])),ko:'하던 일을 그만두는 것은 stop -ing'},
 {re:new RegExp(`\\b((?:he|she|(?:my|our|his|her) (?:${CR_ONE}))(?: always| often| usually| sometimes| never)?) say (me|us|him|them)\\b(?! (?:too|neither|first)\\b)`,'gi'),fix:m=>m[1]+' tells '+m[2],ko:'say 뒤에는 사람이 바로 못 와. tell me',skip:CR_SKIP},
 {re:/\b(say|says|said) (me\b(?! (?:too|neither|first)\b)|us\b|(?:him|them)(?= (?:that|i|he|she|we|you|they|it|to|about)\b))/gi,fix:m=>({say:'tell',says:'tells',said:'told'})[m[1].toLowerCase()]+' '+m[2],ko:'say 뒤에는 사람이 바로 못 와. tell me'},
 {re:/\btold that(?= (?:i|we|he|she|they|it|you|my|the)\b)/gi,fix:'said that',ko:'듣는 사람이 없으면 told 대신 said',skip:['was','were','been','am','is','are','be','get','got',"i'm"]},
 {re:/\b(i|we|they|he|she) (have|has|had) (?:a|some) stress\b(?! (?:test|ball|fracture|level))/gi,fix:m=>m[1]+' '+CR_BE(m[1],/^had$/i.test(m[2]))+' stressed',ko:'"스트레스 받아"는 be stressed'},
 {re:/\b(recommend|suggest) you to (?!(?:my|your|the|a|an|him|her|them|our|his|me|everyone|people)\b)(?=[a-z])/gi,fix:m=>m[1]+' you ',ko:'recommend you 뒤에는 to 없이 동사'},
 {re:new RegExp(`\\b(good|bad|great|poor) at to (${CR_BV})\\b`,'gi'),fix:m=>m[1]+' at '+CR_ING(m[2]),ko:'at 뒤에는 -ing'},
 {re:new RegExp(`\\bafraid to (${CR_INGS})\\b`,'gi'),fix:m=>'afraid of '+m[1],ko:'afraid of -ing'},
 {re:new RegExp(`\\b(can['’]t wait|(?:no|have|had|enough|the) time|hope|hoped|decided|tried) to (${CR_INGS})\\b`,'gi'),fix:m=>m[1]+' to '+CR_UNING[m[2].toLowerCase()],ko:'여기서는 to 뒤에 동사원형'},
 {re:/\b(difficult|hard|easy) for (study|learn|speak|understand|remember|use|say|read|write|pronounce|explain)\b(?! (?:groups?|time|purposes))/gi,fix:m=>m[1]+' to '+m[2],ko:'"~하기 어렵다"는 difficult to'},
 {re:/\b(money|time|energy|chance) for (buy|cook|do|go|eat|meet|make|learn|see|read|take|watch|clean)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'"~할 시간"은 time to'},
 {re:/\b(spend|spends|spent|spending) ((?:[a-z]+ ){0,4}?money) for (?=(?:my |some |the |new )?(?:clothes|food|coffee|shopping|eating|travel|traveling|hobb|books?|games?|taxis?|delivery|drinks?|alcohol|cosmetics|shoes|gifts?|presents?)\b)/gi,fix:m=>m[1]+' '+m[2]+' on ',ko:'돈을 쓰는 곳은 spend money on'},
 {re:new RegExp(`\\b(spend|spends|spent|spending) ((?:(?:about|almost|around|over|the|my|a|whole|all|free) ){0,3}(?:(?:${CR_NUM}|an?|many|several|few|lot of|too much|so much|much|some|more) ){0,2}(?:hours?|minutes?|time|days?|weekend|evening)) to (${CR_BV})\\b`,'gi'),fix:m=>m[1]+' '+m[2]+' '+CR_ING(m[3]),ko:'spend 시간 -ing'},
 {re:new RegExp(`\\bmore (${CR_SHORT})(?=\\s*(?:$|[.,!?\\u2028])|\\s+(?:and|but|so|because|than|person|life|now|when|if|these)\\b)`,'gi'),fix:m=>CR_CMP(m[1],/e$/.test(m[1])?'r':'er'),ko:'짧은 말은 more 대신 -er: healthier'},
 {re:new RegExp(`\\b(the|my) most (${CR_SHORT})\\b(?! (?:people|families|couples|kids|companies|cities|places))`,'gi'),fix:m=>m[1]+' '+CR_CMP(m[2],'est'),ko:'짧은 말은 most 대신 -est: happiest'},
 {re:/\benough (tired|good|old|big|strong|fast|rich|brave|happy|warm|close|smart|young|healthy)\b(?=\s*(?:$|[.,!?\u2028])|\s+(?:to|for|and|but|so)\b)/gi,fix:m=>m[1]+' enough',ko:'enough는 뒤에: tired enough'},
 {re:new RegExp(`\\ban? ((?:(?:new|nice|thick|thin|warm|good|cute|pretty|comfortable|black|white|blue|expensive|cheap|long|short|running) ){0,2})(${CR_WEAR})(?=${CR_END}|\\s+(?:that|which|it|is|are|was|were|these|online)\\b)`,'gi'),fix:m=>m[1]+m[2],ko:'shoes, clothes는 늘 여럿이라 a를 쓰지 않아',skip:['such','half','quite']},
 {re:new RegExp(`\\b((?:my|these|those|his|her|the) (?:${CR_WEAR})) (is|was)\\b`,'gi'),fix:m=>m[1]+(/^is$/i.test(m[2])?' are':' were'),ko:'shoes, clothes는 늘 여럿이라 are/were'},
 {re:/\bprefer to ((?:(?!\b(?:rather|than|and|but|so)\b)[^.!?\u2028]){2,40}?) than (?:to )?(?=(?:go|stay|eat|work|study|cook|watch|play|read|drive|walk|take|meet|drink|buy|be|order|use|live|travel)\b)/gi,fix:m=>'prefer to '+m[1]+' rather than ',ko:'prefer to A rather than B'},
 {re:new RegExp(`\\b(${CR_BE3}) same (age|size|color|team|school|company) (?:with|to|as)\\b`,'gi'),fix:m=>m[1]+' the same '+m[2]+' as',ko:'same 앞에는 the, 뒤에는 as'},
 {re:new RegExp(`\\b(${CR_BE3}) (?:the )?same (?:with|to) (?=(?:me|you|him|her|them|us|my|mine|yours?|his|hers)\\b)`,'gi'),fix:m=>m[1]+' the same as ',ko:'same 앞에는 the, 뒤에는 as'},
 {re:/\b(know|wonder|remember|understand) (why|how|when|where|what|who) did (i|we|he|she|they|you|it) (go|have|eat|see|make|take|get|buy|meet|feel|come|say|do|think|start|leave|call|happen)\b/gi,fix:m=>m[1]+' '+m[2]+' '+m[3]+' '+({leave:'left',happen:'happened',start:'started'}[m[4].toLowerCase()]||CR_PAST(m[4])),ko:'문장 속 질문은 did 없이: I know why he left'},
 {re:/\b(know|wonder|remember|forgot|understand) (where|what|who|how) (is|are|was|were) (?!the (?:best|worst|most|first|last|next|right)\b)((?:it|he|she|they|this|that|you)|(?:the|my|his|her|your) [a-z]+)(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because)\b)/gi,fix:m=>m[1]+' '+m[2]+' '+m[4]+' '+m[3],ko:'문장 속 질문은 순서를 바꾸지 않아: where it is'},
 {re:/\b(it's|it is|it was|it would be) (better|hard|easy|important|difficult|impossible) (go|get|eat|wake|learn|make|speak|keep|meet|have|do|save|take|buy)\b/gi,fix:m=>m[1]+' '+m[2]+' to '+m[3],ko:'it is better 뒤에는 to'},
 {re:/\b(had better|['’]d better|should)( not|n['’]t)? to (?=(?!be honest)[a-z])/gi,fix:m=>m[1]+(m[2]||'')+' ',ko:'had better, should 뒤에는 to 없이'},
 {re:/\bbeen to (there|here|abroad)\b/gi,fix:m=>'been '+m[1],ko:'there 앞에는 to를 쓰지 않아'},
 {re:/\b(eat|eats|ate|drink|drinks|drank) (a |an |some |my |the |any )?(medicine|pills?|painkillers?|vitamins?)\b/gi,fix:m=>({eat:'take',drink:'take',eats:'takes',drinks:'takes',ate:'took',drank:'took'})[m[1].toLowerCase()]+' '+(/^an? $/i.test(m[2]||'')&&/^medicine$/i.test(m[3])?'some ':m[2]||'')+m[3],ko:'약은 take medicine'},
 {re:/\b((?:i|we) (?:met|visited|went|arrived|saw)\b(?:(?!\b(?:every|always|usually|often|sometimes|to|who|that|when)\b)[^.!?\u2028]|\bto (?:the|my|a)\b){1,50}?\band(?: then)? (?:i|we|they) )(play|watch|eat|drink|talk|take|buy|walk|cook|come)\b(?![^.!?\u2028]*\b(?:every|often|usually|sometimes|these days|now|still|always)\b)/gi,fix:m=>m[1]+CR_PAST(m[2]),ko:'이어지는 지난 일도 과거형'},
 {re:/\b(he|she) reply\b( (?:me|him|them|us)\b)?/gi,fix:m=>m[1]+(new RegExp('\\b(?:'+CR_WHEN.slice(3,-1)+')\\b|\\b(?:sent|wrote|asked|was|did)\\b','i').test(m.input.slice(0,m.index).split(/[.!?\u2028]/).pop())?' replied':' replies')+(m[2]?' to'+m[2]:''),ko:'he, she 뒤에는 동사에 -s (지난 일이면 과거형)',skip:CR_SKIP},
 {re:/\b(reply|replies|replied|replying) (me|him|them|us)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'reply 뒤에는 to'},
 {re:/\b((?:the|this|that|my) (?:movie|book|meeting|story|game|job|work|lecture|show|drama|trip|weekend)) (is|was) ((?:so|very|really|too|a little) )?(bored|excited|interested|tired|confused|disappointed|shocked)\b/gi,fix:m=>m[1]+' '+m[2]+' '+(m[3]||'')+CR_INGED[m[4].toLowerCase()],ko:'무언가의 성질은 -ing: the movie was boring'},
 {re:/\b(i|we|they|he|she) (feel|feels|felt|get|got) ((?:so|very|really|a little) )?(boring|exciting|confusing|annoying|tiring|interesting|disappointing)\b(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because|at|in|on|when|with|about|these|today|yesterday)\b)/gi,fix:m=>m[1]+' '+m[2]+' '+(m[3]||'')+CR_EDING[m[4].toLowerCase()],ko:'내 기분은 -ed: I felt bored'},
 {re:/\bcan will\b(?! [a-z]+sel(?:f|ves)\b)/gi,fix:'can',ko:'can과 will은 같이 못 써'},
 {re:/\b(will|would) can\b/gi,fix:m=>m[1]+' be able to',ko:'"할 수 있을 거야"는 will be able to'},
 {re:new RegExp(CR_ST+"(if|when|as soon as) (i|we|you|they|he|she|it) will (?!(?:not|never|always|be|excuse|pardon)\\b)([a-z]+)\\b",'gi'),fix:m=>m[1]+m[2]+' '+m[3]+' '+(/^(?:he|she|it)$/i.test(m[3])?CR_3({input:'',index:0},m[4]):m[4]),ko:'if, when 뒤에는 앞일이라도 will 없이',skip:['know','wonder','sure']},
 {re:/\b(i|we|you|they|don['’]t|still|really|just) need (go|buy|get|learn|make|take|eat|meet|finish|do|save|find|prepare|study|wake)\b(?! (?:groups?|time|rooms?|materials?|out|home))/gi,fix:m=>m[1]+' need to '+m[2],ko:'need 뒤에 동사가 오면 to'},
 {re:/\b(i|we|they|people|really|also|don['’]t) (like|love|hate) (stay|go|eat|meet|play|watch|read|cook|listen(?= to\b)|speak|talk|take|make|spend|learn)\b/gi,fix:m=>m[1]+' '+m[2]+' to '+m[3],ko:'like 뒤에 동사가 오면 to나 -ing',skip:['look','looks','did','do','does']},
 {re:/\b(all|most|some|many) of (people|koreans|students|women|men|children|office workers)\b/gi,fix:m=>m[1]+' '+m[2],ko:'"대부분의 사람들"은 of 없이 most people'},
 {re:/\b(every|each) people( are| were| have| do)?\b/gi,fix:m=>(/^every$/i.test(m[1])?'everyone':'each person')+({' are':' is',' were':' was',' have':' has',' do':' does'}[(m[2]||'').toLowerCase()]||''),ko:'"모든 사람"은 everyone'},
 {re:/\b(everyone|everybody|someone|somebody|nobody|no one|each person) (have|are|were|want|like|know|need|think)\b/gi,fix:m=>m[1]+' '+({have:'has',are:'is',were:'was'}[m[2].toLowerCase()]||m[2]+'s'),ko:'everyone은 한 사람처럼: everyone has',skip:CR_SKIP.concat(['than','that'])},
 {re:/\bone of (my|the|our|his|her) ((?:best|closest|favorite|biggest|greatest|old|good|most [a-z]+) )?(friend|coworker|colleague|thing|reason|dream|goal|place|member|food|movie|book|song|hobby|problem|restaurant|city|country|memory)\b(?! (?:theaters?|stores?|shops?|clubs?|trucks?|courts?))/gi,fix:m=>'one of '+m[1]+' '+(m[2]||'')+CR_PL3(m[3]),ko:'one of 뒤에는 여럿: one of my friends'},
 {re:/\bthere (are|were) (an? )(?!lot|few|couple|number|bunch|hundred|thousand|million|dozen|ton|variety|group|little|great|good|huge|large|series|range|estimated|average|additional|extra)(?=[a-z])/gi,fix:m=>'there '+(/^are$/i.test(m[1])?'is ':'was ')+m[2],ko:'하나면 there is'},
 {re:/\btraffic (is|was) ((?:so|very|really|too) )?(?:many|much)\b(?! (?:better|worse|more|less|lighter|heavier))/gi,fix:m=>'traffic '+m[1]+' '+(m[2]||'')+'heavy',ko:'차가 많이 막히면 traffic is heavy'},
 {re:/\b(?:so )?many works\b(?! of)/gi,fix:'a lot of work',ko:'work는 셀 수 없어: a lot of work'},
 {re:new RegExp(`\\b(take|takes|took|taking|bring|brought) (umbrella|shower|taxi|bath|nap|break|walk)(?=${CR_END})`,'gi'),fix:m=>m[1]+' '+CR_A(m[2]),ko:'하나를 셀 수 있는 말 앞에는 a나 an'},
 {re:/\b(am|i'm|is|was) (?:an? )?(introvert|extrovert)(?: person)?\b/gi,fix:m=>m[1]+' an '+m[2],ko:'"내향적인 사람"은 an introvert',skip:['not']},
 {re:/\bat late night\b/gi,fix:'late at night',ko:'"밤늦게"는 late at night'},
 {re:/\b(bed|sleep|up|home|work) at (late|early)\b(?! (?:night|hours?))/gi,fix:m=>m[1]+' '+m[2],ko:'late, early 앞에는 at을 쓰지 않아'},
 {re:/\b(back|return|returned|arrive|arrived) to home\b/gi,fix:m=>m[1]+' home',ko:'home 앞에는 to를 쓰지 않아'},
 {re:/\b(call|called|calling|ask|asked|asking) to (?=(?:my|our|his|her) (?:mom|dad|mother|father|friends?|boss|husband|wife|sister|brother|coworkers?|team|teacher|parents|son|daughter|boyfriend|girlfriend)\b|him\b|them\b)/gi,fix:m=>m[1]+' ',ko:'call, ask 뒤에는 to 없이 사람'},
 {re:/\b(answered|answering) to (?=(?:the|his|her|my|their) (?:questions?|phone|call|emails?)\b)/gi,fix:m=>m[1]+' ',ko:'answer 뒤에는 to 없이'},
 {re:/\b((?:am|is|are|was|were|i'm|been|got|get|getting) )?married with (my (?:husband|wife|boyfriend|girlfriend)|him|her|a (?:man|woman|korean|foreigner))\b/gi,fix:m=>m[1]?m[1]+'married to '+m[2]:'married '+m[2],ko:'marry는 with 없이, be married는 to'},
 {re:/\b(resembles?|resembled) (?:with|to) /gi,fix:m=>m[1]+' ',ko:'resemble 뒤에는 with 없이'},
 {re:/\b(talk|talked|talking|speak|spoke|speaking) (?:with|by|in) (?:the |a )?phone\b/gi,fix:m=>m[1]+' on the phone',ko:'"전화로"는 on the phone'},
 {re:/\b(?:on|in) internet\b(?! (?:banking|cafe|speed|shopping|company))/gi,fix:'on the internet',ko:'"인터넷에서"는 on the internet'},
 {re:/\b(introduce|introduced) (me|us|him|them) (?=(?:an?|the|some|his|her|many) (?!little|lot|bit|first|last|other))/gi,fix:m=>m[1]+' '+m[2]+' to ',ko:'introduce me to ~'},
 {re:/\b(explained|explaining) (me|us|him|them)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'explain은 to와 함께 써'},
 {re:/\bproud (?:with|about) (?=(?:my|myself|our|him|her|them|you)\b)/gi,fix:'proud of ',ko:'"자랑스럽다"는 proud of'},
 {re:/\bsatisfied (?:about|of) /gi,fix:'satisfied with ',ko:'satisfied 뒤에는 with'},
 {re:/\bworried (?:of|for) (?=my (?:health|job|work|future|money|english|exam|test))/gi,fix:'worried about ',ko:'worried 뒤에는 about'},
 {re:/\b(participate|participates|participated|participating) (?=(?:the|an?|this|my|our) (?!most|least|lot|little))/gi,fix:m=>m[1]+' in ',ko:'participate 뒤에는 in'},
 {re:/\bat the last(?= (?:i|we|he|she|they|it)\b|,)/gi,fix:'in the end',ko:'"마침내"는 in the end나 finally'},
 {re:/\bin these days\b/gi,fix:'these days',ko:'"요즘"은 in 없이 these days'},
 {re:/\bnowaday\b/gi,fix:'nowadays',ko:'"요즘"은 nowadays'},
 {re:new RegExp(CR_ST+"even (i|we|he|she|it) (was|were|am|is|had|have|didn['’]t|don['’]t) (?=(?:(?!\\b(?:and|but|so|because)\\b)[^.!?\\u2028]){2,40}? (?:i|we|he|she|it) )",'gi'),fix:m=>m[1]+'even though '+m[2]+' '+m[3]+' ',ko:'"~했지만"은 even though'},
 {re:new RegExp(CR_ST+"(although|though|even though) ((?:(?!\\bbut\\b)[^.!?,\\u2028]){3,50}?),? but ",'gi'),fix:m=>m[1]+m[2]+' '+m[3]+', ',ko:'although가 있으면 but은 빼'},
 {re:/\bdespite of\b/gi,fix:'despite',ko:'despite 뒤에는 of 없이'},
 {re:/\b(go|goes|went|come|came|commute|travel|get|got|work|there|home) by my (car|bike|bicycle)\b/gi,fix:m=>m[1]+' by '+m[2],ko:'타는 것은 by car'},
 {re:/\b(been|after) long time\b/gi,fix:m=>m[1]+' a long time',ko:'"오랜 시간"은 a long time'},
];
/* v282-r91 (R-169): 첫날 선물·강아지·일요일 이야기에서 그대로 남던 실수 */
const CR_DAYS='mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?',CR_WHO='my (?:mom|mother|dad|father|husband|wife|friend|friends|boss|sister|brother|son|daughter|parents|kids|boyfriend|girlfriend|coworker|teacher|dog|cat)|him|her|them|me|us';
const CR_R89=[
 {re:cr2(`(?<=(?:\\b${CR_WHEN}\\b|\\b(?:we|i) (?:went|walked|watched|met|ate|played|visited|came)\\b)(?:(?!\\b(?:usually|always|often|sometimes|every|tomorrow|will|going to|these days|normally)\\b)[^]){0,160}\\bafter that,? (?:i|we) )(${CR_V})\\b(?![^.!?\\u2028]{0,60}\\b(?:usually|always|often|sometimes|every|tomorrow|these days)\\b)`),fix:m=>CR_PAST(m[1]),ko:'지난 일을 이어서 말할 때는 동사도 과거형'},
 {re:/\bless (snack|meeting|hour|friend|car|calorie|mistake|cookie|cup)s?(?= (?!is\b|for\b|to\b|with\b|on\b|than\b|and\b|in\b|at\b)|\s*(?:$|[.,!?\u2028]))/gi,fix:m=>'fewer '+m[1]+'s',ko:'셀 수 있는 것이 적으면 fewer: fewer snacks'},
 {re:/\b(take|takes|took|taking|go|goes|went|going) ((?:him|her|it|them|us|me|my (?:dog|dogs|kids|son|daughter|baby)) )?(?:to|for) (short|long|quick|little|nice|night) walk\b/gi,fix:m=>m[1]+' '+(m[2]||'')+'for a '+m[3]+' walk',ko:'산책은 for a walk: go for a short walk'},
 {re:/\b(take|takes|took|taking) (him|her|it|them|my (?:dog|dogs|kids|son|daughter|baby)) to (?:a )?walk(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because|every|in|at|after|before|today|yesterday|tonight)\b)/gi,fix:m=>m[1]+' '+m[2]+' for a walk',ko:'산책시키다는 take … for a walk'},
 {re:new RegExp(`\\b(buy|bought|make|made) to (${CR_WHO})(?= (?:a|an|the|some|this|that|new|flowers|dinner|lunch|clothes|shoes)\\b)`,'gi'),fix:m=>m[1]+' '+m[2],ko:'누구에게 사 줬는지는 to 없이 bought my mom a scarf'},
 {re:new RegExp(`\\b(i|we|he|she|they) present(ed)? (${CR_WHO})(?= (?:a|an|the|some|this|that|flowers|money)\\b)`,'gi'),fix:m=>{const b=m.input.slice(0,m.index).split(/[.!?\u2028]/).pop();return m[1]+' '+(m[2]||new RegExp(CR_WHEN,'i').test(b+m.input.slice(m.index).split(/[.!?\u2028]/)[0])?'gave':/^(?:he|she)$/i.test(m[1])?'gives':'give')+' '+m[3]},ko:'"선물하다"는 동사로 give를 써'},
 {re:/\b(it|that|this|the (?:gift|present|letter|book|movie|trip|ring|watch|bag))(['’]s| is| was) ((?:very |so |really )?)(?:meaning|mean)(?= (?:to|for) (?:me|us|him|her)\b|\s*(?:$|[.,!?\u2028]))/gi,fix:m=>m[1]+m[2]+' '+m[3]+'meaningful',ko:'"의미 있는"은 meaningful'},
 {re:/\b(i|we|he|she|they)( was| were| am|['’]m| is|['’]s) (?:(very |so |really )(?:touching|moving)(?= by\b|\s*(?:$|[.,!?\u2028])|\s+(?:and (?:i )?(?:cried|cry)|because|when|at that)\b)|(?:touching|moving)(?= by (?:the|his|her|my|their|that|this)\b))/gi,fix:m=>m[1]+m[2]+' '+(m[3]||'')+'touched',ko:'내가 감동받은 것은 I was touched'},
 {re:/\b(i|we|he|she|they) (?:was|were|am|is) (?:very |so |really )like (it|him|her|them|this|that)(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because)\b)/gi,fix:m=>{const p=/\b(?:was|were)\b/i.test(m[0]),t=/^(?:he|she)$/i.test(m[1]);return m[1]+' really '+(p?'liked':t?'likes':'like')+' '+m[2]},ko:'동사 like 앞에는 be가 없어: really liked it'},
 {re:/\bi still (have|use|wear|keep|remember|love|like|work|live)((?: (?!until\b)[a-z']+){0,4}) until now\b/gi,fix:m=>'I still '+m[1]+m[2],ko:'still에 "지금까지"가 들어 있어서 until now는 빼'},
 {re:/\b(don['’]t|didn['’]t|doesn['’]t|never) (mind|care) about (price|money|the price|the cost)\b/gi,fix:m=>m[1]+(/^mind/i.test(m[2])?' mind the ':' care about the ')+m[3].replace(/^the /i,''),ko:'가격을 신경 안 써는 don\'t mind the price',skip:[]},
 {re:/\b(?:(was|were|am|is|are|['’]m) not|(wasn|weren|isn|aren)['’]t) (expect|understand|remember|agree|believe|notice|realize)(?= (?:it|that|this|him|her|them|anything|why|how|what|the|my|with)\b|\s*(?:$|[.,!?\u2028]))/gi,fix:m=>{const b=(m[1]||m[2]).toLowerCase();return(/^w/.test(b)?"didn't ":/^is/.test(b)?"doesn't ":/m$/.test(b)&&b!=='am'?" don't ":"don't ")+m[3]},ko:'동사 앞에는 be 없이 didn\'t expect'},
 {re:/\bdid(n['’]t| not) (expected|wanted|liked|needed|finished|started|worked|called|watched|played|talked|asked|tried|opened|arrived|happened|changed|walked|cooked|cleaned|visited|enjoyed|learned|waited|looked|helped|moved|stopped|believed|remembered)\b/gi,fix:m=>'did'+m[1]+' '+({finished:'finish',liked:'like',tried:'try',arrived:'arrive',changed:'change',moved:'move',stopped:'stop',believed:'believe'}[m[2].toLowerCase()]||m[2].replace(/ed$/i,'')),ko:"didn't 뒤에는 동사 원형"},
 {re:/\bbecause (i|he|she|we|they) (excited|bored|worried|scared|disappointed|surprised|embarrassed)(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|about|to|by|with)\b)/gi,fix:m=>'because '+m[1]+' '+CR_BE(m[1],/\b(?:was|were|went|had|could|couldn['’]t|didn['’]t|got|ate|felt|yesterday|last)\b/i.test(m.input.slice(0,m.index).split(/[.!?\u2028]/).pop()))+' '+m[2],ko:'excited 같은 기분 앞에는 be가 있어야 해'},
 {re:new RegExp(`\\bin (${CR_DAYS})(?=\\s*(?:$|[.,!?\\u2028])|\\s+(?:and|but|so|because|morning|afternoon|evening|night|i|we|with|at)\\b)`,'gi'),fix:m=>'on '+m[1],ko:'요일 앞에는 on: on Sunday'},
 {re:/\bwhen my birthday(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because|last|this)\b)/gi,fix:'on my birthday',ko:'"내 생일에"는 on my birthday'},
 {re:/\b(go|goes|went) to (?:the )?(market|store|supermarket|mall|library|park|hospital|bank) for (buy|see|eat|get|meet|borrow|study|walk|exercise|take)\b/gi,fix:m=>m[1]+' to the '+m[2]+' to '+m[3],ko:'"~하러"는 for 대신 to: to buy'},
 {re:/\btime is (?:so |very |really |too )?(?:fast|quick)(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|when|these)\b)/gi,fix:'time flies',ko:'"시간 빠르다"는 time flies'},
 {re:/\b(make|makes|made|cook|cooks|cooked) a (dinner|lunch|breakfast)(?=\s*(?:$|[.,!?\u2028])|\s+(?:for|with|and|but|so|at|every|together)\b)/gi,fix:m=>m[1]+' '+m[2],ko:'아침·점심·저녁 앞에는 a를 안 붙여'},
 {re:new RegExp(`\\b(spend|spends|spent|spending) ((?:my |a lot of |some |much |too much |most of my )?)(time|weekend|day) (?:with|for|to) (${CR_BV})(?=(?: (?!with\\b)[a-z']+)?)`,'gi'),fix:m=>m[1]+' '+m[2]+m[3]+' '+CR_ING(m[4]),ko:'"~하면서 시간을 보내"는 spend time + -ing',skip:[]},
 {re:/\b(spend|spent|used|lost) all money(?=\s*(?:$|[.,!?\u2028])|\s+(?:on|and|but|so|in|at|because)\b)/gi,fix:m=>m[1]+' all my money',ko:'내 돈이면 all my money'},
 {re:/\b(i|we) (?:raise|grow) ((?:a|one|two|three|my) (?:small |little |cute |white |black |brown )?(?:dogs?|cats?|pupp(?:y|ies)|kittens?|pets?))(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|because|at|in|with|for|named|now|whose|who)\b)/gi,fix:m=>m[1]+' have '+m[2],ko:'반려동물을 "키워"는 보통 have a dog'},
 {re:/\b(am|['’]m|is|['’]s|are|['’]re|was|were) waiting (me|him|her|you|them|us|my (?:friend|friends|husband|wife|mom|boss|food|order)|the (?:bus|train|subway|elevator|weekend))\b/gi,fix:m=>m[1]+' waiting for '+m[2],ko:'기다리는 대상 앞에는 for'},
 {re:/\b(when|while|because|if) i(?: am|['’]m|(?= ))( was)? in (?:the )?company(?=\s*(?:$|[.,!?\u2028])|\s+(?:and|but|so|i|he|she|because)\b)/gi,fix:m=>m[1]+' I'+(m[2]?' was':"'m")+' at work',ko:'"회사에 있을 때"는 at work'},
 {re:/\b(he|she) is my family member\b/gi,fix:m=>m[1]+"'s part of my family",ko:'"우리 가족이야"는 part of my family'},
];
window.COACH_RULES = CR_R89.concat(CR_R86,CR_R85,CR_R84,[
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
 {re:/\b(he|she|it) (help|like|want|go|make|work|live|need|say|think|know|love|watch|study|play|try|do)\b/gi,fix:m=>m[1]+' '+CR_3(m,m[2]),ko:'3인칭 단수(he, she, it) 현재형은 동사에 -s',skip:['what\'s','does','did','doesn\'t','didn\'t','can','will','would','should','could','to','may','might','must','is','was','isn\'t','wasn\'t','let','make','made','makes','have','has','had','help','helped','see','saw','watch','watched','hear','heard','feel','felt','get','got','seeing','watching']},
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
 {re:/\b(?:i'm|i am) (live|work|study|like|love|want|need|think|go|have|know)\b/gi,fix:m=>'I '+m[1],ko:'be동사(am)와 일반동사(live)를 같이 쓰지 않아'},
 {re:/\bcan able to\b/gi,fix:'can',ko:'can과 be able to 중 하나만 써'},
 {re:/\b(go|goes|went|come|comes|came|get|got) to home\b/gi,fix:m=>m[1]+' home',ko:'home 앞에는 to를 쓰지 않아 (go home)'},
 {re:/\blose my weight\b/gi,fix:'lose weight',ko:'"살을 빼다"는 lose weight'},
 {re:/\b(look|looking|looked) forward to (meet|see|hear|work|talk|visit)\b/gi,fix:m=>m[1]+' forward to '+({meet:'meeting',see:'seeing',hear:'hearing',work:'working',talk:'talking',visit:'visiting'}[m[2].toLowerCase()]),ko:'look forward to 뒤에는 -ing'},
 {re:/\b(?:the )?most (best|worst)\b/gi,fix:m=>'the '+m[1],ko:'best, worst에는 이미 "가장" 뜻이 있어'},
 {re:/\b(listen|listens|listened|listening) (music|the radio|podcasts?|songs?)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'listen 뒤에는 to가 와'},
 {re:/\b(enter|entered) into (the|a|my) (room|building|office|house|company|school|university)\b/gi,fix:m=>m[1]+' '+m[2]+' '+m[3],ko:'장소에 들어갈 때 enter는 into 없이'},
 // v81 (은진님 피드백): 시제 어긋남, 소리로 보는 a/an, so fun
 {re:/(?:^(?:in|on|at) )?\b(yesterday|last night|last week|last weekend|last month|last year|last (?:summer|winter|spring|fall|(?:mon|tues|wednes|thurs|fri|satur|sun)day)|this morning)\b((?:(?!\b(?:made|make|let|help|helped|did|do|does) (?:you|we|they|he|she|i) )[^.!?]){0,40}?)\b(i|we|they|he|she|you)\s+(go|goes|have|has|do|does|eat|eats|see|sees|make|makes|take|takes|get|gets|buy|buys|meet|meets|feel|feels|watch|watches|play|plays|study|studies|work|works|drink|drinks|come|comes|talk|talks|sleep|sleeps|cook|cooks|call|calls|give|gives|tell|tells|finish|finishes|spend|spends|stay|stays|am|is|are)\b(?![^.!?]{0,40}\b(?:every|now|usually|always|often|these days|tomorrow|next)\b)/gi,
  fix:m=>{const subj=m[3].toLowerCase(),v=m[4].toLowerCase();const P={go:'went',goes:'went',have:'had',has:'had',do:'did',does:'did',eat:'ate',eats:'ate',see:'saw',sees:'saw',make:'made',makes:'made',take:'took',takes:'took',get:'got',gets:'got',buy:'bought',buys:'bought',meet:'met',meets:'met',feel:'felt',feels:'felt',watch:'watched',watches:'watched',play:'played',plays:'played',study:'studied',studies:'studied',work:'worked',works:'worked'};let p=P[v];if(!p){if(v==='am'||v==='is')p='was';else if(v==='are')p=subj==='i'?'was':'were';else p=CR_PAST(v)}return m[1]+m[2]+m[3]+' '+p},
  ko:'yesterday, last week 같은 과거 시점 이야기라서 동사도 과거형으로 맞춰',skip:['since','from','until','than','like']},
 {re:/\ban (university|uniform|user|european|one|young|useful|usual|unique|unit)\b/gi,fix:m=>'a '+m[1],ko:'소리가 자음으로 시작하면 an 대신 a를 써요 (a university)'},
 {re:/\bso (fun)\b(?! time\b)/gi,fix:'so much fun',ko:'"재미있다"는 so much fun (또는 so fun은 회화에서 가끔)'},
 // v282-r58 (R-026): AI를 연결하기 전에도 자주 나오는 실수. 뒤에 다른 명사가 붙는 말(three hour meeting)은 건드리지 않는다
 {re:new RegExp(`\\b(coffee|tea|water|beer|wine|milk|juice|soju) (${CR_NUM}) (cup|glass|bottle|can)(?:s|es)?\\b`,'gi'),fix:m=>m[2]+' '+CR_PL(m[3],m[2])+' of '+m[1],ko:'양을 먼저 말해: three cups of coffee'},
 {re:new RegExp(`\\b(${CR_NUM2}) (cup|glass|bottle|hour|minute|day|week|month|year|time|friend|kid|child|person|book|movie|song|meeting|dog|cat|coworker|colleague|thing)(?=${CR_END})`,'gi'),fix:m=>m[1]+' '+CR_PL(m[2]),ko:'둘 이상이면 뒤에 -s를 붙여'},
 {re:new RegExp(`\\b(have|has|had|having) (meeting|presentation|headache|cold|fever|question|problem|interview|appointment|day off)(?=${CR_END})`,'gi'),fix:m=>m[1]+(/^[iaeou]/i.test(m[2])?' an ':' a ')+m[2],ko:'하나를 셀 수 있는 말 앞에는 a나 an'},
 {re:/\b(i am|i was|he is|he's|he was|she is|she's|she was|we are|we're|we were|they are|they're|they were)( so| very| really| too)? stress\b(?![- ]free)/gi,fix:m=>m[1]+(m[2]||'')+' stressed',ko:'"스트레스 받은 상태"는 stressed'},
 {re:/\bmy hobby is (watch|read|play|listen|cook|run|travel|swim|take|draw|make|walk|sing|dance|bake)\b( (?:a )?movies?\b)?/gi,fix:m=>"I'm really into "+({run:'running',swim:'swimming',take:'taking',make:'making',dance:'dancing',bake:'baking'}[m[1].toLowerCase()]||m[1].toLowerCase()+'ing')+(m[2]?' movies':''),ko:'취미는 I\'m really into 뒤에 -ing'},
 {re:/\b(go|goes|went|going) to (shopping|hiking|camping|swimming|fishing|jogging|skiing)\b(?! (mall|malls|center|centre|street|site|pool|class|lesson|area|club))/gi,fix:m=>m[1]+' '+m[2],ko:'go 뒤에 -ing가 오면 to를 빼'},
 {re:/\bthere (is|was) (many|several|two|three|four|five|six|a lot of people)\b/gi,fix:m=>'there '+(m[1].toLowerCase()==='is'?'are':'were')+' '+m[2],ko:'여럿이면 there are'},
 // v282-r66 (R-047): 직장인이 가장 자주 하는 실수. 앞 문장까지 짐작해서 고치지 않고, 같은 문장 안에서 확실한 것만 고친다
 {re:cr2(`(?<=\\b${CR_WHEN}\\b[^.!?]{0,160}\\b(?:and|but|so|then|because)(?: then| also)? (?:i|we|they|he|she) |\\b${CR_WHEN}\\b(?:(?!\\b(?:to|can|could|would|should|will|did|didn't|let|let's) (?:${CR_V}|work|call|ask|stay|wake|wait|leave|help|clean|finish|visit|order|pay|use|put|run|read|write|wear|stop)\\b)[^.!?]){0,160}\\b(?:and|then) )(${CR_VS})\\b(?![^.!?]{0,40}\\b(?:every|now|usually|always|often|these days|tomorrow|next)\\b)`),fix:m=>CR_PAST(m[1]),ko:'어제, 지난주 이야기면 뒤에 이어지는 동사도 과거형이야'},
 {re:new RegExp(`\\bmy (${CR_ONE}) (give|want|go|make|live|say|think|know|tell|get|take|have|eat|come|buy|cook|sleep|speak|ask|feel|look|don't|like(?! (?:me|you|him|her|us|them|this|that)\\b)|listen(?= to\\b)|(?:call|help|love|hate|visit|wake|drive)(?= (?:me|us|him|her|them|my|every)\\b)|(?:need|play|study|watch|drink|clean|start|leave)(?= (?:a|an|the|my|his|her|me|more|english|to|at|every|for|in|with|games?|soccer|golf|piano|tv|youtube|netflix|coffee|home|work)\\b)|work(?= (?:at|in|for|from|hard|late|every)\\b))\\b`,'gi'),fix:m=>'my '+m[1]+' '+CR_3(m,m[2]),ko:'내 친구, 엄마처럼 한 사람이면 동사에 -s (지난 일이면 과거형)',skip:CR_SKIP.concat(['and','with','than','or'])},
 {re:/\b(he|she|it) (give|take|get|come|buy|tell|eat|sleep|cook|call|ask|cost|start|feel|look|sound|taste|happen|seem|speak)\b/gi,fix:m=>m[1]+' '+CR_3(m,m[2]),ko:'he, she, it 뒤에는 동사에 -s (지난 일이면 과거형)',skip:CR_SKIP.concat(['with','than','or'])},
 {re:new RegExp(`\\bmany (homework|work|stress|money|information|advice|food|water|rain|snow|traffic|fun|sleep|furniture|luggage|seafood|meat|bread|rice)(?=${CR_END}|\\s+(?:these|it|my)\\b)`,'gi'),fix:m=>'a lot of '+m[1],ko:'셀 수 없는 말 앞에는 many 대신 a lot of',skip:['how','so','too','as','not','that']},
 // v282-r67 (R-051): 과거 동사 뒤에 and로 이어진 동사도 과거형. 사이에 to·can 같은 말이 있으면 건드리지 않는다
 {re:cr2("\\b((?:i|we|they|he|she) (?:woke|skipped|went|ate|took|got|bought|met|had|left|finished|came|cooked|stayed|walked|talked|watched|drank|slept|missed|waited)\\b(?:(?!\\b(?:to|can|could|would|should|will|did|didn't|let|made|help|helped|who|that|when|if|every|usually|always|often)\\b)[^.!?,]){0,50}? and(?: then)?) (run|go|eat|take|get|buy|meet|watch|come|see|make|drink|call)(?= (?:to|a|an|the|my|some|home|back|breakfast|lunch|dinner|coffee|there|here|him|her|them|it)\\b)"),fix:m=>m[1]+' '+({run:'ran'}[m[2].toLowerCase()]||CR_PAST(m[2])),ko:'앞이 과거면 and 뒤의 동사도 과거형'},
 {re:/\b((?:was|were) (?:so|too) [a-z]+ that (?:i|we|they|he|she|it|you)) (cannot|can not|can['’]t|can)\b/gi,fix:m=>m[1]+' '+(/^can$/i.test(m[2])?'could':"couldn't"),ko:'지난 일이면 can 대신 could'},
 {re:/\bthese day\b/gi,fix:'these days',ko:'"요즘"은 these days'},
 {re:new RegExp(`\\b(${CR_NUM2}) (apple|orange|banana|egg|cookie|burger|sandwich|drink|coffee|place|country|city|game|photo|picture|question|problem|reason|email|class|room|car|bag|shirt|brother|sister|son|daughter|language|job|restaurant|cafe|page|word|lesson|test|story|baby|family|student|team|project|report|trip|habit|song|show|episode)(?=${CR_END}|\\s+(?:it|my|these)\\b)`,'gi'),fix:m=>m[1]+' '+CR_PL2(m[2]),ko:'둘 이상이면 뒤에 -s를 붙여'},
 {re:/\b(they|my friends|my parents|my coworkers|my colleagues|my kids) is\b/gi,fix:m=>m[1]+' are',ko:'여럿이면 is 대신 are'},
 {re:/\b(go|goes|went|going|come|came|get|got) to (there|here|abroad|downtown|upstairs|downstairs)\b/gi,fix:m=>m[1]+' '+m[2],ko:'there, here, abroad 앞에는 to를 쓰지 않아'},
 {re:/\b(go|goes|went|going) to gym\b(?! (?:class|wear|clothes))/gi,fix:m=>m[1]+' to the gym',ko:'헬스장은 the gym'},
 {re:/\bby (?:walk|foot)\b/gi,fix:'on foot',ko:'"걸어서"는 on foot'},
 {re:/\b(want|wants|wanted) (go|buy|eat|see|meet|learn|take|get|make|become|be|sleep|have|study|know|try|visit|travel|change|talk|speak)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'want 뒤에 동사가 오면 to를 넣어'},
 {re:/\b(do|does|did|doing) (a|many|some|the same|a lot of|lots of) (mistakes?)\b/gi,fix:m=>({do:'make',does:'makes',did:'made',doing:'making'}[m[1].toLowerCase()])+' '+m[2]+' '+m[3],ko:'실수는 do가 아니라 make a mistake'},
 {re:/\b(?:in|on) (yesterday|tomorrow|this (?:morning|afternoon|evening|week|weekend|month|year)|last (?:night|week|weekend|month|year)|next (?:week|weekend|month|year))\b(?!['’]s| (?:class|meeting|party|event))/gi,fix:m=>m[1],ko:'yesterday, this morning, last week 앞에는 in이나 on을 쓰지 않아',skip:['come','came','be','is','was','get','got','log','logged','sign','signed']},
 {re:/\b(?:on|in|at) weekend\b/gi,fix:'on weekends',ko:'"주말에"는 on weekends'},
 // v282-r68 (R-056)
 {re:cr2(`\\b(when (?:i|we) (?:was|were) (?:young|little|small|a (?:kid|child|student|baby|teenager)|in (?:school|college|university|(?:elementary|middle|high) school)|\\d+(?: years old)?),? (?:i|we|they|he|she) (?:always |often |usually |sometimes )?)(${CR_VS})\\b`),fix:m=>m[1]+CR_PAST(m[2].toLowerCase()),ko:'어릴 때처럼 지난 일이면 동사도 과거형'},
 {re:/\bmore (taller|shorter|bigger|smaller|better|worse|easier|faster|slower|cheaper|older|younger|happier|colder|hotter|warmer|longer|harder|higher|lower|busier|healthier|stronger)\b/gi,fix:m=>m[1],ko:'taller, better에는 이미 "더"가 들어 있어서 more를 빼'},
 {re:/\b(make|makes|made) (me|us|him|her|them|you) (happily|sadly|angrily|nervously|comfortably)\b/gi,fix:m=>m[1]+' '+m[2]+' '+({happily:'happy',angrily:'angry',nervously:'nervous',comfortably:'comfortable',sadly:'sad'}[m[3].toLowerCase()]),ko:'make me 뒤에는 happy처럼 형용사'},
 {re:/\b(am|is|are|was|were|i'm|he's|she's|we're|they're|be)( so| very| really| always| a little)? worry about\b/gi,fix:m=>m[1]+(m[2]||'')+' worried about',ko:'"걱정돼"는 be worried about'},
 {re:/\b((?:decide|know|choose|remember|figure out|learn|forgot|decided|knew) (?:what|where|how|when)) (eat|do|say|go|buy|cook|wear|make|order|start|use|get|drive|swim|speak|answer)\b/gi,fix:m=>m[1]+' to '+m[2],ko:'"뭘 먹을지"는 what to eat'},
 {re:/\bmy (grandmother|grandfather|grandma|grandpa|mother|father|mom|dad|husband|wife|boss|brother|sister|friend|boyfriend|girlfriend|coworker|teacher) (house|home|birthday|name|car|job|phone|room|wedding|apartment|restaurant)\b/gi,fix:m=>'my '+m[1]+"'s "+m[2],ko:"누구의 것인지 말할 때는 's를 붙여"},
 {re:/\bi and my (friends?|husband|wife|family|coworkers?|colleagues?|team|boyfriend|girlfriend|brother|sister|mom|dad)\b/gi,fix:m=>'my '+m[1]+' and I',ko:'나는 뒤에 말해: my friend and I'},
 // v282-r72 (R-070): 장소 앞의 a·the
 {re:/\b(go|goes|going|went|come|came) to (cafe|café|restaurant|hospital|gym|park|beach|mall|library|office|bank|market|supermarket|convenience store|movie theater|bathroom|dentist|airport)(?=\s*(?:$|[.,!?])|\s+(?:and|but|so|because|with|near|in|on|at|after|before|by|to|for|every|today|yesterday|tomorrow|last|then|when|i|we|he|she|they|together|alone|again|often|sometimes)\b)/gi,fix:m=>m[1]+' to '+(/^(?:cafe|café|restaurant)$/i.test(m[2])?'a ':'the ')+m[2],ko:'하나를 셀 수 있는 장소 앞에는 a나 the'},
 // v282-r73 (R-075): 퇴근 뒤 하루 이야기에서 자주 나온 실수
 {re:/\bmy (team|company|family|job|life|country|phone|apartment) (have|make|give|need|help|don't)(?= (?:a|an|the|my|me|us|many|much|some|to|two|three|four|five|six|seven|eight|nine|ten|\d+|so|very|good|have)\b)/gi,fix:m=>'my '+m[1]+' '+(/^don/i.test(m[2])?"doesn't":CR_3(m,m[2])),ko:'team, family는 하나로 봐서 has, makes처럼',skip:CR_SKIP.concat(['and','with','or'])},
 {re:/\b(a lot of|lots of|so much|too much) works\b(?! (?:of|by|from)\b)/gi,fix:m=>m[1]+' work',ko:'"일"은 셀 수 없어서 work에 s를 붙이지 않아'},
 {re:/\b(look|looking|looked) forward to (go|travel|eat|try|start|spend|have|take|get|read|learn|join|watch|play|meet up|come|be|do|make|relax|sleep|buy)\b(?! (?:time|day|menu)\b)/gi,fix:m=>m[1]+' forward to '+({get:'getting',be:'being',have:'having',take:'taking',come:'coming',make:'making','meet up':'meeting up'}[m[2].toLowerCase()]||m[2]+'ing'),ko:'look forward to 뒤에는 -ing'},
 {re:/\bprefer (stay|go|eat|drink|watch|cook|read|listen|sleep|take|make|play|study|travel|meet|buy)\b(?: ([^.!?]{1,30}?) than (stay|go|eat|drink|watch|cook|read|listen|sleep|take|make|play|study|travel|meet|buy)\b)?/gi,fix:m=>'prefer to '+m[1]+(m[3]?' '+m[2]+' rather than '+m[3]:''),ko:'"~하는 게 더 좋아"는 prefer to + 동사, 비교할 때는 rather than'},
 {re:cr2("(?<!(?:n['’]t|\\bnot|\\bnever)\\b[^.!?]{0,25})\\b(finish|submit|send|hand in)((?: (?:it|them|this|that|(?:the|my|a) [a-z]+))?) until (monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|noon|next week|the end of)\\b"),fix:m=>m[1]+m[2]+' by '+m[3],ko:'"언제까지 끝내다"는 until이 아니라 by'},
 {re:/\beveryday\b(?=\s*(?:$|[.,!?])|\s+(?:i|we|he|she|they|my|and|but|so|because|at|in|on|for|with|after|before|to)\b)/gi,fix:m=>(m[0][0]==='E'?'Every':'every')+' day',ko:'"매일"은 두 낱말로 every day'},
 {re:/\b(watch|watched|watching|see|saw|movie|movies|drama|dramas|show|shows|fireworks|it) in (tv|television|youtube|netflix)\b/gi,fix:m=>m[1]+' on '+(/^tv$/i.test(m[2])?'TV':m[2]),ko:'TV, 유튜브, 넷플릭스는 on과 써',skip:['interested','invest']},
 {re:/\bnew years? eve\b/gi,fix:"New Year's Eve",ko:'12월 31일은 New Year\'s Eve'},
 {re:/\bmy parents (house|home|place|car|room|restaurant)\b/gi,fix:m=>"my parents' "+m[1],ko:"여럿의 것은 s 뒤에 '를 붙여: my parents' house"},
 // v282-r74 (R-080): 말이 막힌 날 같이 나온 실수
 {re:/\b(?:one|1) and (?:a )?half (hour|year|month|week|day)s?\b(?! (?:long|drive|trip|walk))/gi,fix:m=>(/^h/i.test(m[1])?'an ':'a ')+m[1].toLowerCase()+' and a half',ko:'1시간 반은 an hour and a half'},
 {re:/\barriv(e|es|ed|ing) to (?=(?:the|my|a|our|work|school)\b)/gi,fix:m=>'arriv'+m[1]+' at ',ko:'어디에 도착하다는 arrive at'},
 {re:/\barriv(e|es|ed|ing) (?:at|to) home\b/gi,fix:m=>'arriv'+m[1]+' home',ko:'home 앞에는 to나 at을 쓰지 않아'},
 {re:/\b(tak(?:e|es|ing)|took) (picture|photo)(?=\s*(?:$|[.,!?])|\s+(?:of|with|and|but|so|because|when|in|at|on|there|every)\b)/gi,fix:m=>m[1]+' '+m[2]+'s',ko:'"사진을 찍다"는 take pictures'},
 {re:/\bevery (weekend|day|morning|night|week|month|year|summer|winter|monday|tuesday|wednesday|thursday|friday|saturday|sunday)s\b(?!['’])/gi,fix:m=>m[0].slice(0,-1),ko:'every 뒤에는 하나만: every weekend'},
 {re:/\b(once|twice|\w+ times) in a (day|week|month|year)\b/gi,fix:m=>m[1]+' a '+m[2],ko:'"일주일에 세 번"은 three times a week'},
 {re:/\b(go|goes|went|going) (ski|hike|camp|fish|swim|jog|snowboard)\b(?! (?:resort|trip|camp|class|pool|suit)\b)/gi,fix:m=>m[1]+' '+({swim:'swimming',jog:'jogging'}[m[2].toLowerCase()]||m[2].toLowerCase()+'ing'),ko:'"~하러 가다"는 go 뒤에 -ing: go skiing'},
 {re:/(^|\b(?:because|but|so|and|that|think) )small (habit|change|step) (make|bring|help)\b/gi,fix:m=>m[1]+(m[1]?'small ':'Small ')+m[2]+'s '+m[3],ko:'하나가 아니라 두루 말할 때는 small habits'},
 {re:/\b(my|a|this|that|one) (small |little |good |bad |new )?(habit|change|step) (make|bring|help)\b/gi,fix:m=>m[1]+' '+(m[2]||'')+m[3]+' '+m[4]+'s',ko:'하나일 때는 동사에 -s: a small habit makes'},
 {re:/\b(because|and|but|so|that) my (family|sister|brother|friend|daughter|son|mom|dad|husband|wife) live (in|near|with|far)\b/gi,fix:m=>m[1]+' my '+m[2]+' lives '+m[3],ko:'family, friend가 한 사람이나 한 묶음이면 lives'},
 // v282-r75 (R-081)
 {re:/\b(ha(?:ve|d|s)|having) meeting(?= all (?:day|morning|afternoon|week)\b)/gi,fix:m=>m[1]+' meetings',ko:'종일 회의였다면 여러 개라서 meetings'},
 {re:/(^|\b(?:because|but|and|so|that|think|when|if) )(ticket|weather|traffic|subway|hotel) (is|was|isn['’]t|wasn['’]t)\b/gi,fix:m=>m[1]+(m[1]?'the ':'The ')+m[2].toLowerCase()+' '+m[3],ko:'서로 아는 그것을 말할 때는 앞에 the'},
 {re:cr2(String.raw`(?<!\b(?:what|how|why|when|where|which) )\b(do|did|does|doing) (working out|cooking|cleaning|studying|shopping)\b(?! (?:the|my|for|with my kids)\b)`),fix:m=>{const d=m[1].toLowerCase(),v=m[2].toLowerCase();if(d==='doing')return v;const k={'working out':['work out','worked out','works out'],cooking:['cook','cooked','cooks'],cleaning:['clean','cleaned','cleans'],studying:['study','studied','studies'],shopping:['go shopping','went shopping','goes shopping']}[v];return k[d==='do'?0:d==='did'?1:2]},ko:'운동하다, 요리하다는 do 없이 한 단어로: work out, cook'},
 // v282-r76 (R-089)
 {re:cr2(String.raw`(?<!\b(?:usually|always|often|sometimes|normally|every|when|whenever|if)\b[^.!?]{0,24})\bI (make|cook|bake|eat|drink|go|buy|watch|meet|take|play|try|visit|order) ((?:(?!\b(?:every|always|usually|often|sometimes|when|if|and|but)\b)[^.!?]){1,45}?) (and|but|because) (it|they) (was|were) (?=(?:(?:so|very|really|too|a little|not) )?(?:much )?(?:fun|good|great|nice|yummy|delicious|tasty|amazing|crowded|closed|cold|hot|hard|difficult|boring|interesting|expensive|cheap|salty|spicy|sweet|tiring|funny|sad|scary|beautiful|busy|full)\b)`),fix:m=>'I '+({make:'made',cook:'cooked',bake:'baked',eat:'ate',drink:'drank',go:'went',buy:'bought',watch:'watched',meet:'met',take:'took',play:'played',try:'tried',visit:'visited',order:'ordered'}[m[1].toLowerCase()])+' '+m[2]+' '+m[3]+' '+m[4]+' '+m[5]+' ',ko:'뒤에 it was로 지난 일을 말했으니까 앞도 과거형'},
 {re:cr2(String.raw`(?<!\b(?:my|our|his|her|their|the) \w+ (?=and ))(^|\b(?:because|but|and|so|that|think|when|if) )(kitchen|living room|bathroom|office|gym|restaurant|movie|museum|beach|park) (is|was|isn['’]t|wasn['’]t)\b(?! (?:my|a|an)\b)`),fix:m=>m[1]+(m[1]?'the ':'The ')+m[2].toLowerCase()+' '+m[3],ko:'서로 아는 그것을 말할 때는 앞에 the'},
 // v282-r78 (R-096): 첫날 이야기에서 흔한 실수. 뜻이 하나로 정해지는 것만 고친다
 {re:/\bmy ((?:\w+ )?(?:job|plan|dream|goal|wish|role)) is (make|go|become|be|get|buy|meet|teach|manage|visit|learn|have|take|sell|write|help|find|speak|eat|see|earn|lose|build|pass|travel(?= (?:around|the|to|all|abroad|with)\b|\s*$)|live(?= (?:in|abroad|near|with)\b)|(?:open|start|run)(?= (?:a|my|my own)\b))\b/gi,fix:m=>'my '+m[1]+' is to '+m[2],ko:'"내 일은 ~하는 거야"는 is 뒤에 to: my job is to make'},
 {re:cr2(`(?<=\\b(?:finish|finishes|finished|start|starts|started|have|has|had|join|joined) )(big|new|important|huge|small) (project|meeting|presentation|team|job)(?=${CR_END})`),fix:m=>(/^i/i.test(m[1])?'an ':'a ')+m[1]+' '+m[2],ko:'하나를 셀 수 있는 말 앞에는 a나 an'},
 {re:/\b(for) (very |so |such )?long time\b/gi,fix:m=>m[1]+(m[2]&&!/very/i.test(m[2])?' such':'')+' a '+(m[2]&&/very/i.test(m[2])?'very ':'')+'long time',ko:'"오랫동안"은 for a long time'},
 {re:/\b(take|takes|took) (very |so |such )?long time\b/gi,fix:m=>m[1]+(m[2]&&!/very/i.test(m[2])?' such':'')+' a '+(m[2]&&/very/i.test(m[2])?'very ':'')+'long time',ko:'"오래 걸리다"는 take a long time'},
 {re:cr2(`\\b(i|we|they|he|she) (${CR_VS}) ((?:(?!\\b(?:and|but|so|because|that|who|what|when|while|if|to|every|usually|always|often|i|you|we|they|he|she|it)\\b)[^.!?,]){1,50}?)(?<!\\b(?:about|from|since|until|than|like|of|before|after) )(${CR_WHEN})(?=\\s*(?:$|[.,!?])|\\s+(?:and|but|so|because|with)\\b)`),fix:m=>m[1]+' '+CR_PAST(m[2])+' '+m[3]+m[4],ko:'지난 일은 과거형으로',skip:['did',"didn't",'do','does','to','let','can','could','will','would','should']},
 {re:/\bso (?:much )?(fun|good|great|nice) time\b/gi,fix:m=>'such a '+m[1]+' time',ko:'time 앞에는 so 대신 such a: such a fun time'},
 {re:cr2(`(?<=\\bwatch(?:ing|ed)? )movie(?=${CR_END})`),fix:m=>/watched $/i.test(m.input.slice(0,m.index))?'a movie':'movies',ko:'영화 보는 걸 말할 때는 movies, 한 편이면 a movie'},
 {re:cr2("(?<!\\b(?:what|whatever|all|everything|anything|best|much|hard|as) )\\b(i|we|you|they|he|she) (can|could|should|must) to (swim|go|eat|drink|speak|make|do|get|see|meet|buy|cook|drive|play|learn|read|write|sleep|run|help|talk|finish|take|come|say|understand)\\b"),fix:m=>m[1]+' '+m[2]+' '+m[3],ko:'can, should 뒤에는 to 없이 바로 동사'},
 {re:/\b(spend|spends|spent|spending) ((?:my |some |a lot of |much |too much |so much |more |lots of )?(?:free |spare )?time) to (watch|read|cook|play|clean|talk|study|work|sleep|walk|learn|write|make|take|drive|swim)\b/gi,fix:m=>m[1]+' '+m[2]+' '+({make:'making',take:'taking',write:'writing',drive:'driving',swim:'swimming'}[m[3].toLowerCase()]||m[3].toLowerCase()+'ing'),ko:'"~하며 시간을 보내다"는 spend time 뒤에 -ing'},
 {re:new RegExp(`\\b(he|she|my (?:${CR_ONE})) is (work|study|live) (at|in|for|with|near|as)\\b(?! \\d)`,'gi'),fix:m=>m[1]+' '+({study:'studies'}[m[2].toLowerCase()]||m[2].toLowerCase()+'s')+' '+m[3],ko:'동사가 있으면 is는 빼고 동사에 -s'},
 {re:new RegExp(`(^|\\b(?:because|but|and|so|then|when|yesterday) )my (${CR_ONE}|family|friends|team|husband|wife) and me (?=(?:${CR_VS}|went|ate|played|watched|made|had|were|was|are|like|love|live|always|usually|often|sometimes|talked|walked|drank|met|took)\\b)`,'gi'),fix:m=>m[1]+(m[1]?'my ':'My ')+m[2]+' and I ',ko:'문장의 주인이면 me 대신 I: my brother and I'},
 // v282-r79 (R-101): 회사원 하루 이야기에서 남아 있던 실수
 {re:/^((?:about |maybe )?(?:a|two|three|four|five|a few|\d+) (?:days?|weeks?|months?|years?) ago,? )(i|we|he|she|they) (go|have|eat|see|make|take|get|buy|meet|watch|start|move|come|visit|find|finish|talk)\b/gi,fix:m=>m[1]+m[2]+' '+({move:'moved'}[m[3].toLowerCase()]||CR_PAST(m[3])),ko:'지난 일은 과거형으로'},
 {re:cr2(`\\bon weekday(?=${CR_END})`),fix:m=>m[0]+'s',ko:'"평일에"는 on weekdays'},
 {re:/\b(he|she) (find|leave|finish|meet|arrive|bring|send|use|pay|keep|learn|teach|write|drive|wait|understand|run|stay|become|hate|visit|walk|drink)\b/gi,fix:m=>m[1]+' '+CR_3(m,m[2]),ko:'he, she 뒤에는 동사에 -s (지난 일이면 과거형)',skip:CR_SKIP.concat(['with','than','or','and','suggest','suggested','recommend','recommended'])},
 {re:cr2('(?<=\\b(?:find|finds|found|buy|buys|bought|get|gets|got|want|wants|wanted|need|needs|needed) )new one\\b'),fix:'a new one',ko:'새것 하나는 a new one'},
 {re:cr2(`(?<=\\bi (?:have|had|go|went|am|was|work|worked|get|got|take|took|drink|drank|eat|ate|feel|felt|start|started|wake|woke|finish|finished)\\b(?:(?!\\b(?:i|that|because|when|if|what|who|think|know|say|said|wish|hope)\\b)[^.!?,])*? and )my (${CR_ONE}) (ask|give|want|tell|say|call|come|cook|make|like)\\b`),fix:m=>'my '+m[1]+' '+(/\bi (?:had|went|was|worked|got|took|drank|ate|felt|started|woke|finished)\b[^.!?]*$/i.test(m.input.slice(0,m.index))?CR_PAST(m[2]):CR_3(m,m[2])),ko:'내 친구, 엄마처럼 한 사람이면 동사에 -s (지난 일이면 과거형)'},
 {re:/\b(it|that|this) (was|is) ((?:very|really|pretty) )?(good|great|nice|fun|hard|tough|busy|long|happy|special|meaningful|interesting|amazing|exciting|important) (time|day|experience|trip|weekend|week|memory|idea|meeting|movie|thing|place|problem|question|story|chance|habit|lesson|song|book|city|country|job)\b(?! (?:ideas|trips|theater|off|care|management|zone|schedule|traffic)\b)/gi,fix:m=>m[1]+' '+m[2]+(!m[3]&&/^[ia]/i.test(m[4])?' an ':' a ')+(m[3]||'')+m[4]+' '+m[5],ko:'하나를 셀 수 있는 말 앞에는 a나 an: a good time'},
 {re:cr2(`(?<=\\b(?:i|we) (?:was|were|felt) (?:so |very |really |too )?(?:tired|hungry|busy|sleepy|sick|late|bored|stressed|cold|thirsty|full|sad|angry|nervous|upset)(?: after \\w+| at work| yesterday| today)?,? so (?:i|we) )(${CR_VS})\\b(?![^.!?]{0,40}\\b(?:every|now|usually|always|often|these days|tomorrow|next)\\b)`),fix:m=>CR_PAST(m[1]),ko:'앞이 지난 일이면 so 뒤의 동사도 과거형'},
 // v282-r81 (R-110): she always listen, it remind me, this song help me — 주어와 동사가 떨어져 있어도 -s
 {re:cr2(`(?<!\\b(?:does|did|do|can|could|will|would|should|must|let|make|makes|made|help|helped|see|saw|hear|heard|watch|watched|have|had|suggest|suggested|recommend|recommended)\\b[^.!?,]{0,12})(?<!\\b(?:my|his|her|our|the) \\w+ (?:and|or) )\\b(he|she|it|my (?:${CR_ONE})) (always|usually|often|sometimes|never|also|still|really) (${CR_V}|like|love|hate|want|need|work|live|say|think|know|tell|give|ask|call|help|listen|look|sound|remind|try|wake|worry|start|leave|bring|use|speak|smile|laugh|complain|forget|remember|clean|order|wait|run|read|teach|send|show|drive|change|open|close)\\b(?! (?:up )?\\w+ed\\b)`),fix:m=>m[1]+' '+m[2]+' '+CR_3P(m,m[3]),ko:'always, never가 끼어도 he, she, it이면 동사에 -s (지난 일이면 과거형)'},
 {re:/\b(it|he|she) (remind(?= (?:me|us|him|her|them|you|people)\b)|depend(?= (?:on|upon)\b)|belong(?= to\b)|smell(?= (?:so|very|really|good|bad|great|nice|like|amazing)\b)|mean(?= (?:a lot|so much|that|i|we)\b)|rain(?= (?:a lot|every|in|outside|now|today|so|hard)\b)|snow(?= (?:a lot|every|in|outside|now|today|so|hard)\b))/gi,fix:m=>m[1]+' '+CR_3P(m,m[2]),ko:'he, she, it 뒤에는 동사에 -s (지난 일이면 과거형)',skip:CR_SKIP.concat(['with','than','or'])},
 {re:/\b(he|she) (clean|smile|laugh|sing|dance|order|complain|forget|remember|enjoy|prefer|worry|wash|exercise|teach|read|listen)\b(?! (?:and|or)\b)/gi,fix:m=>m[1]+' '+CR_3P(m,m[2]),ko:'he, she 뒤에는 동사에 -s (지난 일이면 과거형)',skip:CR_SKIP.concat(['with','than','or','suggest','suggested','recommend','recommended'])},
 {re:cr2("(?<!\\b(?:does|did|do|can|could|will|would|should|must|may|might|let|make|makes|made|help|helps|helped|see|saw|to|and|or|with)\\b[^.!?,]{0,10})(^|[.!?] |\\b(?:because|but|and|so|that|think|when|if) )((?:this|that|the|my) (?:(?:small|little|new|kind of|old|funny|simple) )?(?:song|app|movie|photo|picture|place|smell|food|book|habit|music|weather|moment|class|job|work|coffee|story|drama|show|video|game|city|soup|stew|activity|routine|trip|advice|experience|thing|time)|coffee|music|exercise|yoga|running|walking|reading|cooking|sleep) (help|make|remind|give|teach|motivate|inspire)(?= (?:me|us|you|people)\\b)"),fix:m=>m[1]+m[2]+' '+CR_3P(m,m[3]),ko:'하나인 것이 주어면 동사에 -s: this song reminds me (지난 일이면 과거형)'},
 {re:cr2("(?<=\\b(?:i|we) (?:rented|visited|walked|stayed|arrived|landed|parked|ordered|cooked|cleaned|finished|went|ate|bought|got|took|met|had|left)\\b(?:(?!\\b(?:to|can|could|would|should|will|didn't|let|made|help|helped|who|that|when|if|every|usually|always|often|i|we)\\b)[^.!?,]){0,40} and )(drive|walk|stay|talk|swim|play|sit|visit|enjoy)(?= (?:along|around|to|home|with|about|for|in|at|by|all|there|until|together)\\b)"),fix:m=>({drive:'drove',swim:'swam',sit:'sat',visit:'visited',enjoy:'enjoyed'}[m[1].toLowerCase()]||CR_PAST(m[1])),ko:'앞이 지난 일이면 and 뒤의 동사도 과거형'},
 {re:/\b(rented (?:a|the) (?:\w+ )?(?:car|van|bike) and) (drive|ride)\b(?! (?:and|or)\b)/gi,fix:m=>m[1]+' '+(/^d/i.test(m[2])?'drove':'rode'),ko:'앞이 지난 일이면 뒤에 이어지는 동사도 과거형'},
 {re:cr2(`\\b(listen(?:s|ed|ing)?) to podcast(?=${CR_END})`),fix:m=>m[1]+' to podcasts',ko:'하나가 아니면 podcasts'},
 {re:cr2('(?<=\\b(?:tell|tells|told|telling) (?:me|us|him|her|them|you) )((?:very |really )?(?:funny|sad|scary|good|great|long|interesting|strange)) (story|joke)\\b'),fix:m=>(/^i/i.test(m[1])?'an ':'a ')+m[1]+' '+m[2],ko:'이야기 하나는 a funny story'},
]);
}
/* v282-r59 (R-027): 말하다 막혔을 때 가장 자주 나오는 한국어 마디(~해서, ~하고, ~에). 낱말만 겹쳐 뜻이 다른 영어(회의가 길어져서 → A meeting)로 바뀌던 것을 막는다.
   [띄어쓰기 없는 한국어, 지난 일, 늘 하는 일, 종류]. {so}는 '너무'가 있을 때만 so. 종류 b = because를 붙인다. 새 줄은 어디에 더해도 된다 */
window.KO_CLAUSES=[
 ['회의가?(?:길어져|길어)서','the meeting ran long','meetings run long','b'],
 ['회의가?많아서','I had a lot of meetings','I have a lot of meetings','b'],
 ['회의가?있어서','I had a meeting','I have a meeting','b'],
 ['(?:일이?|할일이?)많아서','I had a lot of work','I have a lot of work','b'],
 ['일이?안끝나서|일을?못끝내서',"I couldn't finish my work","I can't finish my work",'b'],
 ['요즘은?바빠서',"I'm {so}busy these days","I'm {so}busy these days",'b'],
 ['친구(?:랑|와|하고)(?:싸워|다퉈)서','I had a fight with my friend','I have fights with my friend','b'],
 ['그때가?(?:제일|가장)?행복했어','I was the happiest then','','t'],['그때가?(?:제일|가장)?좋았어','I liked that time the most','','t'],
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
 ['어쩔수없이','I had no choice and','I have no choice and','t'],['어쩔수없었어','I had no choice','','t'],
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
 ['주말에(?:는|도)?','on the weekend','on weekends','t'],['평일에(?:는|도)?','on weekdays','on weekdays','t'],
 ['아침에','in the morning','in the morning','t'],['점심에','at lunch','at lunch','t'],['저녁에','in the evening','in the evening','t'],['밤에','at night','at night','t'],
 ['친구(?:들?이)?랑놀고(?:나서)?','I hung out with my friends','I hang out with my friends','g'],['영화를?보고(?:나서)?','I watched a movie','I watch a movie','g'],
 ['늦잠을?자고(?:나서)?','I slept in','I sleep in','g'],['집에서쉬고','I rested at home','I rest at home','g'],['청소(?:를)?하고','I cleaned','I clean','g'],['친구를?만나고','I met my friend','I meet my friend','g'],
 ['스트레스를?(?:많이)?받으면',"when I'm stressed",'','w'],['시간이?(?:있|나)으?면','when I have time','','w'],['피곤하면',"when I'm tired",'','w'],['심심하면',"when I'm bored",'','w'],['화가?나면',"when I'm angry",'','w'],['기분이?안좋으면',"when I'm in a bad mood",'','w'],['비가?오면','when it rains','','w'],['집에(?:가|오)면','when I get home','','w'],['기회가?되면','if I get a chance','','w'],
 ['돈이?많으면','if I had a lot of money','','w'],['좋은경험이었어요?','it was a good experience','','t'],['(?:일이?|할일이?)많아요?','I have a lot of work','I have a lot of work','t'],
 ['비싸지만',"it's {so}expensive but",'','c'],['힘들지만',"it's {so}hard but",'','c'],['어렵지만',"it's {so}difficult but",'','c'],['재(?:미있|밌)지만',"it's {so}fun but",'','c'],['맛있지만',"it's {so}delicious but",'','c'],['피곤하지만',"I'm {so}tired but",'','c'],['바쁘지만',"I'm {so}busy but",'','c'],
 ['(?:차가?|길이?)막혔어요?',"traffic was {so}bad",'','t'],['(?:차가?|길이?)막혀요?',"traffic is {so}bad","traffic is {so}bad",'t'],
 ['기분이?좋았어','I was in {such }a good mood','','t'],['기분이?안좋았어','I was in {such }a bad mood','','t'],
 ['(?:일이?|할일이?)많았어','I had a lot of work','','t'],['회의가?많았어','I had a lot of meetings','','t'],['회의가?길(?:었|어졌)어','the meeting ran long','','t']
];
/* 낱말 배열 w의 앞에서부터 가장 긴 마디를 찾아 영어로. 남은 말은 say(index.html koMixSay)로 다시 본다. pres = usually처럼 늘 하는 일 */
window.KO_PIECE=(function(){
 var CL=window.KO_CLAUSES.map(function(c){return {re:new RegExp('^(?:'+c[0]+')$'),p:c[1],n:c[2]||c[1],k:c[3]}});
 var SO=/^(?:너무|진짜|정말|엄청|되게|완전)$/,VERY=/^(?:너무|진짜|정말|엄청|되게|완전|아주|많이|좀|조금)$/,ME=/^(?:나|나는|난|내가|저|저는|제가)$/,DAY=/^(?:어제|오늘)(?:는|은)?$/;
 return function(w,pres,say){
  /* 운동하고 싶지만 시간이 없어 → I want to work out but I don't have time */
  var bi=w.indexOf('싶지만');if(bi>0&&bi<w.length-1){var l=say(w.slice(0,bi).concat('싶어').join(' '),pres),q=say(w.slice(bi+1).join(' '),pres);if(l&&q&&/^I want to /.test(l.en)&&q.en)return {ko:w.join(' '),en:l.en+' but '+(/^I\b/.test(q.en)?q.en:q.en[0].toLowerCase()+q.en.slice(1)),ex:'',why:'~하고 싶지만 = I want to ~ but',src:'mix'}}
  for(var n=w.length;n;n--){
   if(/고$/.test(w[n-1])&&/^(?:싶|있)/.test(w[n]||''))continue;
   var part=w.slice(0,n),so=part.some(function(x){return SO.test(x)}),c0=part.filter(function(x){return !DAY.test(x)&&!ME.test(x)}),keep=c0.join(''),bare=c0.filter(function(x){return !VERY.test(x)}).join('');
   if(!bare)continue;
   var h=CL.find(function(c){return c.re.test(keep)})||CL.find(function(c){return c.re.test(bare)});if(!h)continue;
   var en=(pres?h.n:h.p).replace(/\{(\w+) ?\}/g,function(m,x){return so?x+' ':''});
   if(part.some(function(x){return /^어제는?$/.test(x)})&&h.k!=='a')en=/ and$/.test(en)?'yesterday '+en:en+' yesterday';
   if(h.k==='b')en='because '+en;
   var rest=w.slice(n).join(' '),why=h.k==='b'?'~해서 = because':/^after I/.test(en)?'~하고 나서 = after':h.k==='w'?(/^if/.test(en)?'~하면 = if':'~하면 = when'):h.k==='c'?'~지만 = but':'이럴 때 쓰는 말이야';
   if(rest){var r=say(rest,pres),e=r?(r.drop?'':r.en):rest;if(e)en+=(h.k==='g'?' and ':/^[tc]$/.test(h.k)?' ':', ')+(/^I\b/.test(e)?e:e[0].toLowerCase()+e.slice(1))}
   return {ko:w.join(' '),en:en,ex:'',why:why,src:'mix',and:h.k==='g'&&!rest,adj:(h.k==='c'||h.k==='t'&&!rest)&&/^(?:it's|I'm|it was|I was) /.test(en)?en.replace(/^(?:it's|I'm|it was|I was) /,''):''}}
  return null}})();
/* v282-r60 (R-031): 막혀서 한국어로 말한 동사·형용사를 문장으로 바꾼다(일찍 자고 싶어 → I want to go to bed early). 모르는 낱말이 하나라도 있으면 null: 뜻이 반만 남는 영어보다 한국어 그대로가 낫다.
   동사 한 줄: 원형 어간, 아/어 꼴, 았/었 꼴, ㄹ 꼴, 영어 원형, 영어 과거. 하다 동사는 이름만 적는다. base = to·will 뒤에 바로 붙는 꼴, adj = was·I'm 뒤에 붙는 꼴 */
window.KO_SAY=(function(){
 var V='자,자,잤,잘,go to bed,went to bed|시켜먹,시켜먹어,시켜먹었,시켜먹을,order,ordered|멍때리,멍때려,멍때렸,멍때릴,zone out,zoned out|일을더주,일을더줘,일을더줬,일을더줄,give me more work,gave me more work|일을많이주,일을많이줘,일을많이줬,일을많이줄,give me a lot of work,gave me a lot of work|오시,오셔,오셨,오실,come,came|가시,가셔,가셨,가실,go,went|일을많이하,일을많이해,일을많이했,일을많이할,work a lot,worked a lot|일많이하,일많이해,일많이했,일많이할,work a lot,worked a lot|밤을새,밤을새워,밤을새웠,밤을샐,stay up all night,stayed up all night|밤새,밤새워,밤새웠,밤샐,stay up all night,stayed up all night|토하,토해,토했,토할,throw up,threw up|넘어지,넘어져,넘어졌,넘어질,fall down,fell down|혼나,혼나,혼났,혼날,get in trouble,got in trouble|먹,먹어,먹었,먹을,eat,ate|마시,마셔,마셨,마실,drink,drank|쉬,쉬어,쉬었,쉴,rest,rested|일어나,일어나,일어났,일어날,get up,got up|가,가,갔,갈,go,went|오,와,왔,올,come,came|보,봐,봤,볼,watch,watched|만나,만나,만났,만날,meet,met|사,사,샀,살,buy,bought|읽,읽어,읽었,읽을,read,read|쓰,써,썼,쓸,write,wrote|듣,들어,들었,들을,listen to,listened to|배우,배워,배웠,배울,learn,learned|놀,놀아,놀았,놀,hang out,hung out|씻,씻어,씻었,씻을,wash up,washed up|걷,걸어,걸었,걸을,walk,walked|타,타,탔,탈,take,took|만들,만들어,만들었,만들,make,made|기다리,기다려,기다렸,기다릴,wait for,waited for|도와주,도와줘,도와줬,도와줄,help,helped|잊어버리,잊어버려,잊어버렸,잊어버릴,forget,forgot|까먹,까먹어,까먹었,까먹을,forget,forgot|잃어버리,잃어버려,잃어버렸,잃어버릴,lose,lost|끝내,끝내,끝냈,끝낼,finish,finished|바꾸,바꿔,바꿨,바꿀,change,changed|찾,찾아,찾았,찾을,find,found|입,입어,입었,입을,wear,wore|떠나,떠나,떠났,떠날,leave,left|내,내,냈,낼,take,took|그만두,그만둬,그만뒀,그만둘,quit,quit|집에있,집에있어,집에있었,집에있을,stay home,stayed home|집에만있,집에만있어,집에만있었,집에만있을,stay home,stayed home|살을빼,살을빼,살을뺐,살을뺄,lose weight,lost weight|살빼,살빼,살뺐,살뺄,lose weight,lost weight|살,살아,살았,살,live,lived|화를내,화를내,화를냈,화를낼,get angry,got angry|늦잠을자,늦잠을자,늦잠을잤,늦잠을잘,sleep in,slept in|늦잠자,늦잠자,늦잠잤,늦잠잘,sleep in,slept in|낮잠을자,낮잠을자,낮잠을잤,낮잠을잘,take a nap,took a nap|낮잠자,낮잠자,낮잠잤,낮잠잘,take a nap,took a nap|살이찌,살이쪄,살이쪘,살이찔,gain weight,gained weight|살찌,살쪄,살쪘,살찔,gain weight,gained weight|살이빠지,살이빠져,살이빠졌,살이빠질,lose weight,lost weight|열심히하,열심히해,열심히했,열심히할,work hard,worked hard|잘하,잘해,잘했,잘할,be good at,was good at|혼자있,혼자있어,혼자있었,혼자있을,be alone,was alone|헤어지,헤어져,헤어졌,헤어질,break up,broke up|싸우,싸워,싸웠,싸울,argue,argued|배달을시키,배달을시켜,배달을시켰,배달을시킬,order delivery,ordered delivery|배달시키,배달시켜,배달시켰,배달시킬,order delivery,ordered delivery|시키,시켜,시켰,시킬,order,ordered|여행가,여행가,여행갔,여행갈,travel,traveled|머리를자르,머리를잘라,머리를잘랐,머리를자를,get a haircut,got a haircut|놓치,놓쳐,놓쳤,놓칠,miss,missed|잠들,잠들어,잠들었,잠들,fall asleep,fell asleep|끊,끊어,끊었,끊을,quit,quit|울,울어,울었,울,cry,cried|배달음식먹,배달음식먹어,배달음식먹었,배달음식먹을,eat delivery food,ate delivery food|배달음식을먹,배달음식을먹어,배달음식을먹었,배달음식을먹을,eat delivery food,ate delivery food|배달시켜먹,배달시켜먹어,배달시켜먹었,배달시켜먹을,order delivery,ordered delivery',
 H='취소:cancel:canceled|예약:book:booked|시작:start:started|준비:prepare:prepared|연습:practice:practiced|운동:work out:worked out|요리:cook:cooked|청소:clean:cleaned|공부:study:studied|일:work:worked|산책:take a walk:took a walk|쇼핑:go shopping:went shopping|운전:drive:drove|출근:go to work:went to work|퇴근:get off work:got off work|야근:work late:worked late|샤워:take a shower:took a shower|빨래:do the laundry:did the laundry|설거지:do the dishes:did the dishes|이사:move:moved|이해:understand:understood|기억:remember:remembered|걱정:worry:worried|포기:give up:gave up|주문:order:ordered|사용:use:used|여행:travel:traveled|결정:decide:decided|결혼:get married:got married|이직:change jobs:changed jobs|퇴사:quit my job:quit my job|다이어트:go on a diet:went on a diet|좋아:like:liked|싫어:dislike:disliked|지각:be late:was late|승진:get promoted:got promoted|외식:eat out:ate out|집중:focus:focused|실수:make a mistake:made a mistake|발표:give a presentation:gave a presentation|재택근무:work from home:worked from home|회의:have a meeting:had a meeting|회식:have a company dinner:had a company dinner|화해:make up:made up|사과:apologize:apologized|소개팅:go on a blind date:went on a blind date|데이트:go on a date:went on a date|등산:go hiking:went hiking|환불:get a refund:got a refund|충전:charge my phone:charged my phone|낮잠:take a nap:took a nap|과식:overeat:overate|과음:drink too much:drank too much|정리:organize:organized|검색:look it up:looked it up|연락:reach out:reached out|추천:recommend:recommended|실패:fail:failed|성공:succeed:succeeded|합격:pass:passed|참석:attend:attended',
 N={비:'the rain',눈:'the snow',결혼식:'a wedding',장례식:'a funeral',돌잔치:'a first birthday party',콘서트:'a concert',축제:'a festival',보고서:'a report',프로젝트:'a project',마감:'a deadline',상사들:'my bosses',신입:'a new employee',면접:'an interview',미팅:'a meeting',출장:'a business trip',정상:'the top',휴가:'a day off',연차:'a day off',반차:'a half day off',계곡:'the valley',선풍기:'a fan',에어컨:'the air conditioner',우산:'an umbrella',할머니:'my grandmother',할아버지:'my grandfather',동생:'my younger sibling',병원:'the doctor',치과:'the dentist',은행:'the bank',마트:'the grocery store',편의점:'the convenience store',약국:'the pharmacy',미용실:'the hair salon',도서관:'the library',헬스장:'the gym',백화점:'the department store',시장:'the market',공항:'the airport',영화관:'the movie theater',식당:'a restaurant',카페:'a café',회사:'work',학교:'school',공원:'the park',바다:'the beach',드라마:'a drama',영화:'a movie',유튜브:'YouTube',넷플릭스:'Netflix',책:'a book',음악:'music',노래:'music',커피:'coffee',물:'water',맥주:'beer',술:'alcohol',밥:'',잠:'',저녁:'dinner',아침:'breakfast',점심:'lunch',빵:'bread',라면:'ramen',치킨:'fried chicken',고기:'meat',약속:'my plans',유럽:'Europe',이탈리아:'Italy',프랑스:'France',스페인:'Spain',영국:'the UK',독일:'Germany',일본:'Japan',미국:'the US',중국:'China',베트남:'Vietnam',태국:'Thailand',대만:'Taiwan',제주도:'Jeju Island',부산:'Busan',서울:'Seoul',한강:'the Han River',회식:'a company dinner',파스타:'pasta',피자:'pizza',떡볶이:'tteokbokki',삼겹살:'pork belly',김치찌개:'kimchi stew',외국인:'foreigners',건강:'health',휴식:'some rest',생일:'my birthday',가을:'fall',봄:'spring',월급:'my paycheck',설거지:'doing the dishes',빨래:'doing the laundry',집안일:'housework',아이들:'my kids',아들:'my son',딸:'my daughter',부모님:'my parents',상사:'my boss',동료들:'my coworkers',친구들:'my friends',여름:'summer',겨울:'winter',회의:'a meeting',발표:'the presentation',일:'my work',숙제:'my homework',시험:'the test',친구:'my friend',남편:'my husband',아내:'my wife',엄마:'my mom',아빠:'my dad',가족:'my family',동료:'my coworker',팀장님:'my boss',남자친구:'my boyfriend',여자친구:'my girlfriend',영어:'English',운동:'working out',공부:'studying',옷:'clothes',신발:'shoes',선물:'a gift',핸드폰:'my phone',휴대폰:'my phone',폰:'my phone',지갑:'my wallet',버스:'the bus',지하철:'the subway',택시:'a taxi',기차:'the train',비행기:'a plane',여행:'the trip',음식:'food',날씨:'the weather',사람:'people',가격:'the price',피아노:'the piano',돈:'money',맛집:'a good restaurant',야식:'a late-night snack',간식:'a snack',택배:'a package',강아지:'my dog',고양이:'my cat',새벽:'dawn',직장인:'an office worker',회사원:'an office worker',배달음식:'delivery food'},
 A='차가워,차가웠,cold|뜨거워,뜨거웠,hot|따뜻해,따뜻했,warm|아름다워,아름다웠,beautiful|아까워,아까웠,a waste|웃겨,웃겼,funny|재밌어,재밌었,fun|재미있어,재미있었,fun|맛있어,맛있었,delicious|비싸,비쌌,expensive|어려워,어려웠,difficult|쉬워,쉬웠,easy|힘들어,힘들었,hard|예뻐,예뻤,pretty|좋아,좋았,good|무서워,무서웠,scary|지루해,지루했,boring|길어,길었,long|시끄러워,시끄러웠,loud|편해,편했,comfortable|불편해,불편했,uncomfortable|복잡해,복잡했,complicated|중요해,중요했,important|매워,매웠,spicy|조용해,조용했,quiet|친절해,친절했,kind|추워,추웠,cold|더워,더웠,hot|슬퍼,슬펐,sad|귀찮아,귀찮았,annoying|감동적이야,감동적이었,touching|사람이많아,사람이많았,crowded|사람이너무많아,사람이너무많았,so crowded|붐벼,붐볐,crowded|지저분해,지저분했,messy|깨끗해,깨끗했,clean|가까워,가까웠,close|멀어,멀었,far|신선해,신선했,fresh|맛없어,맛없었,bad|무거워,무거웠,heavy|달아,달았,sweet|짜,짰,salty|어두워,어두웠,dark|미끄러워,미끄러웠,slippery|부드러워,부드러웠,soft|귀여워,귀여웠,cute|멋있어,멋있었,cool|멋져,멋졌,cool|부끄러워,부끄러웠,embarrassing|위험해,위험했,dangerous|취소돼,취소됐,canceled|취소되,취소됐,canceled|미뤄져,미뤄졌,postponed|연기돼,연기됐,postponed|고장나,고장났,broken|느려,느렸,slow|빨라,빨랐,fast|신기해,신기했,amazing|간단해,간단했,simple|완벽해,완벽했,perfect|충격적이야,충격적이었,shocking|처음이야,처음이었,my first time',
 F='짜증나,짜증났,annoyed|피곤해,피곤했,tired|행복해,행복했,happy|배고파,배고팠,hungry|졸려,졸렸,sleepy|심심해,심심했,bored|긴장돼,긴장됐,nervous|긴장해,긴장했,nervous|답답해,답답했,frustrated|속상해,속상했,upset|아파,아팠,sick|바빠,바빴,busy|신나,신났,excited|외로워,외로웠,lonely|우울해,우울했,down|뿌듯해,뿌듯했,proud|놀라,놀랐,surprised|슬퍼,슬펐,sad|무서워,무서웠,scared|스트레스받아,스트레스받았,stressed|스트레스를받아,스트레스를받았,stressed|감기걸려,감기걸렸,sick with a cold|감기에걸려,감기에걸렸,sick with a cold|지쳐,지쳤,exhausted|스트레스를많이받아,스트레스를많이받았,really stressed|스트레스많이받아,스트레스많이받았,really stressed|화나,화났,angry|화가나,화가났,angry|배가고파,배가고팠,hungry|배가불러,배가불렀,full|배불러,배불렀,full|걱정돼,걱정됐,worried|걱정이돼,걱정이됐,worried|스트레스가풀려,스트레스가풀렸,less stressed|스트레스풀려,스트레스풀렸,less stressed|배터리가없어,배터리가없었,out of battery|실망해,실망했,disappointed|실망이야,실망이었,disappointed|억울해,억울했,upset|당황해,당황했,flustered|당황스러워,당황스러웠,flustered|불안해,불안했,anxious|번아웃이야,번아웃이었,burned out|번아웃이와,번아웃이왔,burned out|정신없어,정신없었,super busy|정신이없어,정신이없었,super busy|서운해,서운했,hurt|설레,설렜,excited|감동받아,감동받았,touched|창피해,창피했,embarrassed|후회돼,후회됐,regretful|기대돼,기대됐,excited|열이나,열이났,sick with a fever|열나,열났,sick with a fever',
 ADV={일찍:'early',늦게:'late',다시:'again',같이:'together',함께:'together',혼자:'alone',많이:'a lot',조금:'a little',빨리:'quickly',열심히:'hard',푹:'well',잘:'well',하루종일:'all day',오래:'for a long time',매일:'every day',자주:'often',제일:'the most',가장:'the most'},
 T={어제는:'yesterday',오늘은:'today',주말에는:'on weekends',평일에는:'on weekdays',아침에는:'in the morning',저녁에는:'in the evening',밤에는:'at night',요즘:'these days',요즘은:'these days',오늘:'today',어제:'yesterday',내일:'tomorrow',지금:'now',나중에:'later',주말에:'this weekend',아침에:'in the morning',점심에:'at lunch',저녁에:'in the evening',밤에:'at night',다음주에:'next week',내년에:'next year'},
 FIX={돈이필요해:'I need money',시간이필요해:'I need time',휴식이필요해:'I need some rest',쉬는시간이필요해:'I need a break',이번주말에:'this weekend',이번주말에는:'this weekend',이번주에:'this week',이번주에는:'this week',지난주말에:'last weekend',지난주말에는:'last weekend',지난주에:'last week',지난주에는:'last week',작년에:'last year',주말마다:'every weekend',영어를더잘하고싶어:'I want to be better at English',영어더잘하고싶어:'I want to be better at English',번아웃인것같아:"I'm burned out",번아웃온것같아:"I'm burned out",번아웃이온것같아:"I'm burned out",아무것도안하고싶어:"I don't want to do anything",아무것도하고싶지않아:"I don't want to do anything",아무것도안하고싶었어:"I didn't want to do anything",아무것도못했어:"I couldn't do anything",아무것도안했어:"I didn't do anything",시켜먹었어:'I ordered delivery',친구결혼식:"my friend's wedding",산정상:'the top of the mountain',감기걸린것같아:'I think I have a cold',잠이안와:"I can't fall asleep",잠이안와서:"because I couldn't fall asleep",잠이안왔어:"I couldn't fall asleep",배가아파:'I have a stomachache',배가아팠어:'I had a stomachache',머리가아파:'I have a headache',머리가아팠어:'I had a headache',직장인이야:"I'm an office worker",직장인이에요:"I'm an office worker",회사원이야:"I'm an office worker",회사원이에요:"I'm an office worker",다이어트중이야:"I'm on a diet",혼자있는시간:'time alone',세계여행:'traveling around the world',월급이오르면좋겠어:'I hope I get a raise',날씨가좋으면좋겠어:'I hope the weather is nice',새로운사람을만날수있어:'I can meet new people',새로운사람을만나고싶어:'I want to meet new people',돈을너무많이써:'I spend too much money',돈을너무많이썼어:'I spent too much money',배달음식시켜먹었어:'I ordered delivery',배달음식을시켜먹었어:'I ordered delivery',아직안정했어:"I haven't decided yet",아직못정했어:"I haven't decided yet",어떻게말해야할지모르겠어:"I don't know how to put it",뭐라고말해야할지모르겠어:"I don't know what to say",어떻게해야할지모르겠어:"I don't know what to do",지하철로:'by subway',버스로:'by bus',택시로:'by taxi',기차로:'by train',비행기로:'by plane',걸어서:'on foot',커피한잔:'a cup of coffee',물한잔:'a glass of water',맥주한잔:'a beer',월급이적어:'my pay is low',집중이안돼:"I can't focus",집중이안됐어:"I couldn't focus",아직잘못해:"I'm still not good at it",잘못해:"I'm not good at it",못가:"I can't go",못와:"I can't come",못자:"I can't sleep",못봐:"I can't see it",못사:"I can't buy it",안가:"I don't go",안자:"I don't sleep",그게다야:"that's it",그게전부야:"that's all",잘모르겠어:"I'm not sure",모르겠어:"I'm not sure",기억이안나:"I don't remember",기억안나:"I don't remember",말이안나와:"I can't find the words",시간이없어:"I don't have time",시간이없었어:"I didn't have time"},
 M=new Map(),X=new Map();
 function put(d,a,p,l,b,q,h){var o=function(k,m){if(k.length>1&&!M.has(k))M.set(k,{v:h||d,b:b,p:q,m:m})};
  ['','어','다','어요'].forEach(function(e){o(d+'고싶'+(e||'음'),'I want to')});['었어','었다','었어요'].forEach(function(e){o(d+'고싶'+e,'I wanted to')});
  [['싫어',"I don't want to"],['싫다',"I don't want to"],['싫었어',"I didn't want to"]].forEach(function(e){o(d+'기'+e[0],e[1])});
  ['해','돼','해요','돼요','한다','된다'].forEach(function(e){o(a+'야'+e,'I have to')});['했어','됐어','했다','했어요'].forEach(function(e){o(a+'야'+e,'I had to')});
  ['거야','거예요','거에요','꺼야','거다','게','게요'].forEach(function(e){o(l+e,'I will')});['했어','했다','했어요'].forEach(function(e){o(d+'기로'+e,'I decided to')});
  [['있어','I can'],['있어요','I can'],['없어',"I can't"],['없어요',"I can't"],['있었어','I could'],['없었어',"I couldn't"]].forEach(function(e){o(l+'수'+e[0],e[1])});
  ['','어요','다'].forEach(function(e){['면','으면'].forEach(function(f){o(d+f+'좋겠'+(e||'어'),'I hope I can')})});
  ['어','어요','다','는데'].forEach(function(e){o(d+'고있'+e,'ing');o(d+'고있었'+e,'inged')});
  ['어','다','어요'].forEach(function(e){o(p+e,'past')});o(a+'요','pres');o(a,'pres');
  ['거','것','걸','게'].forEach(function(e){o(d+'는'+e,'ger')});
  ['어','다','어요'].forEach(function(e){o(d+'지않았'+e,'no');o(d+'지못했'+e,'cant')})}
 V.split('|').forEach(function(x){var c=x.split(',');put(c[0],c[1],c[2],c[3],c[4],c[5])});
 H.split('|').forEach(function(x){var c=x.split(':');['','을','를'].forEach(function(j){put(c[0]+j+'하',c[0]+j+'해',c[0]+j+'했',c[0]+j+'할',c[1],c[2],c[0])})});
 [[A,0],[F,1]].forEach(function(y){y[0].split('|').forEach(function(x){var c=x.split(','),k=function(s,past,bec){(X.get(s)||X.set(s,{}).get(s))[y[1]?'f':'a']={en:c[2],past:past,bec:bec}};k(c[0],0,0);k(c[0]+'요',0,0);k(c[0]+'서',1,1);['어','다','어요'].forEach(function(e){k(c[1]+e,1,0)})})});
 var has=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)},ME=/^(?:나|나는|난|내가|저|저는|제가)$/,SO=/^(?:너무|진짜|정말|엄청|되게|완전)$/,JOSA=/(?:이랑|에서|에게|한테|하고|을|를|이|가|은|는|랑|와|과|에|도)$/;
 /* 꾸미는 말 + 이름(매운 음식 → spicy food). 이름 앞 a/an은 다시 고른다 */
 var AT={매운:'spicy',맛있는:'delicious',예쁜:'pretty',좋은:'good',새로운:'new',새:'new',큰:'big',작은:'small',비싼:'expensive',싼:'cheap',따뜻한:'warm',차가운:'cold',시원한:'cool',조용한:'quiet',친한:'close',중요한:'important',재밌는:'fun',재미있는:'fun',건강한:'healthy',단:'sweet',짠:'salty'};
 function noun(t){if(has(N,t))return {n:t,j:''};var m=JOSA.exec(t);if(m){var s=t.slice(0,-m[0].length);if(has(N,s))return {n:s,j:m[0]}}return null}
 var HOB={사진:'taking pictures',사진찍:'taking pictures',요리:'cooking',등산:'hiking',독서:'reading',책읽:'reading',운동:'working out',여행:'traveling',영화:'watching movies',영화보:'watching movies',영화감상:'watching movies',음악듣:'listening to music',음악감상:'listening to music',게임:'playing games',산책:'taking walks',그림그리:'drawing',수영:'swimming',요가:'yoga',쇼핑:'shopping',캠핑:'camping',달리:'running',러닝:'running',낚시:'fishing',골프:'golf',드라마보:'watching dramas',노래부르:'singing'};
 function ing(b){return b.replace(/^\w+/,function(x){return /^(?:get|quit)$/.test(x)?x+x.slice(-1)+'ing':/[^eo]e$/.test(x)&&x!=='be'?x.slice(0,-1)+'ing':x+'ing'})}
 return function(w,pres){
  var all=w.join(''),hb=/^(?:제|내|나의|저의)?취미(?:는|가)?([가-힣]+?)(?:하기|기)?(?:예요|에요|이에요|입니다|이야|야|이다|다)?$/.exec(all);if(hb&&has(HOB,hb[1]))return {en:'my hobby is '+HOB[hb[1]],ex:'',why:'취미는 my hobby is + -ing',src:'mix',verb:1};
  if(/^(?:독서|등산|캠핑|러닝|낚시)$/.test(all))return {en:HOB[all],ex:'',why:'취미를 말할 때는 -ing',src:'mix',noun:1};
  var fv=/^(?:내가|제가)?(?:제일|가장)좋아하는([가-힣]+)$/.exec(all);if(fv&&has(N,fv[1])&&N[fv[1]])return {en:'my favorite '+N[fv[1]].replace(/^(?:the|a|an|my) /,''),ex:'',why:'제일 좋아하는 = favorite',src:'mix',noun:true};
  if(w.length>1&&ME.test(w[0])&&has(FIX,w.slice(1).join('')))all=w.slice(1).join('');
  if(has(FIX,all))return {en:FIX[all],ex:'',why:'이럴 때 쓰는 말이야',src:'mix'};
  if(w.length===2&&has(AT,w[0])){var z=noun(w[1]);if(z&&N[z.n]&&/^(?:을|를|)$/.test(z.j)){var nn=AT[w[0]]+' '+N[z.n].replace(/^(?:the|a|an|my) /,'');return {en:/^an? /.test(N[z.n])||/^(?:dinner|lunch|breakfast)$/.test(N[z.n])?(/^[aeiou]/.test(nn)?'an ':'a ')+nn:/^(?:the|my) /.test(N[z.n])?N[z.n].split(' ')[0]+' '+nn:nn,ex:'',why:'이럴 때 쓰는 말이야',src:'mix',noun:true}}}
  if(w.length===2&&w[1]==='때문에'){var bo=noun(w[0]);if(bo&&!bo.j&&N[bo.n])return {en:'because of '+N[bo.n],ex:'',why:'~ 때문에 = because of',src:'mix'}}
  if(w.length===2&&w[0]==='이'){var th=noun(w[1]);if(th&&N[th.n]&&/^(?:을|를|)$/.test(th.j)&&!/s$|people/.test(N[th.n]))return {en:'this '+N[th.n].replace(/^(?:the|a|an|my|some) /,''),ex:'',why:'이럴 때 쓰는 말이야',src:'mix',noun:true}}
  if(w.length===1){var o=noun(w[0]);if(o&&N[o.n]&&!/^(?:이|가|은|는)$/.test(o.j)&&!X.has(w[0])&&!M.has(w[0]))return {en:(o.j==='에서'?'at ':/랑|하고|와|과/.test(o.j)?'with ':'')+N[o.n],ex:'',why:'이럴 때 쓰는 말이야',src:'mix',noun:true}}
  var out=function(en,x){x.en=en;x.ex='';x.why=x.why||'이럴 때 쓰는 말이야';x.src='mix';return x},i,t;
  for(var n=Math.min(3,w.length);n;n--){var tail=w.slice(-n).join(''),head=w.slice(0,-n),v=M.get(tail),x=X.get(tail);
   if(x){var so='',sub='',bad=0,time='',a;
    head.forEach(function(t){var q;if(ME.test(t)||/^(?:그|이|좀)$/.test(t))return;if(SO.test(t))so='so ';else if(t==='조금')so='a little ';else if(t==='아직')so='still ';else if(/^(?:제일|가장)$/.test(t)&&x.a&&x.a.en==='important')so='the most ';else if(has(T,t))time=' '+T[t];else if((q=noun(t))&&q.j==='에서'&&/^(?:far|close)$/.test((x.a||x.f).en)&&N[q.n])time=((x.a||x.f).en==='far'?' from ':' to ')+N[q.n];else if(q&&/^(?:이|가|은|는|도)?$/.test(q.j)&&N[q.n]&&!sub)sub=(/^(?:[A-Z]|health|money|doing |working |studying|housework|foreigners|people|summer|winter|fall|spring)/.test(N[q.n])?'':'the ')+N[q.n].replace(/^(?:the|a|an) /,'');else bad=1});
    if(bad)continue;sub=sub.replace(/^the my /,'my ');a=sub||!x.f?x.a:x.f;if(!a)continue;
    var pa=a.past&&!(a.bec&&pres),be=sub?sub+(/^(?!doing )(?:.*s|people)$/.test(sub)&&sub!=='the business'?(pa?' were ':' are '):(pa?' was ':' is ')):x.f?(pa?'I was ':"I'm "):(pa?'it was ':"it's ");
    if(so==='the most ')time=' thing'+time;
    return out((a.bec?'because ':'')+be+so+a.en+time,{adj:a.bec||sub?'':so+a.en+time,why:a.bec?'~해서 = because':''})}
   if(!v)continue;
   var obj='',to='',wi='',ad='',ti='',neg='',jn='',no=0,sl=0;
   for(i=0;i<head.length&&!no;i++){t=head[i];
    if(ME.test(t)||t==='좀'||t==='꼭')continue;if(t==='안'||t==='못'){neg=t;continue}if(t==='그냥'){jn='just ';continue}if(t==='보통'){jn='usually ';continue}if(SO.test(t)){jn='really ';continue}
    if(has(T,t)){ti+=' '+T[t];continue}if(t==='다음'&&/^주(?:에|부터)?$/.test(head[i+1]||'')){ti+=' next week';i++;continue}if(/^(?:이번|지난)$/.test(t)&&/^주(?:말)?(?:에|에는)?$/.test(head[i+1]||'')){ti+=(t==='이번'?' this ':' last ')+(/말/.test(head[i+1])?'weekend':'week');i++;continue}if(t==='하루'&&head[i+1]==='종일'){ti+=' all day';i++;continue}
    if(has(ADV,t)){ad+=' '+ADV[t];continue}
    if(/^집(?:에|으로)$/.test(t)&&/^[가오]$/.test(v.v)){to=' home';continue}
    if(t==='집에서'){to+=' at home';continue}
    var q=noun(t);if(!q){no=1;break}
    if(q.n==='잠'&&v.v==='자'){sl=1;continue}
    if(/^(?:을|를|)$/.test(q.j)&&!obj&&!/^[가오자쉬놀]$/.test(v.v)&&(q.n!=='밥'||v.v==='먹')){obj=N[q.n]?' '+N[q.n]:'';continue}
    if(q.j==='에'&&/^[가오]$/.test(v.v)&&!to){to=' to '+N[q.n];continue}
    if(q.j==='에'&&v.v==='살'&&!to){to=' in '+N[q.n];continue}
    if(q.j==='에서'){to+=' at '+N[q.n];continue}
    if(/^(?:이랑|랑|하고|와|과)$/.test(q.j)){wi=' with '+N[q.n];continue}
    no=1}
   if(no)continue;
   if(/ (?:to|for|at)$/.test(v.b)&&v.v!=='자'&&!obj)continue;if(v.b==='work hard'&&obj||/^(?:시키|시켜먹|놓치)$/.test(v.v)&&!obj||/^be /.test(v.b)&&neg)continue; // listen to ___ 처럼 뒤가 비면 만들지 않는다
   var b=v.b,p=v.p;if(v.v==='보'&&/^ my /.test(obj)){b='see';p='saw'}if(sl||v.v==='자'&&/^ (?:well|a lot)/.test(ad)){b='sleep';p='slept'}
   if(b==='prepare'&&obj){b='prepare for';p='prepared for'}if(/^ing/.test(v.m)&&b==='go to bed')b='sleep';
   var r=obj+to+wi+ad+ti,B=jn+b+r,m=v.m,en,why='';
   if(m==='ger'){if(neg)continue;return out(jn+ing(b)+obj+to+wi+ad+ti,{verb:1,why:'~하는 것 = -ing'})}
   if(/^ing/.test(m)){if(neg)continue;return out((m==='ing'?"I'm ":'I was ')+jn+ing(b)+r,{verb:1,past:m==='inged',adj:jn+ing(b)+r,why:'~하고 있어 = be + -ing'})}
   if(m==='no'||m==='cant'){en=(m==='no'?"I didn't ":"I couldn't ")+B}
   else if(neg){if(m==='past')en=(neg==='안'?"I didn't ":"I couldn't ")+B;else if(m==='pres')en=(neg==='안'?"I don't ":"I can't ")+B;else if(neg==='안'&&m==='I want to')en="I don't want to "+B;else if(neg==='안'&&m==='I will')en="I won't "+B;else continue}
   else{en=m==='past'?'I '+jn+p+r:m==='pres'?'I '+B:m+' '+B;if(m==='pres'&&/^be /.test(b))en="I'm "+jn+b.slice(3)+r;if(jn==='just '&&m==='I want to')en='I just want to '+b+r;if(jn==='really '&&/^I want/.test(m))en=m.replace('I ','I really ')+' '+b+r;why=m==='I want to'?'want to + 동사 = ~하고 싶다':m==='I have to'?'have to + 동사 = ~해야 해':m==='I will'?'will + 동사 = ~할 거야':''}
   return out(en,{verb:1,past:m==='past'||m==='no'||m==='cant'||m==='I could'||m==="I couldn't",base:neg||m==='no'||m==='cant'||/n't /.test(m)?'':B,why:why})}
  return null}})();
