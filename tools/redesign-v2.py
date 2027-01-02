#!/usr/bin/env python3
"""리디자인 v2 적용 도구. main의 새 index.html에 다시 돌려도 결과가 같다.

    git checkout main -- index.html && python3 tools/redesign-v2.py

하는 일: 코발트 계열 색 → 잉크·핑크, 글꼴 이름 → Lexend, 그림 경로 → assets/v2, redesign.css·redesign.js 연결.
화면 배치와 새 모양은 redesign.css, 새 요소는 redesign.js에 있다.
"""
import re, colorsys, pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'index.html'
s = P.read_text()
s = re.sub(r'(\.(?:js|css))\?v=[\w-]+"', r'\1"', s)
KEEP = {'#A5D8FF', '#BFE6FF', '#BFDBFE', '#8FB6F0', '#6A9BE8', '#D9ECFB', '#DCEAF6', '#DDEBF6', '#E7F5FF', '#EAF3FA',
        '#1D5A86', '#2C6187', '#113A5C', '#3F78DA', '#C4B2FF', '#3B2F7A', '#F0ECFF', '#F3EFFF', '#7A5AF8', '#4C33C7', '#9EA4E2'}

def hexmap(m):
    h = m.group(0); u = h.upper()
    if u in KEEP: return h
    r, g, b = [int(u[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    H, L, S = colorsys.rgb_to_hls(r, g, b); H *= 360
    if not (214 <= H <= 252) or S < .35: return h
    if L < .22: return h            # 이미 잉크에 가까운 색
    if L < .7: return '#111827'     # 진한 파랑 → 잉크
    if L < .93: return '#F0B3BC'    # 옅은 파랑 선 → 핑크 선
    return '#FBE4E6'                # 아주 옅은 파랑 바탕 → 핑크 바탕

s = re.sub(r'#[0-9a-fA-F]{6}\b', hexmap, s)
s = re.sub(r'%23(1E54FF|1A39B8|1644EB|1440D8|3D6BFF|1E4EE8|2453D6)', '%23111827', s, flags=re.I)

def rgba(m):
    r, g, b = [int(x) for x in m.group(1, 2, 3)]
    H, L, S = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if 214 <= H * 360 <= 252 and S > .5 and .3 < L < .75: return 'rgba(17,24,39,'
    return m.group(0)
s = re.sub(r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,', rgba, s)

s = re.sub(r'@font-face\s*\{[^}]*unbounded[^}]*\}', '', s, flags=re.I)
# 글꼴: 라틴은 Lexend, 한글은 Pretendard
for a in ('Plus Jakarta Sans', 'Unbounded', 'Archivo'):
    s = s.replace(f'"{a}"', '"Lexend"').replace(f"'{a}'", "'Lexend'")
s = s.replace("font-variation-settings:'wdth' 78;", '').replace("font-variation-settings:'wdth' 90;", '')
s = re.sub(r'font-family:Unbounded,Plus Jakarta Sans', 'font-family:Lexend', s)
s = re.sub(r'(font-family:|,\s*)Pretendard,system-ui', lambda m: m.group(1) + ('Lexend,' if m.group(1).startswith('font') else '') + 'Pretendard,system-ui', s)
s = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2\?family=(Plus\+Jakarta|Inter|Archivo)[^>]*>\n', '', s)

# 그림
s = re.sub(r"const EVA_SRC=\[[^\]]*\]", "const EVA_SRC=['assets/v2/toki1.webp','assets/v2/toki2.webp','assets/v2/toki3.webp','assets/v2/toki4.webp']", s)
s = s.replace('src="assets/rabbit/eva-1.webp"', 'src="assets/v2/toki1.webp"').replace('assets/rabbit/seereal.png', 'assets/v2/seereal.webp')

s = s.replace('파란색으로 한눈에', '형광펜으로 한눈에').replace('파란색 = 바뀐 부분', '형광펜 = 바뀐 부분').replace('파란색 표시한 곳', '형광펜 칠한 곳').replace('파란색으로', '형광펜으로')

s = re.sub(r'assets/rabbit/eva-([1-4])(-face)?\.webp', r'assets/v2/toki\1.webp', s)
s = s.replace('TalkyGrow Daily</span>', 'TalkyGrow</span>')
# 인스타 스토리 카드
s = re.sub(r"BLUE='#111827',CREAM='#FAF5E8',LIME='#D7F75B',WHITE='#FFFFFF'", "BLUE='#F7CBD0',CREAM='#BFE0D3',LIME='#C4F075',WHITE='#FFFDF6'", s)
s = s.replace("x.fillStyle=BLUE;spacedText(x,isSeeReal(s)", "x.fillStyle=INK;spacedText(x,isSeeReal(s)")
s = s.replace("x.fillStyle='rgba(255,255,255,.86)';x.fillText(dateTxt", "x.fillStyle=INK;x.fillText(dateTxt")
s = s.replace("const label='TalkyGrow Daily',tw=x.measureText(label)", "const label='TalkyGrow',tw=x.measureText(label)").replace("x.fillStyle=INK;x.fillText(' Daily',tx0+tkW+gw,ty);", "")

s = s.replace("loadImg('assets/brand/icon-carrot-eq.png')", "loadImg('assets/v2/toki1.webp')")

s = s.replace("createTextNode('TalkyGrow Daily')", "createTextNode('TalkyGrow')")

# 예전 종이공예 토끼 걷어내기
s = re.sub(r'<svg id="bunny-rig".*?</svg>', '', s, flags=re.S)
s = '\n'.join(l for l in s.split('\n') if '#bunny-rig' not in l and not re.match(r'\s*@keyframes rig', l))
s = s.replace('assets/rabbit/base-open.webp', 'assets/v2/full1.webp').replace('assets/rabbit/base-listen.webp', 'assets/v2/full1.webp').replace('assets/rabbit/base.webp', 'assets/v2/full1.webp')
s = s.replace('assets/rabbit/eva-giggle.webp', 'assets/v2/full4.webp').replace('url(assets/rabbit/run-sheet.webp)', 'none')
s = re.sub(r'assets/garden/corner-talky-(carrot2?|cheer)\.webp', 'assets/v2/full4.webp', s).replace('assets/garden/corner-talky-trophy.webp', 'assets/v2/full1.webp')
s = re.sub(r'/\* 로고: logo-full에서.*?\*/\n', '', s)
s = s.replace('assets/rabbit/face/', 'face/').replace('assets/garden/corner-talky-{carrot,carrot2,cheer}.webp', 'assets/v2/full*.webp')
s = re.sub(r'\s*<img class="gexbg"[^>]*>', '', s)
for a, b in (('part-sprout', 'plant-sprout'), ('part-growing', 'plant-growing'), ('part-carrot', 'plant-carrot')):
    s = s.replace(f'assets/garden/{a}.webp', f'assets/v2/{b}.svg')
s = re.sub(r'<link rel="preload" as="image" href="assets/v2/toki[234]\.webp">\n', '', s)
s = s.replace('종이공예 흰 토끼 이미지', '토키 이미지').replace('종이공예 그림', '그림').replace('종이공예 토끼', '토키')
# 새로 그리는 중인 코스튬은 샵 목록과 도감에서 빼고(가진 것은 남긴다) 안내 카드 하나로
s = s.replace("COSTUMES().filter(c=>!c.group&&vis(c))", "COSTUMES().filter(c=>!c.soon&&!c.group&&vis(c))").replace("COSTUMES().filter(c=>c.group==='sport'&&vis(c))", "COSTUMES().filter(c=>!c.soon&&c.group==='sport'&&vis(c))")
def one(a, b):
    """index.html에 아직 안 바꾼 자리가 있으면 바꾼다. 둘 다 없으면 main이 바뀐 것이니 멈춘다"""
    global s
    if b in s:
        return
    assert a in s, 'main이 바뀌어 찾을 수 없음: ' + a[:80]
    s = s.replace(a, b, 1)
one(" // v248 (Q-066): 그림 준비 중인 꾸미기 아이템", " if(window.TGV2&&window.TGV2.cosSoon&&COSTUMES().some(c=>c.soon))sec.append(window.TGV2.cosSoon(COSTUMES().filter(c=>c.soon&&ownsSet(c)).map(c=>c.name)));\n // v248 (Q-066): 그림 준비 중인 꾸미기 아이템")
# 새 토키 옷(costumes.js의 v2): 토키 위에 같은 틀의 그림을 겹친다
# 듣기 아이콘: 라디오 대신 토끼 귀와 소리 막대 (은진님 B안)
s = re.sub(r'<symbol id="radio".*?</symbol>', '<symbol id="radio" viewBox="0 0 48 48"><g stroke="#111827" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 31C6 21 5 5 12 4C19 4 21 18 21 30" fill="#FFFDF6"/><path d="M27 30C27 18 29 9 35 8.500C42 8.500 46 13 45 18C44.500 21.500 40 21 37.500 18.500C37 23 36 27 35 31" fill="#FFFDF6"/><path d="M12 38v4M18 35.500v9M24 37.500v5M30 35v10M36 38v4" fill="none"/></g><path d="M12.600 25C10 18 9.600 10.500 12.300 10C15.500 10 16.500 19 16.500 25ZM29.500 26C30 19 31.500 14.500 34 14C35 18 34 22 32.500 26Z" fill="#F7A9B3"/></symbol>', s, flags=re.S)
s = re.sub(r'오늘 내 시리얼로그를 먼저 올리면 멤버들 시리얼로그가 열려!?', '내 시리얼로그를 올리면 바로 열려', s)
s = s.replace('whip-vivid.png', 'carrot-ghost.png')  # 말하지 않은 날: 채찍 대신 당근 그림자 (은진님 확정)
# 불꽃 아이콘: 빨강 → 주황 → 노랑 세 겹
s = re.sub(r'<symbol id="tgi-flame".*?</symbol>', '<symbol id="tgi-flame" viewBox="0 0 24 24"><path d="M13 .8c.7 4 7.200 6.600 7.200 13.200A8.200 8.200 0 0 1 12 22.800a8.200 8.200 0 0 1-8.200-8.300c0-3.300 1.700-5.500 3.300-7.200.3 1.700.9 2.700 1.900 3.300C8.800 7 10 3.300 13 .8z" fill="#F2371F"/><path d="M12.700 7c.6 3 4.700 4.500 4.700 8.900a5.400 5.400 0 0 1-10.800.1c0-2.200 1.100-3.500 2.100-4.600.3 1.200.9 1.800 1.700 2.200-.1-2.500.7-4.800 2.300-6.600z" fill="#FF8A1F"/><path d="M12.300 13.200c.8 1.500 2.500 2.300 2.500 4.500a2.800 2.800 0 0 1-5.600 0c0-1.300.7-2 1.300-2.700.3.600.6.900 1.100 1 0-1 .2-2 .7-2.800z" fill="#FFE34D"/></symbol>', s, flags=re.S)
# 홈 스터디 보드는 redesign.js의 study()가 그린다
one("function toggleHomeChk(force){\n", "function toggleHomeChk(force){\n if(window.TGV2&&window.TGV2.study){window.TGV2.study(force);return}\n")
one("const PSLOT={hat:'hat',outfit:'outfit',prop:'hand'},PART_NM={hat:'모자',outfit:'옷',prop:'소품'};", "const PSLOT={hat:'hat',glasses:'glasses',outfit:'outfit',bag:'bag',badge:'badge',shoes:'shoes',prop:'hand'},PART_NM={hat:'모자',glasses:'안경',outfit:'옷',bag:'가방',badge:'사원증',shoes:'신발',prop:'소품'};")
one("forEach(c=>['hat','outfit','prop'].forEach(k=>", "forEach(c=>['hat','glasses','outfit','bag','badge','shoes','prop'].forEach(k=>")
one("reduce((a,p)=>a+p.price,0)*.9);", "reduce((a,p)=>a+p.price,0)*(setParts(c).length>1?.9:1)); // 하나뿐인 것은 할인 없음")
one("if(gl)wear+=im(A.glasses,gl);", "if(gl)wear+=im(gl.v2?V2FRAME:A.glasses,gl,gl.v2?'v2p':'');")
one("const partOf=id=>id&&PARTS.find(p=>p.id===id);", "const cosCol=c=>{const v=(st.shop.colors||{})[c.id];return c.colors&&c.colors.includes(v)?v:(c.colors||[])[0]};\nPARTS.forEach(p=>{if(p.set.v2)Object.defineProperty(p,'file',{get:()=>`assets/v2/cos/${p.set.v2}-${p.kind}${p.one?'':'-'+cosCol(p.colors?p:p.set)}.webp`})});\nconst V2FRAME={x:50,y:50.35,size:105.386};\nconst partOf=id=>id&&PARTS.find(p=>p.id===id);")
one("const cos=costumeOf(costume)||(op&&!op.ready?op.set:null),body=!cos&&op&&op.ready?op:null;", "const cos=costumeOf(costume)||(op&&!op.ready?op.set:null),body=!cos&&op&&op.ready&&!op.set.v2?op:null;")
one("if(!cos){const w=sl=>{const pp=partOf(outfit[sl]);if(pp)return pp.ready?{img:pp.file,", "if(!cos){const bg2=partOf(outfit.bag);if(bg2)wear+=im(V2FRAME,{img:bg2.file},'v2p');const sh=partOf(outfit.shoes),lg=op&&op.long,shd=()=>{if(sh)wear+=im(V2FRAME,{img:sh.file},'v2p')};if(lg)shd();if(op&&op.set.v2)wear+=im(V2FRAME,{img:op.file},'v2p');if(!lg)shd();if(bg2)wear+=im(V2FRAME,{img:bg2.file.replace('.webp','-strap.webp')},'v2p');const bd=partOf(outfit.badge);if(bd)wear+=im(V2FRAME,{img:bd.file},'v2p');const w=sl=>{const pp=partOf(outfit[sl]);if(pp)return pp.ready?{v2:pp.set.v2,img:pp.file,")
one("if(h)wear+=im(A.hat,h);if(hd)wear+=im(A.hand,hd)}", "if(h)wear+=im(h.v2?V2FRAME:A.hat,h,h.v2?'v2p':'');if(hd)wear+=im(hd.v2?V2FRAME:A.hand,hd,hd.v2?'v2p':'')}")
one("(RABBIT_EARS[ears]||(plain?'assets/v2/full1.webp':RABBIT_IMG))", "(RABBIT_EARS[ears]||(plain||wear.includes('v2p')?'assets/v2/full1.webp':RABBIT_IMG))")
one("const filter=cos||body?'':S.gold?GOLD:", "const filter=cos||body?'':S.gold&&!(op&&op.set.v2)?GOLD:")
one("const nm=x=>x.set?`", "const nm=x=>x.set&&x.set.v2?x.name:x.set?`")
one(" const locked=lv<SHOP_LV&&!ownedOnly;", " if(window.TGV2&&window.TGV2.shopInfo)window.TGV2.shopInfo(info);\n const locked=lv<SHOP_LV&&!ownedOnly;")
one("ears=null,eva=false,plain=false}={}){", "ears=null,eva=false,plain=false,eyes=false}={}){")
one("</span></span>`:`<img src=\"${cos?cos.file", "</span></span>`:eyes&&!cos&&!body&&!ears?`<span class=\"eva-pair tky-pair toki-fit\"${filter?` style=\"filter:${filter}\"`:''}><span class=\"tky-breathe\"><img class=\"tky-base\" src=\"assets/rabbit/talky-a-base.webp\" alt=\"\">${tkyEye('l')}${tkyEye('r')}<img class=\"tky-ring\" src=\"assets/rabbit/talky-a-ring.webp\" alt=\"\"></span></span>`:`<img src=\"${cos?cos.file")
one("rabbitView({level:si,outfit:eq,badge:true,still:false,scene:false,plain:true})", "rabbitView({level:si,outfit:eq,badge:true,still:false,scene:false,plain:true,eyes:true})")
one("[['costume','코스튬'],['pet','펫'],['seat','방석'],['bg','배경'],['fur','스킨'],['learn','학습'],['guard','연속 보호'],['history','내역']]", "[['costume','코스튬'],['bg','배경'],['fur','스킨'],['guard','쉬기권'],['learn','학습'],['abroad','유학']]")
one(" SHOP_CHIPS.forEach(([k,nm2])=>", " SHOP_CHIPS.concat([['pet','펫'],['seat','방석']].filter(x=>ITEMS().some(i=>i.slot===x[0]&&owns(i)))).forEach(([k,nm2])=>")
one("if(SHOP_DECO.includes(shopTab)){const ob=", "if(['pet','seat'].includes(shopTab)){const ob=")
one("<h2>당근 샵 <small", "<h2>당근샵 <small")
one("<b>${e.wallet}</b>`;wl.setAttribute(", "<b>${e.wallet}</b>`;wl.onclick=()=>{shopTab=shopTab==='history'?'costume':'history';renderShop()};wl.setAttribute('role','button');wl.tabIndex=0;wl.setAttribute(")
one(" if(shopTab==='learn'){\n", " if(window.TGV2&&window.TGV2.shopTab&&window.TGV2.shopTab(shopTab,box))return;\n if(shopTab==='learn'){\n")
one("if(it.slot==='fur')return `<span class=\"sw emo\" style=\"background:${FUR[it.fur]||'#fff'}\">${it.emoji||''}</span>`;", "if(it.slot==='fur')return `<span class=\"v2fur\">${rabbitView({level:STAGES.length-2,outfit:{fur:it.fur},still:true,plain:true})}</span>`;")
one("return `<div class=\"rv${still?' still':''}", "return `<div class=\"rv${still?' still':''}${!cos&&(partOf(outfit.hat)||{}).noEars?' noears':''}")
one(' <div class="srseg srhow" role="group"', ' <p class="v2srn">올리면 멤버 모두에게 24시간 동안 보여</p>\n <div class="srseg srhow" role="group"')
# 체험 모드 ?demo=1: 테스트 단추 없이 예시 친구와 예시 기록이 채워진 앱 (디자인 검토용, 실제 기록과 다른 저장소)
one("const DEBUG=/[?&]debug=1\\b/.test(location.search);\nconst LS=DEBUG?'tgdaily-debug':'tgdaily-v1';", "const DEMO=/[?&]demo=1\\b/.test(location.search),DEBUG=DEMO||/[?&]debug=1\\b/.test(location.search);\nconst LS=DEMO?'tgdaily-demo':DEBUG?'tgdaily-debug':'tgdaily-v1';")
one("indexedDB.open(DEBUG?'tgdaily-debug':'tgdaily',1)", "indexedDB.open(DEMO?'tgdaily-demo':DEBUG?'tgdaily-debug':'tgdaily',1)")
one("if(DEBUG&&!st.cohorts.length)", "if(DEBUG&&!DEMO&&!st.cohorts.length)")
one("else if(!st.onboardingSeen&&!DEBUG)showOnboarding()", "else if(!st.onboardingSeen&&(!DEBUG||DEMO))showOnboarding()")
one("async function seedDemo17(force){\n if(!DEBUG)return 0;", "async function seedDemo17(force){\n if(!DEBUG||DEMO||/[?&]lab=1\\b/.test(location.search))return 0;")
# 토끼귀 마이크: 연속으로 말한 날(앱의 불꽃 숫자와 같다, 은진님 2027-01-01) 7·30·100·200·365·500·800·1000일에 하나씩 (그 뒤로 1,000일마다 별). 이름 옆에는 가장 높은 것 하나
# st.mic = 받은 가장 높은 단계(날수). 내려가지 않고 두 번 주지 않는다. 처음 이 버전을 열면 지금까지 말한 날만큼 조용히 채운다
one("// 월별 출석 도장 (11.4)", "const micEl=(days,cls)=>window.TGV2_MIC?window.TGV2_MIC(days,cls):document.createTextNode('');\nconst micMine=()=>Math.max(streakInfo().best,+st.mic||0),micOf=id=>id==='me'?micMine():((memberById(id)||{}).days||0);\n// 월별 출석 도장 (11.4)")
one("30:{item:'cos-astronaut',name:'Astronaut 우주비행사 코스튬'},50:", "50:")
one(" 30:{theme:'night',themeName:'Night Stage 테마색'},\n", " // 30일 연속 테마색은 토끼귀 마이크로 바뀌었다. 이미 받은 사람은 그대로 쓴다\n")
one("[30,'우주비행사']", "[30,'당근 +30']")
one("th.append(tb);w.append(th);", "th.append(tb);if(st.themes.length)w.append(th);")
one(" if(m.badge){const bd=badgeEl(m.badge,'sm');if(bd)nm.append(bd)}\n if(m.streak)", " nm.append(micEl(micOf(m.id)));\n if(m.badge){const bd=badgeEl(m.badge,'sm');if(bd)nm.append(bd)}\n if(m.streak)")
one("nm.append(mk('span','nmtx',st.profile.name||'나'));{const fs=", "nm.append(mk('span','nmtx',st.profile.name||'나'),micEl(micMine()));{const fs=")
one("nm.append(mk('b',null,d.name));\n const mbd=", "nm.append(mk('b',null,d.name),micEl(micOf(d.id)));\n const mbd=")
one("nm.append(document.createTextNode(g.name+' '));\n", "nm.append(document.createTextNode(g.name+' '),micEl(micOf(g.me?'me':g.id)));\n")
one("nm.append(f2,mk('b',null,m.name));\n const bd=badgeEl(m.badge,'sm')", "nm.append(f2,mk('b',null,m.name),micEl(micOf(m.id)));\n const bd=badgeEl(m.badge,'sm')")
one("nm.id='srpT';nm.append(document.createTextNode(c.name));", "nm.id='srpT';nm.append(document.createTextNode(c.name),micEl(micOf(c.id)));")
one(" nm.append(mk('b',null,st.profile.name||'나'));\n // v223: 레벨 시스템 미구현 — 'Lv.N", " nm.append(mk('b',null,st.profile.name||'나'),micEl(micMine(),'mid'));\n // v223: 레벨 시스템 미구현 — 'Lv.N")
one(" el.append(pc,recSec);\n", " {const V=window.TGV2||{};el.append(V.yard?V.yard(micMine(),e.wallet):pc,recSec);if(V.micCard)el.append(V.micCard(micMine()))}\n") # 마이에서 새로고침하면 TGV2가 아직 없다
one("then(()=>cheerAfterSave(r));\n}", "then(()=>cheerAfterSave(r)).then(x=>Promise.resolve(window.TGV2.micAward?window.TGV2.micAward():null).catch(()=>{}).then(()=>x));\n}")
one("if(loaded&&!st.longInit)", "if(loaded&&st.mic==null){st.mic=window.TGV2_MICOF?window.TGV2_MICOF(streakInfo().best):0;saveSt()}\n if(loaded&&!st.longInit)")
# 녹음 화면: '오늘 써 볼 표현' 큰 띠를 없애고 밭에서 키우는 표현만 작은 알약으로. 아래 안내도 같은 표현을 되풀이하지 않는다
one("b.append(mkH('span','lb',TGI('target')+' 오늘 써 볼 표현'),mk('b',null,'\"'+t.en+'\"'),mk('span','ko',t.ko||''));", "b.append(mkH('span','lb',TGI('carrot')+(t.mission?' 수확 중':' 써 볼 표현')),mk('b',null,t.en));b.setAttribute('aria-label',(t.mission?'키우는 표현 ':'써 볼 표현 ')+t.en+(t.ko?', '+t.ko:''));")
one("mis:cur.target?('\"'+cur.target.en+'\" 표현 꼭 넣어서 말해 봐!'):mis||", "mis:mis||")
one("mk('span','gmlb','오늘 써 볼 표현')", "mk('span','gmlb','키우는 표현')")
one("id=\"gardenMission\" hidden aria-label=\"오늘 써 볼 표현\"", "id=\"gardenMission\" hidden aria-label=\"키우는 표현\"")
one("'오늘 써 볼 표현 '+m.en+' 말해 보기", "'키우는 표현 '+m.en+' 말해 보기")
one("'오늘 써 볼 표현 '+m.en+(m.ko", "'키우는 표현 '+m.en+(m.ko")
one("toast('오늘 써 볼 표현이 없어", "toast('키우는 표현이 없어")
# 표현 연습 단추도 반말로
one("'aria-label','몰라요')", "'aria-label','몰라')")
one("'<i>'+SV.x+'</i><span>몰라요</span>'", "'<i>'+SV.x+'</i><span>몰라</span>'")
one("'<i>'+SV.up+'</i><span>알아요</span>'", "'<i>'+SV.up+'</i><span>알아</span>'")
one("· [알아요]로 넘어가도 돼", "· [알아]로 넘어가도 돼")
# 말한 시간만 센다: 5초 동안 새 말이 안 들리면 시간이 멈추고, 이어 말하기로 돌아와도 말이 들려야 다시 간다 (침묵 + 이어 말하기로 1분 채우기 막기)
# 받아쓰기가 한 글자도 안 나오는 기기에서는 마이크 소리 크기로 대신한다 (그래도 인증에는 25단어가 필요하다)
one("function stopTick(){", "const SIL_STOP=5;let silHold=false,silSig=-1,silLoudT=0,tickAt=0;\nfunction stopTick(){")
one("function tick(sec,done,isRec,el0=0){\n stopTick();", "function tick(sec,done,isRec,el0=0){\n stopTick();tickAt=0;silHold=!!isRec&&el0>0&&!!cur&&cur.kind!=='seereal'&&cur.kind!=='photo';if(silHold)silSig=silText().length;")
one("  const el=Math.max(0,(performance.now()-t0)/1000),left=Math.max(0,sec-el),prog", "  if(isRec){const nw=performance.now(),gap=tickAt?nw-tickAt:0;tickAt=nw;if(silHold)t0+=gap;else if(gap>1000)t0+=gap-16} // 멈춘 동안, 화면을 떠나 있던 동안은 세지 않는다\n  const el=Math.max(0,(performance.now()-t0)/1000),left=Math.max(0,sec-el),prog")
one("function silCheck(now){", "const silText=()=>((finals||[]).join(' ')+' '+(interim||'')).trim();\nfunction silCheck(now){")
one(" const quiet=(now-silLastWordT)/1000;\n", " const tx=silText().length;if(tx!==silSig||now-silLoudT<400){silSig=tx;silLastWordT=now;silHold=false}\n const quiet=(now-silLastWordT)/1000;if(quiet>=SIL_STOP)silHold=true;\n {const p=$('#tPill');if(p)p.classList.toggle('hold',silHold)}\n")
one(" if(quiet>=3){const n=$('#sNudge');if(n){const msg=quiet>=6?'말해 봐':'조금 더 말해 봐!';", " if(quiet>=3||silHold){const n=$('#sNudge');if(n){const msg=silHold?'시간 멈춤 · 말하면 다시 가':'조금 더 말해 봐!';")
one(" if(quiet>=8.5&&!silHintOn){hideSilNudge();showSilHint()}\n", " // 8.5초 안내는 뺐다: 시간 멈춤 알약이 말할 때까지 그대로 보인다\n")
one("if(lvl>0.1){if(!window.__tgMute)heardVoice=true;quietAt=0}", "if(lvl>0.1){if(!window.__tgMute){heardVoice=true;if(lvl>0.22)silLoudT=performance.now()}quietAt=0}")
one("function silResetClock(){silPause=false;", "function silResetClock(){silHold=false;silSig=-1;silLoudT=0;{const p=$('#tPill');if(p)p.classList.remove('hold')}silPause=false;")
one("15초 동안 말이 멈췄어!<br>숨 고르고 다시 시작할까?", "말을 멈춰서<br>시간도 멈춰 뒀어")
one('<button type="button" class="cmbtn" id="silAgain">다시 시작하기</button>\n   <button type="button" class="cmbtn pri" id="silResumeBtn">이어 말하기</button>', '<button type="button" class="cmbtn pri" id="silResumeBtn">이어서 말하기</button>\n   <button type="button" class="cmbtn ghost" id="silAgain">처음부터</button>')
# 인증 안내 창: 졸린 토키, 남은 것만 크게
one("src=\"assets/v2/toki2.webp\" alt=\"\" aria-hidden=\"true\" draggable=\"false\"></div>\n  <p class=\"cmod-t\" id=\"wordCutT\">", "src=\"assets/v2/toki1.webp\" alt=\"\" aria-hidden=\"true\" draggable=\"false\"></div>\n  <p class=\"cmod-t\" id=\"wordCutT\">")
one("bun.setAttribute('src',certSnap.okW?'assets/v2/toki3.webp':'assets/v2/toki2.webp')", "bun.setAttribute('src','assets/v2/toki1.webp')")
one("function certTitle(okT,okW,el){const left=", "function certTitle(okT,okW,el){{const n=Math.max(1,CERT_SEC-Math.round(+el||0)),w=Math.max(1,WORD_TARGET-((certSnap&&certSnap.w)||0));if(!okT)return '<b>아직 1분이 안 됐어</b><small>지금 멈추면 오늘 인증이랑 당근을 못 받아.<br>'+n+'초만 더 하면 돼!</small>';return '<b>'+w+'단어만 더!</b><small>'+WORD_TARGET+'단어를 채우면 오늘 인증이랑 당근을 받아</small>'}\n const left=")
# 길드 카드: 토키가 사는 굴 그림 위에 이름, 하는 순서 셋, 참여 단추
one(" hero.append(top, mk('p','g2desc',g.intro||''));", " {const im=new Image();im.src='assets/v2/guild/'+(g.theme||'book')+'.webp';im.alt='';im.className='g2art';hero.append(im)}\n hero.append(top, mk('p','g2desc',g.intro||''));")
one("ms.innerHTML='<b>'+n+'명</b> 참여 중 · 정원 '+(g.cap||6)+'명';", "ms.innerHTML='<b>'+n+'명</b> 같이 하는 중 · '+(g.cap||6)+'명까지';")
one("mates.forEach(()=>{ const a=mk('span','g2av'); a.innerHTML=avHTML(); avs.append(a) });", "mates.forEach(()=>{ const a=mk('span','g2av'),im=new Image(); im.src='assets/v2/toki1.webp'; im.alt=''; a.append(im); avs.append(a) });")
# 길드 → 토끼굴 (은진님 확정). 저장 이름 guild·guilds는 그대로 둔다
for a_, b_ in (('길드를', '토끼굴을'), ('길드가', '토끼굴이'), ('길드는', '토끼굴은'), ('길드와', '토끼굴과'), ('같이 읽고 말하는 길드', '한 주제에 푹 빠지는 모임'), ('길드', '토끼굴')):
    s = s.replace(a_, b_)
# 피드 탭: 데일리 퀘스트 → Today's Topic (은진님). 토끼굴 오픽 챌린지는 잠가 둔다(social.js lock)
s = s.replace("' 전체 데일리 퀘스트'", "\" 전체 Today's Topic\"").replace("'데일리 퀘스트 전체 보기'", "\"Today's Topic 전체 보기\"").replace('aria-selected="true">데일리 퀘스트<', 'aria-selected="true">Today\'s Topic<')
one(" const joined=guildJoined(g.id);\n const card=mk('article','g2card '+(g.theme||'book'));", " const joined=!g.lock&&guildJoined(g.id);\n const card=mk('article','g2card '+(g.theme||'book')+(g.lock?' lock':''));")
one(" const meta=mk('div','g2meta');", " if(g.lock){top.append(mk('span','g2on','준비 중'));card.append(hero);const lb=mk('button','g2join','곧 열려');lb.type='button';lb.disabled=true;const bd=mk('div','g2body');bd.append(lb);card.append(bd);return card}\n const meta=mk('div','g2meta');")
# 배너·좌우명은 없앴다 (저장된 값은 그대로). 친구 페이지에서도 뺀다
one(" b.append(bannerEl(d.me?st.banner.on:(d.banner||'studio'),{motto:d.motto,cls:'friend center'}));\n", " // 배너·좌우명은 뺐다 (은진님)\n")
# 원서읽기 카드 단추 → 방 (club.js)
one(" jb.innerHTML=joined?'나가기':'참여하기';\n jb.onclick=()=>toggleGuildJoin(g.id);", " jb.innerHTML=joined?'나가기':'참여하기';\n jb.onclick=()=>toggleGuildJoin(g.id);\n if(window.TGCLUB&&g.id===window.TGCLUB.id){jb.className='g2join';jb.removeAttribute('aria-pressed');jb.innerHTML=joined?'방 들어가기':'참여하기';jb.setAttribute('aria-label',g.name+(joined?' 방 들어가기':' 참여하기'));jb.onclick=()=>window.TGCLUB.enter(joined,()=>toggleGuildJoin(g.id))}")
# 마이크 권한 안내: 쓰는 브라우저에 맞게 (QA R-001)
one(" if(stp)stp.textContent='iPhone 설정 › Safari › 마이크 › 허용';", " if(stp)stp.textContent=BROWSER==='ios'?(/CriOS/.test(navigator.userAgent)?'iPhone 설정 › Chrome › 마이크 켜기':'iPhone 설정 › Safari › 마이크 › 허용'):BROWSER==='safari'?'Safari 설정 › 웹사이트 › 마이크 › 허용':BROWSER==='firefox'?'주소창 왼쪽 자물쇠 › 마이크 차단 지우기':'주소창 왼쪽 아이콘 › 권한 › 마이크 › 허용';")
# 마이 맨 위: 토키네 마당 (redesign.js yard)
s = s.replace('내 토끼 꾸미기', '토키 옷장').replace("on.length?'지금 입은 옷':'내 토끼'", "on.length?'지금 입은 옷':'내 토키'")
# 지난 기록: 달마다 한 장, 날짜 칸은 질문 종류 색, 내가 한 말 한 줄
one(" let box=null,last='';\n list.forEach(g=>{\n  if(!rec)", " let box=null,last='',mon='',page=h;\n list.forEach(g=>{\n  if(!rec)")
one("gr=mk('div','hgrp'),dt=mk('div','dt');dt.append(mk('small',null,(d.getMonth()+1)+'월'),document.createTextNode(d.getDate()));box=mk('div');gr.append(dt,box);h.append(gr)}", "gr=mk('div','hgrp'),dt=mk('div','dt'),mk0=d.getFullYear()+'년 '+(d.getMonth()+1)+'월';if(mk0!==mon){mon=mk0;page=mk('div','hmon');page.append(mk('div','hmh',mk0));h.append(page)}\n   const c0=((g.rep||g.latest).s||{});dt.style.setProperty('--cat',isSeeReal(c0)?'#F7A9B3':({'Daily Life':'#F4E04D','Memories':'#F7A9B3','Hobbies & Free Time':'#C4F075','Work & Growth':'#A9CBEA','Values & Opinions':'#CDB9EC','What If':'#FFB98A'})[catEn(c0.c||'')]||'#BFE0D3');\n   dt.append(document.createTextNode(d.getDate()),mk('small',null,'일월화수목금토'[d.getDay()]));box=mk('div');gr.append(dt,box);page.append(gr)}")
one(" b.append(tx);b.onclick=()=>openRecGroup(g);", " if(rec){const tk=(g.latest.tk||(s.takes||[])[0]||{}),said=((tk.ai&&tk.ai.corrected)||tk.text||'').replace(/\\s+/g,' ').trim();if(said)tx.append(mk('em','hsaid',said));tx.append(mk('span','hlen',(n>=2?n+'번 · ':'')+fmt(lastSec)));if(isSeeReal(s)&&s.photo){const im=new Image();im.src=photoUrl(s);im.alt='';im.className='hph';im.loading='lazy';b.append(im)}}\n b.append(tx);b.onclick=()=>openRecGroup(g);")
# 이름은 영어로만 (redesign.js enOnly)
one("<b>닉네임</b><span>홈 머리와 스터디 방에 보이는 이름 · 20자</span>", "<b>영어 이름</b><span>토키와 스터디에 보이는 이름 · 영어 20자</span>")
s = s.replace('aria-label="닉네임 (20자까지)"', 'aria-label="영어 이름 (20자까지)"')
one("$('#streakCard').scrollIntoView(", "($('#vMy .myrec')||$('#vMy')).scrollIntoView(") # 불꽃을 누르면 내 기록으로 (연속 카드는 뺐다)
# 원본·교정본: 둘 다 토끼귀 듣기 단추 (다시 누르면 멈춤)
one('<button class="cpbtn" id="copyCorr"', '<button class="earsay" id="sayCorr" type="button" aria-label="교정본 듣기"></button><button class="cpbtn" id="copyCorr"')
one('<button class="cpbtn" id="copyOrig"', '<button class="earsay" id="sayOrig" type="button" aria-label="원본 듣기"></button><button class="cpbtn" id="copyOrig"')
one("$('#corrSay').onclick=cakePlayAll;", "function earSay(b,t){const was=b.classList.contains('on');document.querySelectorAll('.earsay').forEach(x=>x.classList.remove('on'));try{stopSay()}catch(e){}try{socStop()}catch(e){}if(was)return;t=t.replace(/\\s+/g,' ').trim();if(!t){toast('읽을 내용이 없어');return}b.classList.add('on');socSay(t,st.voice==='m'?'m':'f',()=>b.classList.remove('on'))}\n$('#sayCorr').onclick=e=>earSay(e.currentTarget,$('#corrText').innerText);$('#sayOrig').onclick=e=>earSay(e.currentTarget,$('#tx').value);\n$('#corrSay').onclick=cakePlayAll;")
one("say.append(document.createTextNode('듣기'));", "say.setAttribute('aria-label','듣기');")
# QA 2026-12-31 (Pickle): 소리로도 멈춤 해제, 녹음 중 X는 한 번 묻기
one("$('#cancel').onclick=cancel;", "$('#cancel').onclick=()=>{if(phase!=='rec'){cancel();return}tgConfirm({title:'녹음을 그만둘까?',msg:'지금까지 말한 건 저장되지 않아',ok:'그만두기',danger:true}).then(ok=>{if(ok)cancel()})};")
# 2분 동안 and로 길게 이어 말하면 한국어 해석이 끝없이 계산돼 앱이 멈추던 버그: 같은 조각은 한 번만, 너무 긴 문장은 기기 해석을 건너뛴다
one("function koBare(raw){\n const raw0=koTrFlat(raw)", "let koMemo=new Map();\nfunction koBare(raw){\n const key=String(raw||'');if(koMemo.has(key))return koMemo.get(key);\n if(key.length>700||(key.match(/[,\\s](?:and|but|because|so|then)\\s/gi)||[]).length>10)return '';\n const v=koBare0(raw);if(koMemo.size>4000)koMemo.clear();koMemo.set(key,v);return v;\n}\nfunction koBare0(raw){\n const raw0=koTrFlat(raw)")
one("   const a=koBare(A),b=koBare(B);\n", "   const a=koBare(A),b=a?koBare(B):'';\n")
one(" const b=koBare(raw);if(!b)return '';\n const end=", " koMemo.clear();const b=koBare(raw);if(!b)return '';\n const end=")
# ===== 은진님 아이폰 피드백 2027-01-01 (docs/redesign-v2/FEEDBACK-0101.md의 번호) =====
# 2·3: 1분에 멈추지 않고 최대 5분까지 이어서 녹음한다. 당근은 2분(🥕2)까지만
one("const SIL_STOP=5;let silHold", "const TALK_MAX=300;let talkBase=0,certLive=false,evaQuiet=false; // 최대 5분 · 오늘 이미 받은 말하기 당근\nconst SIL_STOP=5;let silHold")
one("if(ap)tick(REWARD_2MIN,finish,true,ap.baseSecs);else tick(cur.mode,finish,true);", "talkBase=((econ().rec||{})[todayKey()]||{}).base||0;\n if(ap)tick(TALK_MAX,finish,true,ap.baseSecs);else tick(cur.kind==='seereal'||cur.kind==='photo'?cur.mode:TALK_MAX,finish,true);")
one(" const secs=Math.min(dur,Math.round((performance.now()-t0)/1000));\n", " const secs=Math.min(dur,Math.round((performance.now()-t0)/1000));\n if(cur&&cur.kind!=='seereal'&&cur.kind!=='photo')cur.mode=Math.max(secs>=REWARD_2MIN?120:60,cur.takes&&cur.takes.length?Math.min(120,+cur.mode||60):60); // 저장 형식은 그대로 60·120\n")
one("   if(isRec&&cur&&!see&&cur.kind!=='photo'&&!cur.extended&&cur.mode===60&&!cur.appendRun){min1Reached();return}\n", "   // 은진님: 1분 창은 뺐다. 5분이 되면 끝난다\n")
one("const want=!!(isRec&&!see&&cur&&cur.kind!=='photo'&&cur.mode===60&&!cur.extended&&!cur.appendRun&&!min1Open&&el>=50);", "const want=false; // +1분 더 단추는 뺐다: 말하면 그대로 이어진다")
one("const m=+c.mode||CERT_SEC;return m>=120?m:Math.max(CERT_SEC*2,m)}", "return TALK_MAX}")
one(" let total=(cur&&cur.mode)||CERT_SEC;\n if(el>=CERT_SEC-0.5&&total===CERT_SEC){cur.mode=120;cur.extended=true;total=120;const cs=$('#clockSub');if(cs)cs.textContent='2분 완주 🥕2 · 연장됨'}\n", " let total=(cur&&cur.certTotal)||TALK_MAX;\n")
one("cs.textContent='3분까지 말할 수 있어 · '+WORD_TARGET+'단어 채우면 인증';", "cs.textContent=WORD_TARGET+'단어 채우면 인증';")
one(" tick(REWARD_2MIN,finish,true,appendPausedEl);\n toast('2분까지 이어서 말해 보자!',2200);", " tick(TALK_MAX,finish,true,appendPausedEl);")
one(" try{if(rec&&rec.state==='paused'&&rec.resume)rec.resume()}catch(e){}\n phase='rec';\n finish();\n}\n// v200: 1:00 도달", " try{if(rec&&rec.state==='paused'&&rec.resume)rec.resume()}catch(e){}\n phase='rec';t0=performance.now()-appendPausedEl*1000;\n finish();\n}\n// v200: 1:00 도달")
# 5: 1분마다 색이 바뀌는 시간 막대, 1분·2분 달성은 막대 아래 글로만
one("  if(fl){const pct=see?prog:(up?Math.min(1,el/GOAL):Math.max(0,left/sec));", "  const mi=up?Math.min(4,Math.floor(el/60)):0;if(pill&&pill.dataset.m!==String(mi))pill.dataset.m=String(mi);\n  if(certLive)certLiveSync(el);\n  if(isRec&&!see&&!silPause)talkBtn(el);\n  if(fl){const pct=see?prog:(up?Math.min(1,el/60-mi):Math.max(0,left/sec));")
one("  if(fl2){const pct2=bonus?Math.max(0,Math.min(1,(el-GOAL)/GOAL)):0;", "  if(fl2){const pct2=0;")
one("achieved?(cur&&cur.appendRun?'지난 답에 이어 말하는 중 · 2분까지':'1분 달성! 최대 2분까지 가능'):'최소 1분 · 최대 2분';", "talkCap(el);")
one("// v126: 타이머 틱을", """const talkGot=n=>!(cur&&(cur.appendRun||(cur.takes&&cur.takes.length)))&&talkBase<n&&evaWords()>=WORD_TARGET; // 지금 끝내면 새로 받는 당근이 있나
function talkCap(el){
 if(el<60)return '1분만 말해 봐';
 if(el<65)return '1분 달성!'+(talkGot(1)?' 🥕1':'');
 if(el<REWARD_2MIN)return talkBase<2?'2분이면 🥕2':'계속 말해도 좋아';
 if(el<REWARD_2MIN+5)return '2분 완주!'+(talkGot(2)?' 🥕2':'');
 if(el>=TALK_MAX-30)return Math.max(0,Math.ceil(TALK_MAX-el))+'초 남았어';
 return '5분까지 말할 수 있어';
}
let talkBtnSig='';
function talkBtn(el){
 if(!cur||cur.kind==='photo'||cur.kind==='seereal')return;
 const n=el>=REWARD_2MIN?2:el>=60?1:0,ok=n>0&&evaWords()>=WORD_TARGET,sig=ok?'g'+(talkGot(n)?n:0):'x';
 const b=$('#sBtn');if(!b||(sig===talkBtnSig&&b.dataset.talk===sig))return;talkBtnSig=sig;b.dataset.talk=sig;
 if(!ok){b.textContent='끝내기';return}
 b.textContent='여기까지 할래';if(talkGot(n)){const c=mk('span','talkcr');c.append(carrotImg(),String(n));b.append(c)}
}
const carrotImg=()=>{const i=new Image();i.src='assets/calendar/carrot-vivid.png';i.alt='당근 ';i.className='hvcarrot';i.draggable=false;return i};
// v126: 타이머 틱을""")
# 4: 1분 전에 끝내기를 누르면 녹음은 그대로 두고 물어본다
one(" hideSilHint();stopTick();\n phase='pause';\n try{if(rec&&rec.state==='recording'&&rec.pause)rec.pause()}catch(e){}\n silCloseAudio();\n const S=$('#session');if(S){S.classList.add('min1pause');S.classList.remove('talking');S.style.setProperty('--lvl','0')}\n showCertGate(el,w,okT,okW);\n return false;", " if(cur&&cur._short)return true; // 그만하기: 인증 없이 기록만 남긴다\n hideSilHint();\n if(el<certMaxSec()-0.5&&phase==='rec'){showCertGate(el,w,okT,okW);certLive=true;return false}\n stopTick();\n phase='pause';\n try{if(rec&&rec.state==='recording'&&rec.pause)rec.pause()}catch(e){}\n silCloseAudio();\n const S=$('#session');if(S){S.classList.add('min1pause');S.classList.remove('talking');S.style.setProperty('--lvl','0')}\n showCertGate(el,w,okT,okW);\n return false;")
one("function certResume(){\n if(!certOpen)return;\n", """function certLiveSync(el){
 const w=evaWords(),okT=el>=CERT_SEC-0.5,okW=w>=WORD_TARGET;
 if(okT&&okW){closeCertGate();return}
 const e=Math.floor(el);if(!certSnap||(certSnap.el===e&&certSnap.w===w))return;
 showCertGate(e,w,okT,okW);
}
// 그만하기: 한 말은 지난 기록에 남긴다 (인증·당근·연속에는 들어가지 않는다)
function saveShort(){
 if(!cur||cur.kind==='seereal'||cur.kind==='photo'||cur.appendRun||(cur.takes&&cur.takes.length)||!rec||rec.state==='inactive'||!evaWords())return false;
 cur._short=true;
 if(phase==='pause'){try{if(rec.state==='paused'&&rec.resume)rec.resume()}catch(e){}phase='rec';t0=performance.now()-(certPausedEl||0)*1000}
 finish();return true;
}
function certResume(){
 if(!certOpen)return;
 if(certLive){closeCertGate();return}
""")
one("function closeCertGate(){certOpen=false;", "function closeCertGate(){certOpen=false;certLive=false;")
one(" certOpen=false;\n closeMin1();", " certOpen=false;certLive=false;\n closeMin1();")
one("function wordCutQuit(){certFresh=false;closeCertGate();cancel();", "function wordCutQuit(){const fresh=certFresh;certFresh=false;closeCertGate();if(!fresh&&saveShort())return;cancel();")
one("   if(noCert){\n     if(daily){showWordCut(cur,certW);return}", """   if(cur._short){dropRecDraft();delete cur._short;cur.noCert=true;$('#session').hidden=true;document.body.style.overflow='';
     cur.takes.push({blob:outBlob,mime:outMime,secs,text,segments:[...finals,interim].map(x=>x.replace(/\\s+/g,' ').trim()).filter(Boolean),ts:Date.now(),wave:outWave});
     sessions=[cur,...sessions.filter(s=>s.id!==cur.id)];persist(cur);renderHome();toast('지금까지 한 말은 지난 기록에 남겼어',2600);return}
   if(noCert){
     if(daily){showWordCut(cur,certW);return}""")
one('id="wordCutQuit">그만두기</button>', 'id="wordCutQuit">그만하기</button>')
# 12·23: 3초 조용하면 졸린 눈, 5초에 시간이 멈추며 느낌표, 8초에 창. 1분을 채운 뒤에는 '처음부터' 대신 '오늘은 여기까지'
one(" if(quiet>=15){silPauseRecording();return}", " evaHush(quiet>=3||silHold);{const S=$('#session');if(S)S.classList.toggle('held',silHold)}\n if(quiet>=8&&!certLive){silPauseRecording();return}")
one("function evaPaint(st,bump){\n", "function evaHush(q){if(q===evaQuiet)return;evaQuiet=q;evaPaint(evaStage)}\nfunction evaPaint(st,bump){\n if(evaQuiet)st=0; // 조용하면 졸린 눈\n {const S=$('#session');if(S)S.classList.toggle('gems',st===5)}\n")
one("function evaReset(){evaStage=0;", "function evaReset(){evaQuiet=false;{const S=$('#session');if(S)S.classList.remove('held')}talkBtnSig='';evaStage=0;")
one("silWordN=evaWords();hideSilHint()}", "silWordN=evaWords();hideSilHint();evaHush(false);const S=$('#session');if(S)S.classList.remove('held')}")
one(" const d=$('#silPauseDlg');if(d)d.hidden=false;\n}", " const d=$('#silPauseDlg');if(d)d.hidden=false;\n const g=$('#silAgain');if(g){const n=silPausedEl>=REWARD_2MIN?2:silPausedEl>=60?1:0,ok=n>0&&evaWords()>=WORD_TARGET;g.dataset.end=ok?'1':'';g.textContent=ok?'오늘은 여기까지':'처음부터';if(ok&&talkGot(n)){const c=mk('span','talkcr');c.append(carrotImg(),String(n));g.append(c)}}\n}\nfunction silFinish(){\n const d=$('#silPauseDlg');if(d)d.hidden=true;const S=$('#session');if(S)S.classList.remove('silpause');\n silPause=false;try{if(rec&&rec.state==='paused'&&rec.resume)rec.resume()}catch(e){}\n phase='rec';t0=performance.now()-silPausedEl*1000;finish();\n}")
one("if(a)a.onclick=()=>silRestart();", "if(a)a.onclick=()=>{if(a.dataset.end)silFinish();else silRestart()};")
# 9·10: 다이아몬드 눈(3분), 다이아몬드가 옆으로(4분), 느낌표 그림
s = s.replace("'assets/v2/toki3.webp','assets/v2/toki4.webp'];\nEVA_SRC", "'assets/v2/toki3.webp','assets/v2/toki4.webp','assets/v2/toki5.webp','assets/v2/toki5.webp'];\nEVA_SRC")
one("function evaStageFor(w,el){if(", "function evaStageFor(w,el){if(el>=240)return 5;if(el>=180)return 4;if(")
one('<i class="bang l">!</i><i class="bang r">!</i>', '<i class="bang l"></i><i class="bang r"></i><span class="gems"><i></i><i></i><i></i><i></i><i></i><i></i></span>')
# 1: 이름이 없거나 영어 이름이 아니면 이름부터 짓는다
one(" if(!levelProfile().profileSet){openLevelDlg({mode:'onboarding'});return}", " openLevelDlg({mode:'onboarding'});return;")
one("function finishOnboardingStart(){\n hideOnboarding(true);\n", "function finishOnboardingStart(){\n hideOnboarding(true);\n if(window.__nameOnly){window.__nameOnly=false;try{renderHome();renderMy()}catch(e){}return}\n")
one(" else if(!st.onboardingSeen&&(!DEBUG||DEMO))showOnboarding();}", " else if(!st.onboardingSeen&&(!DEBUG||DEMO))showOnboarding();\n else if(!/[A-Za-z]/.test(st.profile.name||'')&&(!DEBUG||/[?&]name=1\\b/.test(location.search))){window.__nameOnly=true;showOnboarding();setTimeout(()=>openLevelDlg({mode:'onboarding'}),60)}}")
one("if(dlg)dlg.addEventListener('close',()=>{lvDlgCtx=null", "if(dlg)dlg.addEventListener('close',()=>{if(window.__nameOnly){window.__nameOnly=false;hideOnboarding(true)}lvDlgCtx=null")
# 11·14: 끝난 화면 — 말하기 당근만(최대 2), 전원 퀘스트는 따로, 이번 주는 당근으로
one(" const todayTotal=todayCarrot+questCarrot;", " const todayTotal=todayCarrot;")
one("mk('span','lb','오늘 당근')", "mk('span','lb','말하기 당근')")
one("qline.append(document.createTextNode(`말하기 🥕 ${todayCarrot} + `),mk('b',null,`전원 퀘스트 🥕 ${questCarrot}`))", "qline.append(document.createTextNode(challengeOn()?'스터디가 다 말했어! ':'오늘 할 일 다 했어! '),mk('b',null,`${challengeOn()?'전원 퀘스트':'보너스'} 🥕 ${questCarrot} 더`))") # 혼자 하는 주에는 스터디라고 말하지 않는다(R-071)
one("const c=mk('span','ck');if(on||today)c.innerHTML=CHEER_CHECK_SVG;\n  dy.append(", "const c=mk('span','ck');if(on)c.append(carrotImg());\n  dy.append(")
one(" week.append(wh,track,days);", " week.append(wh,days);")
one(" if(gain>0){const g=mk('span','drchip gain');g.innerHTML=TGI('carrot');g.append(document.createTextNode('+'+gain));box.append(g)}", " const talk=Math.min(gain,((econ().rec||{})[todayKey()]||{}).base||0),more=gain-talk,qb=more>=QUEST_BONUS&&(st.social.quest||{})[todayKey()]?QUEST_BONUS:0;\n [[talk,'말하기'],[qb,challengeOn()?'전원 퀘스트':'보너스'],[more-qb,'보너스']].forEach(([n,l])=>{if(n>0){const g=mk('span','drchip gain');g.append(document.createTextNode(l+' '),carrotImg(),document.createTextNode(String(n)));box.append(g)}});")
s = s.replace("toast('전원 퀘스트 달성! 오늘 인증한 사람 모두 🥕 +2')", "questToast()")
one("const QUEST_BONUS=2;", "const questToast=()=>{if(window.__questShown!==todayKey())toast(challengeOn()?'전원 퀘스트 달성! 오늘 인증한 사람 모두 🥕 2':'오늘 할 일 다 했어! 보너스 🥕 2')}; // 끝난 화면에서 이미 보여 줬으면 알림은 뺀다\nconst QUEST_BONUS=2;")
one("qline.id='cheerQuest';", "window.__questShown=tk;qline.id='cheerQuest';")
# 15: 같은 말이 화면에 있어서 알림은 뺀다
one("ds.confirmedAt=Date.now();persist(ds);toast('교정본 저장 완료!')}", "ds.confirmedAt=Date.now();persist(ds)}")
# 16: 확정한 교정본만 쉐도잉. 교정본을 고치면 다시 확정한다
one("function clearToneFix(tk){if(!tk)return;", "function clearToneFix(tk){if(!tk)return;if(ds&&ds.confirmedAt&&(ds.takes||[]).includes(tk)&&!$('#done').hidden){delete ds.confirmedAt;setTimeout(paintConfirmBtn,0)}")
one(" b.classList.toggle('tohome',home);\n", " b.classList.toggle('tohome',home);\n {const g=$('#shadowGo');if(g)g.hidden=!conf}\n")
one("openDone(s,false,null,ti);shFromHome=true;openShadowSheet()};\n acts.append(go,again,sh);", "openDone(s,false,null,ti);shFromHome=true;openShadowSheet()};sh.hidden=!s.confirmedAt;\n acts.append(go,again,sh);")
one("openDone(s,false,null,ti);shFromHome=true;openShadowSheet()};\n b.append(goB,shB);", "openDone(s,false,null,ti);shFromHome=true;openShadowSheet()};shB.hidden=!s.confirmedAt;\n b.append(goB,shB);")
one(" const s=todayTopicDoneSess(),tx=s?", " const s=todayTopicDoneSess();{const g=$('#tdShad');if(g)g.hidden=!(s&&s.confirmedAt)}\n const tx=s?")
# 19: 나누는 것은 글만. 피드의 듣기는 앱이 읽어 주는 목소리
one("(x.mine?'내 음성':x.m.name+' 음성')", "(x.mine?'내 녹음 · 나만':'원본 듣기')")
one("TGI('sparkle')+' 교정 음성'", "TGI('sparkle')+' 교정본 듣기'")
# 20: 잠깐 쉰 곳에서 잘린 조각은 옆 문장에 붙이고, 쉐도잉은 온전한 문장 3~5개만
one(" let parts=segs&&segs.length&&norm(segs.join(' '))===norm(text)?segs:[text];", " let parts=segs&&segs.length&&norm(segs.join(' '))===norm(text)?joinBits(segs.map(x=>x.replace(/\\s+/g,' ').trim()).filter(Boolean)):[text];")
# 한국어가 섞이면 말한 토막(segments)이 안 맞아 문장이 한 덩어리가 되던 것(R-032): 토막 사이를 \\u2028로 표시한 채 바꾼다
one(" const rude=softRude(raw),km=koMixApply(rude.out),ko=koToEn(km.out),t=ko.out;", " const cut=(segs||[]).map(x=>String(x).replace(/\\s+/g,' ').trim()).filter(Boolean),same=cut.length>1&&cut.join(' ').toLowerCase()===raw.toLowerCase();\n const rude=softRude(same?cut.join('\\u2028'):raw),km=koMixApply(rude.out),ko=koToEn(km.out);let t=ko.out;\n if(same){segs=t.split('\\u2028').map(x=>x.replace(/\\s+/g,' ').trim()).filter(Boolean);t=segs.join(' ')}")
one("  if(!w||SHORT_OK.test(s.trim()))return;\n  const add=", "  if(!w||SHORT_OK.test(s.trim())||/[가-힣]$/.test(s))return; // 한국어로 끝난 말은 끝난 말이다(went to 병원 + the park 막기)\n  const add=")
one("function sentencesOf(text,segs){", """const enW=x=>String(x||'').match(/[A-Za-z']+/g)||[];
const clauseLike=x=>/\\b(?:i|you|we|they|he|she|it|this|that|there|these|those|my|our|the|who|what)\\b/i.test(x)&&(x.match(VERBISH)||[]).length>0||/^(?:(?:and|but|so|then|also|well)\\s+)*(?:i|you|we|they|he|she|it)\\s+[a-z']+/i.test(x);
function joinBits(p){
 const out=[],LINK=/^(?:and|but|so|or|because|which|who|that(?!'| is (?:all|it|why)\\b)|than|then|with|for|to|of|in|on|at|from|about|like)\\b/i,LEADS=/^(?:because|after|before|as soon as)\\b[^,]{3,},/i;
 p.forEach(x=>{const l=out[out.length-1],a=enW(l),b=String(x).match(/[A-Za-z']+|[가-힣]+/g)||[],last=/[가-힣]\\s*$/.test(l||'')?'':(a[a.length-1]||'').toLowerCase();
  const open=l&&(Object.values(UNF_END).some(r=>r.test(last))&&!(clauseLike(x)&&last!=='to'&&endsDone(l)&&!/(?:^|\\b(?:and|but|so|then) )(?:(?:and|but|so|then) )*after that$/i.test(l))||/^(?:i|we|they|he|she|is|are|was|were|am|very|really)$/.test(last)||(a.length<=3&&!SHORT_OK.test(l)&&!clauseLike(l)));
  const tail=b.length<=3&&!SHORT_OK.test(x)&&!clauseLike(x);
  if(l&&!/[.!?]$/.test(l)&&a.length+b.length<=26&&(open||tail||LINK.test(x)&&!LEADS.test(x)))out[out.length-1]=l+' '+x;else out.push(x)});
 return out}
// 마침표 없이 길게 이어진 받아쓰기: 새 말이 시작되는 곳(then I, but it, and we …)에서 나눈다
function splitRun(x){
 const w=x.split(' ');if(w.length<=18||/[.!?,]\\s/.test(x))return [x];
 const SUB=/^(?:i|we|they|he|she|it|you|it's|i'm|i've|we're|they're|he's|she's|there|there's|my|this)$/i,HOLD=/^(?:because|that|if|when|while|as|than|and|but|so|then|or|think|thought|know|knew|say|said|hope|guess|feel|felt|before|after|since|what|where|how|why|who|which|whether|until|to|of|for|with|in|on|at|from|about|like|believe|maybe|the|a|an)$/i;
 const out=[];let c=[];
 w.forEach((t,i)=>{const n=w[i+1]||'',rest=w.length-i,has=c.length&&clauseLike(c.join(' '));
  const link=/^(?:then|so|but|and|also|however|because)$/i.test(t)&&(SUB.test(n)||(/^(?:and|so|but)$/i.test(t)&&/^(?:then|so|also)$/i.test(n)))&&!/^because$/i.test(t);
  if(has&&rest>=4&&!HOLD.test(c[c.length-1])&&((link&&c.length>=7)||(SUB.test(t)&&!/^(?:my|this)$/i.test(t)&&c.length>=(/^(?:it|it's|there|there's)$/i.test(t)?8:12)))){out.push(c.join(' '));c=[]}
  c.push(t)});
 if(c.length)out.push(c.join(' '));return out}
function shadowPick(all,phrases){
 const seen=new Set(),good=all.map((s,i)=>{const w=enW(s),last=(w[w.length-1]||'').toLowerCase();
  const ok=w.length>=5&&w.length<=22&&clauseLike(s)&&!/^(?:which|who|than)\\b/i.test(s)&&!Object.values(UNF_END).some(r=>r.test(last));
  const k=s.toLowerCase();if(seen.has(k))return {i,ok:false,v:0};seen.add(k);
  return {i,ok,v:(hlRanges(s,phrases||[]).length?6:0)+(w.length>=7&&w.length<=16?3:0)-Math.abs(w.length-11)*.1}}).filter(x=>x.ok);
 if(!good.length)return all.map((s,i)=>i).filter(i=>enW(all[i]).length>=3).slice(0,5);
 return good.sort((a,b)=>b.v-a.v).slice(0,5).map(x=>x.i).sort((a,b)=>a-b)}
function sentencesOf(text,segs){""")
one(" parts=parts.flatMap(x=>x.split(/(?<=[.!?])\\s+/)).map(x=>x.trim()).filter(Boolean);", " parts=parts.flatMap(x=>x.split(/(?<=[.!?])\\s+/)).map(x=>x.trim()).filter(Boolean).flatMap(splitRun);")
one(" const sents=cakeSents(plain);cakeState.rows=sents;", " const allS=cakeSents(plain),pick=shadowPick(allS,phrases),sents=pick.length?pick.map(i=>allS[i]):allS;cakeState.rows=sents;")
one(" const klines=Array.isArray(kos)&&kos.length===sents.length?kos:koTranslations(plain,null);\n sents.forEach((s,i)=>{\n  const r=mk('div','ckrow')", " const kAll=Array.isArray(kos)&&kos.length===allS.length?kos:koTranslations(plain,null),klines=pick.length&&kAll.length===allS.length?pick.map(i=>kAll[i]):kAll;\n sents.forEach((s,i)=>{\n  const r=mk('div','ckrow')")
one("어려운 문장만 골라 따라 말해 봐", "이 문장만 따라 말해 봐")
# 막혔을 때 나오는 한국어 마디(~해서, ~하고)는 통째로 바꾼다(R-027). 표와 찾는 법은 coach-rules.js의 KO_CLAUSES·KO_PIECE
# 말이 막힐 때 나오는 한국어(R-009): 군말은 교정본에서 빼고, 이음말은 맞는 영어로. 사전이 한 낱말만 겹쳐 엉뚱한 숙어를 고르던 것도 막는다. 인증 단어 수(koMixCertWords)는 그대로 둔다
one("function koMixApply(t){", """const KO_FILL=/^(?:음+|어+|그+|저+|아+|막|뭐지|뭐더라|뭐였지|뭐라\\s?하지|뭐라고\\s?하지|영어로\\s?뭐지|영어로\\s?뭐더라|뭐였더라|뭐라\\s?그러지|뭐라고\\s?해야\\s?하지|어떻게\\s?말하지|어떻게\\s?말해야\\s?하지|영어로\\s?뭐라고\\s?하지|있잖아|잠깐만|잠시만|아니)$/;
const KO_LINK={그냥:'just',이제:'now',근데:'but',그런데:'but',하지만:'but',그래서:'so',그러니까:'so',그리고:'and',왜냐하면:'because',진짜:'really',정말:'really',약간:'kind of',솔직히:'honestly',아무튼:'anyway',갑자기:'suddenly',어제:'yesterday',오늘:'today'};
function koMixSay(ko,pres){
 let w=String(ko||'').trim().split(/\\s+/).filter(Boolean),pre='';const src=w.join(' ');
 if(KO_FILL.test(src))return {ko:src,en:'',drop:true};
 for(let ch=true;ch&&w.length;){ch=false;
  if(KO_FILL.test(w[0])){w.shift();ch=true}
  else if(w.length>1&&KO_FILL.test(w.slice(-2).join(' '))){w=w.slice(0,-2);ch=true}
  else if(w.length>1&&KO_FILL.test(w[w.length-1])){w.pop();ch=true}}
 if(!w.length)return {ko:src,en:'',drop:true};
 const link=x=>Object.prototype.hasOwnProperty.call(KO_LINK,x)?KO_LINK[x]:'';
 if(w.every(link))return {ko:w.join(' '),en:w.map(link).join(' '),ex:'',why:'이럴 때 쓰는 말이야',src:'mix'};
 {const c=window.KO_SAY&&window.KO_SAY(w,pres);if(c&&c.verb){c.ko=w.join(' ');return c}}
 if(window.KO_PIECE){const j=link(w[0])&&w.length>1&&!/^(?:어제|오늘|진짜|정말)$/.test(w[0])?1:0,c=window.KO_PIECE(w.slice(j),pres,koMixSay);if(c){if(j)c.en=link(w[0])+' '+c.en;c.ko=w.join(' ');return c}}
 if(/^야근(?:했|해|하)/.test(w[w.length-1])&&w.slice(0,-1).every(link)){const t=w.slice(0,-1).filter(x=>/^(?:어제|오늘)$/.test(x)).map(link).join(' ');return {ko:w.join(' '),en:'I worked late'+(t?' '+t:''),ex:'',why:'야근하다 = work late',src:'mix'}}
 let r=koMixResolve(w.join(' '));
 if((!r||r.src!=='mix')&&window.KO_SAY){const j=link(w[0])&&w.length>1&&!/^(?:어제|오늘|진짜|정말|그냥)$/.test(w[0])?1:0,c=window.KO_SAY(w.slice(j),pres);if(c){if(j)c.en=link(w[0])+' '+c.en;c.ko=w.join(' ');return c}}
 if(link(w[0])&&w.length>1&&(!r||r.src!=='mix')){const q=koMixResolve(w.slice(1).join(' '));if(q&&q.src==='mix'){pre=link(w[0]);r={...q,ko:w.join(' '),en:pre+' '+(/^I\\b/.test(q.en)?q.en:q.en[0].toLowerCase()+q.en.slice(1))}}}
 if(r&&r.src==='dict'){const n=String(r.why||'').replace(/^사전 뜻: /,'').split(/[,\\/·;()~]+/).map(x=>x.trim().split(/\\s+/).filter(Boolean).length).filter(Boolean);if(n.length&&Math.min(...n)>w.length)r=null}
 if(r&&r.src==='word'&&/(?:^| )(?:있|없)는 /.test(w.join(' ')))r=null; // 혼자 있는 시간 → I there is time 막기 (R-104)
 if(r&&r.src==='word'&&/(?:서|고|면|지만|니까|는데|려고)$/.test(w[w.length-1])&&!koWord(w[w.length-1]))r=null; // 뜻이 반만 남는 것보다 한국어 그대로가 낫다
 if(r&&r.src==='word'&&w.some(x=>!link(x)&&!KO_FILL.test(x)&&!koWord(x)))r=null; // 모르는 낱말이 섞였으면 한국어 그대로(약속을 취소했어 → Plans 막기, R-031)
 return r}
function koMixApply(t){
 const pres=/\\b(?:usually|always|often|sometimes|these days|every (?:day|morning|night|week|weekend))\\b/i.test(t)&&!/\\b(?:yesterday|last|ago|did|was|were|went)\\b/i.test(t);""")
one("  const r=koMixResolve(sg.ko);out+=t.slice(at,sg.i);\n", "  const r=koMixSay(sg.ko,pres);out+=t.slice(at,sg.i);\n  if(r&&r.drop){out=out.replace(/ +$/,' ');at=sg.i+sg.len;while(t[at]===' ')at++;return}\n")
# R-077: 막힌 한국어가 다른 뜻으로 바뀌지 않게. 낱말 하나만 겹친 사전 뜻(사람이 많아 → picky eater)과 '에 있어'(집에 있었어 → I have home)를 막고, 못 알아들은 말 가운데 낱말 하나만 영어로 바꾸지 않는다
one("return best&&best.cover>=0.5?", "return best&&best.cover>=.99?")
one(' if(/없어|없다|없었/.test(txt)&&noun)return {en:"I don\'t have "+noun,', ' if(/있|없/.test(txt)&&nouns[0]&&/(?:에|에서)$/.test(nouns[0].t))return null;\n if(/없어|없다|없었/.test(txt)&&noun)return {en:(/없었/.test(txt)?"I didn\'t have ":"I don\'t have ")+noun,')
one(' if(/있어|있다|있었/.test(txt)&&noun)return {en:"I have "+noun,', ' if(/있어|있다|있었/.test(txt)&&noun)return {en:(/있었/.test(txt)?"I had ":"I have ")+noun,')
# 교정본에서 한국어를 바꾼 자리에도 형광펜과 이유 (R-078)
one("out+=rep;parts.push({...sg,...r});", "out+=rep;parts.push({...sg,...r,rep,say});")
one(" return{sents,items,plain:sents.map(z=>z.map(y=>y.t).join('')).join(' ')}}", """ let kq=km.parts.filter(p=>p.rep&&p.rep.trim()).map(p=>({t:p.rep.replace(/[\\s,.…]+$/,''),why:'내가 한 말: '+p.ko}));
 const ksents=sents.map(z=>z.flatMap(y=>{if(y.mark||!kq.length)return [y];const o=[];let t=y.t;while(kq.length){const k=kq[0],i=t.toLowerCase().indexOf(k.t.toLowerCase());if(i<0)break;kq.shift();if(i)o.push({t:t.slice(0,i)});o.push({t:t.slice(i,i+k.t.length),mark:true,why:k.why});t=t.slice(i+k.t.length)}if(t)o.push({t});return o}));
 return{sents,items,ksents,plain:sents.map(z=>z.map(y=>y.t).join('')).join(' ')}}""")
one(" c.sents.forEach((z,k)=>{const ln=mk('span','tline');const it=c.items.find(x=>x.coach===z);z.forEach(y=>", " c.sents.forEach((z,k)=>{const ln=mk('span','tline');const it=c.items.find(x=>x.coach===z);(c.ksents?c.ksents[k]:z).forEach(y=>")
# R-132: hanged out → hung out, very fun and exciting trip을 반만 바꾸지 않기
one("'hang'+({ed:'ed',ing:'ing',s:'s'}[(m[1]||'').toLowerCase()]||'')+' out with '", "({ed:'hung',ing:'hanging',s:'hangs'}[(m[1]||'').toLowerCase()]||'hang')+' out with '")
one(r"[/\bit was very fun\b/gi,", r"[/\bit was very fun\b(?! and \w+ (?:time|day|experience|trip|weekend|week|memory|movie|place)\b)/gi,")
# 고친 곳이 한 문장 가까이 길면(last month I went … and we eat) 바뀐 자리만 남긴다 (R-134)
one("taken.sort((a,b)=>a.i-b.i);\n  let segsOut=[]", """taken.sort((a,b)=>a.i-b.i);
  taken.forEach(z=>{if(z.k!=='rule'||!z.to)return;const A=s0.slice(z.i,z.i+z.len).split(' '),B=z.to.split(' ');if(A.length<7||B.length<3)return;let p=0,q=0;const e=(x,y)=>x.toLowerCase()===y.toLowerCase();
   while(p<A.length-1&&p<B.length-1&&e(A[p],B[p]))p++;while(q<A.length-1-p&&q<B.length-1-p&&e(A[A.length-1-q],B[B.length-1-q]))q++;
   p=Math.max(0,p-1);q=Math.max(0,q-1);if(p+q<3)return;const h=A.slice(0,p).join(' ').length+(p?1:0),me=A.slice(p,A.length-q).join(' ');z.i+=h;z.len=me.length;z.hit=me;z.to=B.slice(p,B.length-q).join(' ')});
  let segsOut=[]""")
# 고친 곳은 넷까지만 보여 준다. 더 있으면 `4곳` 대신 `먼저 볼 4곳` (R-135)
one(" if(n)n.textContent=items.length+'곳 · 내 말 → 코치';", " let all=0;if(!(toneLive&&tk.tone)&&!aiOf(tk,cur))try{all=correctText(cur,tk.segments||[]).ksents.flat().filter(y=>y.mark).length}catch(e){}\n if(n)n.textContent=(all>items.length?'먼저 볼 ':'')+items.length+'곳 · 내 말 → 코치';")
# didn't·don't가 있으면 낱말만 늘어놓은 것이 아니다(my boss didn't angry → I'd like to talk about boss 막기, R-132)
one("w.some(x=>FRAG_VERBS.has(x.toLowerCase()))", "w.some(x=>FRAG_VERBS.has(x.toLowerCase())||/n't$/i.test(x))")
# 내 말 확인: 위의 인증 칸은 실제 인증과 같은 셈(한국어도 영어로 바꿔 셈), 아래는 영어 낱말과 막힌 곳 수 (R-079)
one("ko=(t.match(/[가-힣]+/g)||[]).length;$('#revCount').textContent=w+'단어'+(ko?' · 한국어 '+ko+'곳':'')}", "ko=koSegments(t).filter(x=>!KO_FILL.test(x.ko)).length,c=$('#revCount');c.dataset.w=certWordCount(t);c.textContent=(ko?'영어 ':'')+w+'단어'+(ko?' · 한국어 '+ko+'곳':'')}")
one("  const r=koMixResolve(sg.ko);if(r&&r.en)out.push(r);", "  let r=koMixSay(sg.ko);const c=r&&r.en&&(ap=ap||koMixApply(String(text||'')).parts).find(x=>x.say&&x.ko===sg.ko);if(c)r={...r,en:c.say};if(r&&r.en)out.push(r);")
one(" const seen=new Set(),out=[];\n koSegments(", " const seen=new Set(),out=[];let ap=null;\n koSegments(")
# 내 말 확인: 말한 토막마다 줄을 바꿔 보여 주고, 고친 뒤에는 그 줄을 문장으로 본다 (R-032)
one(" $('#revTx').value=nlSentences(p.text||'');revCount();", " $('#revTx').value=revLines(p);revCount();")
one("function openTranscriptReview(s){", """function revLines(p){const g=(p.segments||[]).map(x=>String(x).replace(/\\s+/g,' ').trim()).filter(Boolean),t=flatText(p.text);
 if(g.length>1&&g.join(' ').toLowerCase()===t.toLowerCase()){const l=sentencesOf(t,g);if(l.length>1)return l.map(x=>x.s).join('\\n')}
 return nlSentences(p.text||'')}
function openTranscriptReview(s){""")
one(" const take={blob:p.blob,mime:p.mime,secs:p.secs,text:t,segments:p.segments,", " const ln=String(text==null?'':text).split(/\\n+/).map(x=>x.replace(/\\s+/g,' ').trim()).filter(Boolean),sg0=(p.segments||[]).join(' ').replace(/\\s+/g,' ').trim();\n const take={blob:p.blob,mime:p.mime,secs:p.secs,text:t,segments:ln.length>1&&sg0.toLowerCase()!==t.toLowerCase()?ln:p.segments,")
# 녹음하다 앱이 닫혀도 그때까지 한 말을 남긴다 (R-030): 3초마다, 1분을 넘긴 순간, 화면을 떠날 때, 말이 멈췄을 때 임시본(revdraft)에 적어 둔다.
# 다시 열면 1분·25단어를 넘긴 것은 홈의 `이어서 확인하기`, 못 넘긴 것은 인증 없이 지난 기록으로
one("function record(){\n", """let recDraftT=0,recDraft1=false;
function saveRecDraft(force){
 if((phase!=='rec'&&phase!=='pause')||!cur||cur.kind==='seereal'||cur.kind==='photo'||cur.appendRun||cur._short||(cur.takes&&cur.takes.length)||!rec||!evaWords())return;
 const now=Date.now();if(!force&&now-recDraftT<3000)return;recDraftT=now;
 const mime=rec.mimeType||'audio/webm',el=phase==='pause'?(certOpen?certPausedEl:silPausedEl):(performance.now()-t0)/1000,seg=[...finals,interim].map(x=>String(x).replace(/\\s+/g,' ').trim()).filter(Boolean);
 const r=revDraftRec(Object.assign({},cur,{_pending:{blob:chunks.length?new Blob(chunks,{type:mime}):null,mime,secs:Math.max(1,Math.min(dur||TALK_MAX,Math.round(el||0))),text:seg.join(' '),segments:seg,ts:now,wave:waveBuckets(recAmp)}}));
 if(r){r.cut=true;idb.put(r).catch(()=>{})}
}
function dropRecDraft(){recDraftT=0;recDraft1=false;if(revDraft)idb.put(revDraft).catch(()=>{});else idb.del(REV_DRAFT_ID).catch(()=>{})}
function keepCutDraft(){ // 앱을 열 때 한 번
 const d=revDraft;if(!d||!d.cut)return;const p=d.pending,w=certWordCount(p.text||'');
 if(p.secs>=CERT_SEC&&w>=WORD_TARGET){delete d.cut;d.session.mode=p.secs>=REWARD_2MIN?120:60;idb.put(d).catch(()=>{});return}
 const s=Object.assign({},d.session,{mode:60,minW:WORD_TARGET,words:(String(p.text).match(/[A-Za-z']+/g)||[]).length,certWords:w,noCert:true,takes:[{blob:p.blob,mime:p.mime,secs:p.secs,text:p.text,segments:p.segments,ts:p.ts,wave:p.wave}]});
 delete s._short;revDraft=null;
 idb.put(s).then(()=>idb.del(REV_DRAFT_ID)).catch(()=>{});
 sessions=[s,...sessions.filter(x=>x.id!==s.id)];
 setTimeout(()=>toast('말하다가 앱이 닫혔네. 그때까지 한 말은 지난 기록에 남겨 뒀어',4200),1200);
}
addEventListener('pagehide',()=>{try{saveRecDraft(true)}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{saveRecDraft(true)}catch(e){}});
function record(){
 dropRecDraft();
""")
one("  if(!see){if(isRec&&!silPause){", "  if(isRec){const one=el>=CERT_SEC+.5&&!recDraft1;if(one)recDraft1=true;saveRecDraft(one)}\n  if(!see){if(isRec&&!silPause){")
one("function cancel(){\n", "function cancel(){\n if(phase==='rec'||phase==='pause')dropRecDraft();\n")
one("sessions=all.filter(x=>x&&x.kind!=='srdraft'&&x.kind!=='revdraft');", "sessions=all.filter(x=>x&&x.kind!=='srdraft'&&x.kind!=='revdraft');keepCutDraft();")
# 연속·주간 축하 카드: 말한 날은 당근(은진님 11번), 방금 말한 뒤라면 큰 단추는 늘 `교정본 보기` (R-033)
one("const c=mk('span','c');if(on||today)c.innerHTML=CHEER_CHECK_SVG;", "const c=mk('span','c');if(on)c.append(carrotImg());")
one("mkH('button','ch-btn-primary','오늘 기록 보기'+CHEER_ARROW_SVG)", "mkH('button','ch-btn-primary',(cheerPendingResolve?'교정본 보기':'오늘 기록 보기')+CHEER_ARROW_SVG)")
one("pri.onclick=()=>cheerShareWeekly(a);\n", "pri.onclick=()=>cheerShareWeekly(a);\n if(cheerPendingResolve){pri.innerHTML='교정본 보기'+CHEER_ARROW_SVG;pri.onclick=()=>cheerClose('correct')}\n")
one("gh.onclick=()=>cheerSwitchWeek(isCur?kOf(dnum(wk)-7):curWk);\n", "gh.onclick=()=>cheerSwitchWeek(isCur?kOf(dnum(wk)-7):curWk);\n if(cheerPendingResolve){gh.textContent='리포트 자랑하기';gh.onclick=()=>cheerShareWeekly(a)}\n")
one("else if(/^[A-Z][a-z]/.test(rep)&&!/^I\\b/.test(rep))rep=rep[0].toLowerCase()+rep.slice(1);\n", """else if(/^[A-Z][a-z]/.test(rep)&&!/^I\\b/.test(rep)&&!r.noun)rep=rep[0].toLowerCase()+rep.slice(1);
   /* 앞에 이미 한 말(because, I)은 두 번 하지 않는다. I 다음에 막혔으면 마디를 I 앞으로 옮긴다 */
   /* to·will 뒤에는 동사만, was·I'm 뒤에는 형용사만 붙인다. 맞는 꼴이 없으면 한국어 그대로 둔다 (R-031) */
   /* R-104: 앞에 이미 한 I hope·I don't know·when I는 두 번 하지 않는다 */
   const nx=t.slice(sg.i+sg.len),subj=/^\\s*(?:I|I'm|we|they|he|she|it|my)\\b/i.test(nx);
   {const u=/\\b(I (?:hope|don't know|have|think|like|need|spend|spent))\\s*$/i.exec(out);if(u&&rep.toLowerCase().startsWith(u[1].toLowerCase()+' '))rep=rep.slice(u[1].length+1);
    if(r.and&&/^\\s*(?!(?:and|then|but|so|because)\\b)[a-z]/i.test(nx))rep+=' and';
    if(r.noun&&rep==='the trip'&&/\\b(?:like|love|enjoy)\\s*$/i.test(out))rep='traveling';
    const q=/\\b(when|if)\\s+(?:I\\s+)?$/i.exec(out);if(q&&/^(?:when|if) /i.test(rep)){out=out.slice(0,q.index);if(!out.trim())rep=cap1(rep);if(subj)rep+=','}
    const d=/\\bI (?:didn't|couldn't|don't|can't)\\s*$/i.exec(out);if(d&&/^I (?:didn't|couldn't|don't|can't) /.test(rep)||/\\bI have\\s*$/i.test(out)&&/^I (?:don't|didn't) have /.test(rep))out=out.replace(/I (?:\\S+)\\s*$/i,'')}
   const BEX=/\\b(?:(?:makes?|made|making) (?:me|us|him|her|them|you)|i'm|am|was|is|it's|were|are|feel|felt|so|very|really)(?: (?:always|usually|often|sometimes|still|also|really|very|so|just))*\\s*$/i,ART=/\\b(a|an|the|my|our|your|his|her|their|this|that)\\s*$/i.exec(out);let no=null;
   /* was·very 뒤에서 막혔으면 형용사 꼴을 한 번 더 찾는다(very 피곤했어 → very tired, R-077) */
   if(!r.adj&&BEX.test(out)&&window.KO_SAY){const q=window.KO_SAY(sg.ko.split(/\\s+/),pres);if(q&&q.adj)r.adj=q.adj}
   /* so·too·very 뒤에서 막혀 '~해서'라고 하면 because를 빼고 이어 붙인다(so 피곤해서 I went… → so tired that I went…, R-133) */
   let say='';const sz=/\\b(so|too|very|really)\\s*$/i.exec(out),sj=sz&&/서$/.test(sg.ko.trim())&&/^because (?:I|it|traffic|(?:the|my) \\w+)(?: was| is|'m|'s) (?:so |very |really )?([a-z][a-z ]*)$/i.exec(r.en);
   const wz=!sj&&/\\b(I|he|she|we|they) (was|am|were|are|'m)(?: (?:um+|uh+|hmm+|er+))*\\s*$/i.exec(out),wj=wz&&/서$/.test(sg.ko.trim())&&/^because (?:I|he|she|we|they)(?: was| is| were| are|'m) ((?:so |very |really )?[a-z][a-z ]*)$/i.exec(r.en);
   if(sj){rep=sj[1]+(subj?(/^so$/i.test(sz[1])?' that':', so'):'');say=sz[1].toLowerCase()+' '+rep.replace(/, so$/,'')}
   else if(wj){out=out.slice(0,wz.index)+wz[1]+' '+wz[2]+' ';rep=wj[1]+(subj?', so':'');say=wz[1]+' '+wz[2]+' '+rep.replace(/, so$/,'')}
   else if(/\\b(?:to|will|can|can't|could|couldn't|should|would|might|must|don't|didn't|doesn't|i'll|let's|gonna)\\s*$/i.test(out)){
    const mo=/\\b(can|can't|could|couldn't|will|don't|didn't)\\s*$/i.exec(out);
    /* like to 집에서 쉬는 거 → like resting at home, want to 집에서 쉬는 거 → want to rest at home (R-196) */
    const lt=/\\b(like|love|hate|prefer|want|need)s?\\s+to\\s*$/i.exec(out),gr=/^([a-z]{2,})ing\\b/.exec(rep);
    if(lt&&!r.base&&(r.noun||gr||/^time\\b/.test(rep))&&!/^(?:I|I'm|it|it's|because|after|before)\\b/i.test(rep)){
     if(gr&&/^(?:want|need)$/i.test(lt[1])){const q=gr[1];rep=(/([bgmnpt])\\1$/.test(q)?q.slice(0,-1):/^(?:tak|mak|hav|writ|driv|danc|hik|bak|us|com|rid|clos|chang|leav|mov|liv)$/.test(q)?q+'e':q)+rep.slice(gr[0].length)}
     else out=out.replace(/to\\s*$/i,'')}
    else if(r.base)rep=r.base;else if(mo&&rep.toLowerCase().startsWith('i '+mo[1].toLowerCase()+' '))rep=rep.slice(mo[1].length+3);else if(/^I (?:want|have|need|wanted|had|decided) to |^I (?:will|can|could) /i.test(rep))rep=rep.replace(/^I (?:\\w+ to|will|can|could) /i,'');
    else if(/^(?:I|I'm|it|it's|because|after|before)\\b/i.test(rep)||/\\b(?:is|was)\\b/.test(rep)){out+=sg.ko;at=sg.i+sg.len;return}
   }else if(r.adj&&BEX.test(out))rep=/\\b(?:so|very|really)\\s*$/i.test(out)?r.adj.replace(/^(?:so|very|really) /,''):r.adj;
   else if(/^I(?:'m)? /.test(rep)&&(no=/(^|\\s)I(?:'m| am| was)(?: (?:so|very|really|always|just|still))*\\s*$/i.exec(out)))out=out.slice(0,no.index)+no[1];
   else if(subj&&/\\b(?:was|is)\\s*$/i.test(out)&&!/\\bI was\\s*$/i.test(out)&&/^(?:because|after|when) /.test(rep)){out=out.replace(/\\s+$/,'')+'… ';rep+=','} /* my weekend was… because I'm so busy, I can't … */
   else if(/^(?:I(?:'m)?|(?:the|my) \\w+ (?:is|was|ran)) /.test(rep)&&/\\b(?:was|is|are|were)\\s*$/i.test(out))out=out.replace(/\\s+$/,'')+'… '; /* my weekend was… I stayed home */
   else if(r.noun&&/\\b(?:have|has|had)(?: an?)?\\s*$/i.test(out)&&/plans$/.test(rep)){out=out.replace(/\\ban?\\s*$/i,'');rep='plans'}
   else if(r.noun&&/^an? /.test(rep)&&/\\b(?:my|our) (?:team|company|family)\\s*$/i.test(out))rep=rep.replace(/^an? /,'');
   else if(r.noun&&/\\bby\\s*$/i.test(out)&&/^(?:an?|the) (?:subway|bus|taxi|train|plane)$/.test(rep))rep=rep.replace(/^\\w+ /,'');
   else if(r.noun&&rep==='the doctor'&&/\\b(?:at|in|near)\\s*$/i.test(out))rep='the hospital';
   else if((r.noun||/^(?:a|an|the|my) /i.test(rep))&&ART){const aan=/^an?$/i.test(ART[1]);rep=rep.replace(/^(?:a|an|the|my) /i,'');if(aan)out=out.slice(0,ART.index)+(/^(?:plans|clothes|shoes|people|foreigners)$|^[A-Z]/.test(rep)?'':(/^[aeio]/i.test(rep)?'an ':'a '))}
   if(/\\bbecause\\s*$/i.test(out))rep=rep.replace(/^because /,'');
   /* 앞에 주어를 이미 말했으면 I·it을 또 붙이지 않는다(my friends 선물을 줬어 → my friends gave a gift). 맞는 꼴을 모르면 한국어 그대로 */
   const SB=/(?:^|[.!?\\u2028,]|\\b(?:and|but|so|because|then|when|think|that))\\s*((?:my|our|his|her|the|this|these) [a-z]+|we|they|he|she|you)\\s*$/i.exec(out);
   if(SB&&!/^(?:this|these|the) (?:morning|afternoon|evening|week|weekend|month|year|summer|winter|days|time|day)$/i.test(SB[1])&&/^(?:I|it)\\b/.test(rep)){const pl=/^(?:we|they|you)$/i.test(SB[1])||/[^s]s$/.test(SB[1]);
    if(/^(?:I'm|it's) /.test(rep))rep=(pl?'are ':'is ')+rep.replace(/^\\S+ /,'');else if(/^(?:I|it) was /.test(rep))rep=(pl?'were ':'was ')+rep.replace(/^\\w+ was /,'');
    else if(/^I /.test(rep)&&(r.past||pl))rep=rep.slice(2);else if(/^I /.test(rep)){out+=sg.ko;at=sg.i+sg.len;return}}
   const LEAD=/^(?:\\w+ )?(?:because|after|before|as soon as|on my way)\\b/i,I0=/(^|\\s)(I(?: (?:usually|always|often|sometimes|just|was|am))?)\\s*$/.exec(out),more=/^\\s*[a-z]/i.test(t.slice(sg.i+sg.len));
   if(I0&&LEAD.test(rep)&&more){out=out.slice(0,I0.index)+I0[1];if(!out.trim()||/[.!?]\\s*$/.test(out))rep=cap1(rep);rep+=','+(subj?'':' '+I0[2])}
   else if(/\\bI(?: (?:usually|always|often|sometimes|also|just|never))?\\s*$/.test(out))rep=rep.replace(/^I /,'');
   else if((atStart||/\\u2028 *$/.test(out))&&LEAD.test(rep)&&more)rep+=',';
""")
one("if(isFragmented(t)&&!(km.parts.length&&hasEv(t))){", "if(isFragmented(t)&&!(km.parts.length&&(hasEv(t)||km.parts.some(p=>p.verb||p.adj||/^(?:\\w+ )?(?:because|after) \\w+ /i.test(p.en))))){")
one("if(w.length<=3)return true;", "if(w.length===3&&/^(?:is|was|are|were|am)$/i.test(w[1])&&/^[a-z]+$/i.test(w[0])&&/^[a-z]+$/i.test(w[2]))return false;\n if(w.length<=3)return true;")
one("const FRAG_STOP=new Set('a an the", "const FRAG_STOP=new Set('um uh hmm a an the")
# R-198: AI 교정은 이제 Google Gemini로 간다. 동의 창이 받는 곳을 바르게 말하게
one("보내는 것: 받아쓰기 글자, 질문. 받는 곳: Supabase(횟수 확인), Anthropic(교정). 로그인 없이 익명 계정으로 하루 1회 무료야.", "보내는 것: 받아쓰기 글자, 질문. 받는 곳: Supabase(횟수 확인), Google Gemini(교정). 보낸 글은 Google이 제품 개선에 쓸 수 있으니 개인정보는 빼고 말해 줘.")
# R-200: 무료 AI가 다 찼을 때. 까닭과 다음에 보이는 것, 내 횟수가 안 준 것을 말한다
one("busy:'지금은 AI 코치가 쉬는 중이야. 기본 코치 피드백을 보여 줄게'", "busy:'지금 AI 교정을 쓰는 사람이 많아. 기본 교정으로 보여 줄게. 네 횟수는 그대로야'")
one('AI 코치 교정</th><td>하루 1회</td>','AI 코치 교정</th><td>하루 3회</td>')
# R-028: 겁주는 말('실패')과 막혔을 때 다음에 할 일이 없는 안내를 고친다. 저장 알림의 당근 수는 축하 화면과 따로 세서(전원 퀘스트가 섞임) 뺀다
one("'어제 인증을 놓쳤어 · 쉬기를 다 써서 챌린지 실패로 기록됐어. 오늘 다시 가자!'", "'어제는 못 했네. 연속은 오늘 1일부터'")
one("(gain>0?`저장 완료! 당근 +${gain} · 피드백은 마이 → 지난 기록에서 볼 수 있어`:'저장 완료! 피드백은 마이 → 지난 기록에서 볼 수 있어')", "'저장했어. 교정은 마이의 지난 기록에서 볼 수 있어'")
s = s.replace("'이 브라우저는 녹음을 지원하지 않아'", "'여기서는 녹음이 안 돼. Safari나 Chrome에서 열어 줘'")
s = s.replace("'이 브라우저에선 음성 인식이 지원되지 않아'", "'여기서는 내 말을 알아듣지 못해. 듣고 따라 말해 봐'")
s = s.replace("'재생할 수 없어'", "'재생이 안 돼. 다시 눌러 볼래?'").replace("'재생하지 못했어'", "'재생이 안 돼. 다시 눌러 볼래?'")
s = s.replace("'삭제를 저장하지 못했어'", "'못 지웠어. 다시 눌러 볼래?'").replace("'되돌리지 못했어'", "'못 되돌렸어. 다시 눌러 볼래?'")
one("'내보내지 못했어'", "'백업을 못 만들었어. 폰에 남은 공간을 보고 다시 눌러 줘'")
one("'임시저장을 기기에 저장하지 못했어'", "'임시저장을 못 했어. 폰에 남은 공간을 봐 줘'")
# R-029: 기록이 하나도 없을 때 찾기 칸과 못 누르는 단추를 숨긴다. 홈 시리얼로그 소개는 360px에서 '30초'만 떨어지지 않게 줄인다
one("'진짜 내 일상을 영어로 짧게 남기는 기록 · 사진 한 장, 최대 30초'", "'지금 이 순간을 영어로 짧게. 사진 한 장, 최대 30초'")
one(" const all=sessions.filter(s=>s&&(s.takes||[]).length);\n // v264 (Q-106): 검색어가", " const all=sessions.filter(s=>s&&(s.takes||[]).length);\n document.body.classList.toggle('norec',!all.length);\n // v264 (Q-106): 검색어가")
one(" if(!list.length){h.append(mk('div','card empty','첫 녹음을 하면 여기에 쌓여'));return}", " if(h.id==='hist')document.body.classList.toggle('norec',!sessions.some(s=>(s.takes||[]).length));\n if(!list.length){h.append(mk('div','card empty','첫 녹음을 하면 여기에 쌓여'));return}")
one("$('#wReview').disabled=!rvN;", "$('#wReview').disabled=!rvN;$('#wReview').hidden=!rvN;$('#secPlanted').hidden=!all.length&&!rvN;")
one("'피드·피드백·사전에서 '", "'교정본·피드·사전에서 '")
# 첫 교정 뒤 난이도 묻기(둘 다 좋다고 봐서 모두에게): 하나만 묻고, 답은 '한 단계 올려 말하기' 표현을 고르는 데만 쓴다. st.ui.lvAsk = 물어봤음
one("function renderLevelUp(text){\n const box=$('#levelUpCard');if(!box)return;\n", """function lvAskCard(text){
 const old=$('#lvAsk');if(old)old.remove();const box=$('#moreDet');
 if(!ds||isSeeReal(ds)||doneIsPast()||st.ui.lvAsk||wordsOf(text||'').length<WORD_TARGET)return;
 const w=mk('div','v2lvask'),r=mk('div','v2lvr');w.id='lvAsk';w.append(mk('b',null,'오늘 영어 난이도, 어땠어?'),r);
 [['쉬워','high','알겠어. 다음엔 더 어려운 표현을 골라 줄게'],['딱 좋아','mid','좋아. 지금처럼 골라 줄게'],['어려워','low_mid','알겠어. 다음엔 더 쉬운 표현을 골라 줄게']].forEach(([t,lv,say])=>{
  const b=mk('button',null,t);b.type='button';b.onclick=()=>{st.ui.lvAsk=1;const p=levelProfile();st.levelProfile={...p,currentLevel:lv,profileSet:true};saveSt();
   w.textContent='';const m=mk('p',null,say);m.setAttribute('role','status');w.append(m)};r.append(b)});
 box.before(w)}
function renderLevelUp(text){
 try{lvAskCard(text)}catch(e){}
 const box=$('#levelUpCard');if(!box)return;
""")
# R-044: 내 스터디 방/전체가 Today's Topic에서는 아무것도 안 바꿨다. 나만 말한 날에 '먼저 답변을 남겨 봐'라고 하지 않는다
one("function renderSharedList(box,inline){\n const {sq,list,mine,total}=sharedFeed();", "function renderSharedList(box,inline){\n const {sq,list:listAll,mine,total}=sharedFeed(),LV=window.TGLIVE&&window.TGLIVE.on(),roomV=!LV&&feedMode==='room'&&challengeOn(),roomI=roomV?new Set(boardMembers().map(m=>m.id)):null,list=roomV?listAll.filter(x=>roomI.has(x.m.id)):listAll;")
one("if(!locked&&list.length)sub.append(mk('p',null,`멤버 ${list.length}명이 이 질문으로 말했어 · 표현을 심고 바로 말해 봐!`));", "if(!locked&&list.length)sub.append(mk('p',null,DEBUG||LV?`멤버 ${list.length}명도 말했어. 마음에 드는 표현은 심어 봐`:`아직은 예시 답 ${list.length}개야. 마음에 드는 표현은 심어 봐`));")
one("isToday?'아직 이 질문으로 말한 멤버가 없어. 먼저 답변을 남겨 봐!':'이 질문으로 말한 멤버는 없었어'));", "isToday?mine.length?(roomV?'우리 방에서는 ':'')+'아직 나만 나눴어. 친구가 나누면 여기에 보여':'이 질문으로 말한 멤버는 아직 없어':'이 질문으로 말한 멤버는 없었어'));\n if(!locked&&roomV&&!list.length&&listAll.length){const al=mk('button','shall',`전체 답변 ${listAll.length}개 보기`);al.type='button';al.onclick=()=>{feedMode='all';renderFeed()};sub.append(al)}")
# R-042: 아래 안내 글(.fend)은 99zstudy.css에서 감춘다
# R-041: 숫자만 가는 시계 대신 홈과 같은 '22:40 남음'. 잠금 글도 고른 범위에 맞춘다
one("return pad(Math.floor(ms/36e5))+':'+pad(Math.floor(ms%36e5/6e4))+':'+pad(Math.floor(ms%6e4/1e3)) };", "return pad(Math.floor(ms/36e5))+':'+pad(Math.floor(ms%36e5/6e4))+' 남음' };")
one("mk('b',null,'오늘 내 시리얼로그를 남기면 모두의 진짜 일상이 열려')", "mk('b',null,roomView?'오늘 내 시리얼로그를 남기면 스터디 멤버들 것도 열려':'오늘 내 시리얼로그를 남기면 모두의 것이 열려')")
# 주 7일 챌린지: 주마다 공짜로 쉬던 것은 없다 (은진님 2027-01-01, R-043). 쉬기는 아래 쉬기권으로만. 지난 쉬기 기록(restWeeks, restLog)은 지우지 않고 셈에만 안 쓴다. 7칸은 공평하게 1/4(월) 주부터
one("const REST_MAX=2;", "const REST_MAX=0;\nconst weekGoal=()=>weekKey(todayKey())>='2027-01-04'?7:5;")
one("const isResting=()=>st.restToday===todayKey();", "const isResting=()=>REST_MAX>0&&st.restToday===todayKey();")
one("dv[y]='fail';saveSt();setTimeout(()=>toast('어제는 못 했네. 연속은 오늘 1일부터'),600);", "dv[y]='fail';saveSt();if(!(st.shop.shieldDays||[]).includes(y))setTimeout(()=>toast('어제는 못 했네. 연속은 오늘 1일부터'),600);")
s = s.replace(' card.append(ticketEl());\n', '')
one("const wd=Math.min(5,weekDone()),t=restTickets();", "const wg=weekGoal(),wd=Math.min(wg,weekDone());")
one("`${n}명 · 이번 주 ${wd}/5 · `),mk('span','nw',`쉬기 ${t.left}/${t.max}`)", "`${n}명 · 매일 1분 · `),mk('span','nw',`쉬기권 ${st.shop.shields}장`)")
one("`이번 주 인증 ${wd}/5`);\n  for(let i=0;i<5;i++)", "`이번 주 말한 날 ${wd}/${wg}`);dots.style.setProperty('--n',wg);\n  for(let i=0;i<wg;i++)")
one("mk('b',null,'이번 주 인증'),mk('span',null,`${wd}/5 · 5칸 채우면 성공`)", "mk('b',null,'이번 주 말한 날'),mk('span',null,`${wd}/${wg}일`)")
one("mk('span','chrsum','주 5회 · 일 20:00 마감')", "mk('span','chrsum','매일 1분 · 일 20:00 마감')")
one("<li><b>월요일 시작</b><span>최소 주 5회 인증 · 최대 쉬기 2회</span></li>", "<li><b>월요일부터 일요일까지 매일 1분</b><span>못 한 날은 쉬기권이 연속을 지켜 줘. 쉬기권이 없으면 1일부터</span></li>")
# R-039: 잘못 눌러 산 옷은 5초 안에 되돌릴 수 있다 (당근, 쿠폰, 입던 옷까지 그대로)
one("function buySet(c){const cp=", "function shopUndo(name,go){const sh=st.shop,w0=st.wallet.spent,o0=[...sh.owned],e0={...sh.equipped},c0=st.coupons,l0=(st.carrotLog||[]).length;if(go()===false||st.wallet.spent===w0)return;const cost=st.wallet.spent-w0,cp=Math.max(0,(c0||0)-(st.coupons||0)),got=sh.owned.filter(x=>!o0.includes(x));\n toast(name+' 샀어 · 당근 -'+cost,5000,{label:'되돌리기',ms:5000,fn(){const S0=st.shop;if(!got.length||!got.every(x=>S0.owned.includes(x)))return;S0.owned=S0.owned.filter(x=>!got.includes(x));Object.keys(S0.equipped).forEach(k=>{if(got.includes(S0.equipped[k]))S0.equipped[k]=o0.includes(e0[k])?e0[k]:null});st.wallet.spent=Math.max(0,st.wallet.spent-cost);if(cp)st.coupons+=cp;const L=st.carrotLog||[],i=L.map(x=>x.amt).lastIndexOf(-cost);if(i>=l0)L.splice(i,1);tryOn={};saveSt();renderChips();renderShop();toast('되돌렸어 · 당근 +'+cost)}})}\nfunction buySet(c){shopUndo(c.name,()=>buySet0(c))}\nfunction buyPart(p){shopUndo(p.name,()=>buyPart0(p))}\nfunction buySet0(c){const cp=")
one("function buyPart(p){if(owns(p)", "function buyPart0(p){if(owns(p)")
# R-006: 원서읽기 카드의 인원은 지어낸 수라 빼고, 진짜 멤버는 방에서 보인다
# 초대 링크 없이 다른 폰에서 로그인한 멤버도 '방 들어가기' (R-126)
one(" const joined=!g.lock&&guildJoined(g.id);", " const joined=!g.lock&&(guildJoined(g.id)||!!(window.TGCLUB&&g.id===window.TGCLUB.id&&window.TGCLUB.member()));")
one(" mem.append(avs,ms);\n const jb=", " if(window.TGCLUB&&g.id===window.TGCLUB.id){ms.textContent='같이 읽는 사람은 방에서 보여';mem.append(ms)}else mem.append(avs,ms);\n const jb=")
# 빈칸 문제는 뺀다: 무슨 기능인지 모르겠고 글이 많다 (은진님 2027-01-01). 심은 표현 연습만 남긴다
one(" recentFixItems(14,3).map(studioQuizItem).filter(Boolean).forEach((q,i)=>{const pos=Math.min(items.length,1+i*2);items.splice(pos,0,q)});\n return items;", " return items; // 지난 답 빈칸 문제는 섞지 않는다")
# 쉬기권 (은진님 2027-01-01: "서비스로 쉬기 2개 주고 그 뒤부터는 당근으로 사야 해"). 예전 연속 방패(st.shop.shields, shieldDays)를 그대로 쓴다: 저장 형식은 안 바뀐다
# 처음 한 번 2장, 그 뒤로는 🥕 15. 최대 2장. 못 한 날에 저절로 쓰고, 쉰 날은 연속 숫자에 더하지 않는다(2027-01-01부터). 연속 보상으로 공짜 방패를 주던 것은 뺐다
one("const SHIELD_MAX=2,SHIELD_PRICE=15;", "const SHIELD_MAX=2,SHIELD_PRICE=15,REST_FROM='2027-01-01';")
s = re.sub(r"const SHIELD_SVG='<svg[^\n]*?</svg>';", lambda m: "const SHIELD_SVG='<svg class=\"tgi\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><use href=\"#tgi-moon\"/></svg>';", s, count=1)
one(" if(st.freezes||st.frozenDays){", " if(!st.restGift){st.restGift=key(new Date());st.shop.shields=Math.max(2,+st.shop.shields||0)} // 쉬기권 2장 선물은 한 번만\n if(st.freezes||st.frozenDays){")
one("run=prev!==null&&n-prev===1?run+1:1;prev=n;", "run=prev!==null&&n-prev===1?(rec[d]||d<'2027-01-01'?run+1:run):1;prev=n;")
one("cur=0;while(has(n)){cur++;n--}", "cur=0;while(has(n)){const k=kOf(n);if(e.rec[k]||k<'2027-01-01')cur++;n--}")
one("setTimeout(()=>toast(`방패 ${gap}개로 ${run+gap}일 연속을 지켰어`),300);return}", "const rt=`쉬기권 ${gap}장으로 ${run}일 연속을 지켰어 · ${st.shop.shields}장 남음`;addNote(rt);saveSt();setTimeout(()=>toast(rt,3200),900);return}")
one(""" if(st.shop.shields>=SHIELD_MAX||!spend(SHIELD_PRICE,'연속 방패 구매'))return;
 st.shop.shields++;saveSt();renderHome()}""", """ if(st.shop.shields>=SHIELD_MAX||!spend(SHIELD_PRICE,'쉬기권'))return;
 st.shop.shields++;st.shop.restFrom=todayKey();saveSt();renderHome();renderMy();
 toast('쉬기권 샀어 · 당근 -'+SHIELD_PRICE,5000,{label:'되돌리기',ms:5000,fn(){if(st.shop.shields<1)return;st.shop.shields--;st.wallet.spent-=SHIELD_PRICE;const L=st.carrotLog||[];for(let i=L.length-1;i>=0;i--)if(L[i].label==='쉬기권'){L.splice(i,1);break}saveSt();renderHome();renderMy();if(tab==='shop')renderShop()}})}""")
one("`연속 방패 ${st.shop.shields}/${SHIELD_MAX}`),mk('small',null,'하루 빠져도 연속 유지')", "`쉬기권 ${st.shop.shields}장`),mk('small',null,'못 한 날 연속을 지켜 줘')")
one("mk('h3','shoph','연속 보호')", "mk('h3','shoph','쉬기권')")
one("`연속 방패 · 보유 ${st.shop.shields}/${SHIELD_MAX}`),mk('span',null,'하루를 빠져도 다음 날 앱을 열면 자동으로 1개를 써서 연속을 지켜. 그날 당근은 없어. 연속 3·7·50·100일에도 받아')", "`쉬기권 ${st.shop.shields}장`),mk('span',null,'못 한 날에 저절로 쓰여서 연속이 안 끊겨. 2장까지 가질 수 있어')")
one(" if(gap<1||run<1)return;\n if(gap<=st.shop.shields){", " if(gap<1||run<1)return;\n if(st.shop.restFrom&&kOf(L+1)<st.shop.restFrom)return; // 산 쉬기권은 산 날부터 쓴다. 이미 빠진 날은 못 메운다\n if(gap<=st.shop.shields){")
one("const MILE_GIFT={3:{shield:1},", "const MILE_GIFT={")
one(" 7:{title:'Week Warrior',shield:1},", " 7:{title:'Week Warrior'},")
one(" 50:{shield:1},\n 100:{title:'Century Bunny',shield:2,", " 100:{title:'Century Bunny',")
one("3:'작심삼일 돌파! 방패를 받았어'", "3:'작심삼일 돌파!'")
one("` · 방패 ${st.shop.shields}개가 있어서 하루는 지켜줘`", "` · 쉬기권 ${st.shop.shields}장 있어`")
one("lab+=' 방패로 연속 유지'", "lab+=' 쉬기권을 쓴 날'")
one("lab+=' · 방패로 연속 유지'", "lab+=' · 쉬기권을 쓴 날'")
one("TGI('shield')+' 방패'", "TGI('moon')+' 쉰 날'")
one("?'방패로 지킨 날':'쉼'", "?'쉬기권을 쓴 날':'쉼'")
one("sp.innerHTML=TGI('shield');sp.append(' 이날은 쉬었지만 방패로 연속을 지켰어')", "sp.innerHTML=TGI('moon');sp.append(' 쉬기권으로 연속을 지킨 날이야')")
# 앱을 열 때 첫 화면 0.5초 (R-160). 온보딩을 끝낸 사람에게만. 움직임은 CSS뿐이라 스크립트가 늦어도 저절로 사라진다
one("<body>\n", """<body>
<div id="v2Splash" aria-hidden="true"><b>TALK<br><mark>MORE</mark><br>GROW<br><mark>MORE</mark></b><img src="assets/v2/toki-peek.webp" alt=""></div>
<script>(function(){var q=location.search,s=null;try{s=JSON.parse(localStorage.getItem(/[?&]demo=1/.test(q)?'tgdaily-demo':'tgdaily-v1'))}catch(e){}if(/[?&]splash=1/.test(q)||s&&s.onboardingSeen&&!/[?&](debug|onboarding)=1/.test(q))document.documentElement.classList.add('sp')})()</script>
""")
# 다음 주 같이하기를 서버에 잇기 (R-168). 서버가 있으면 예약·매칭·이번 주 친구가 모두 TGLIVE.ch()에서 온다. 예시 친구는 서버가 없을 때와 체험·시험 주소에서만
one("const memberById=id=>SOC().find(m=>m.id===id)||null;", "const chLive=()=>window.TGLIVE&&window.TGLIVE.on()?window.TGLIVE.ch():window.TG_CONFIG&&window.TG_CONFIG.supabaseUrl&&!DEBUG&&!DEMO&&!window.TGLIVE?{list:[],all:[]}:null;\nconst memberById=id=>SOC().find(m=>m.id===id)||((chLive()||{}).all||[]).find(m=>m.id===id)||null;")
one("if(chPhaseForce)return chPhaseForce;const n=new Date(),", "if(chPhaseForce)return chPhaseForce;const z=new Date(),n=chLive()?new Date(z.getTime()+(540+z.getTimezoneOffset())*6e4):z,")  # 서버는 늘 한국 시간
one("const challengeReserved=()=>{", "const challengeReserved=()=>{const L=chLive();if(L)return !!L.reserved;")
one("function ensureMatch(){\n", "function ensureMatch(){\n const L=chLive();if(L)return L.next||null;\n")
one("function weekMatch(){ensureMatch();", "function weekMatch(){const L=chLive();if(L)return L.match||null;ensureMatch();")
one(" let others=SOC().filter(m=>!mt||mt.members.includes(m.id)).map(m=>({...m,me:false}));", " const L=chLive();let others=(L?L.list:SOC().filter(m=>!mt||mt.members.includes(m.id))).map(m=>({...m,me:false}));")
one("function setNudge(id,on){", "function setNudge(id,on){if(on&&chLive()&&window.TGLIVE)window.TGLIVE.poke(id);")
one("function toggleChallengeReserve(){\n", "function toggleChallengeReserve(){\n if(chLive()&&chPhase()==='open'&&window.TGV2&&window.TGV2.askRes){window.TGV2.askRes(challengeReserved());return}\n")
one("  b.classList.add('on');b.innerHTML=TGI('check');b.append(document.createTextNode(' 매칭 완료 · 월요일 시작'));", "  if(mt.solo){b.append(document.createTextNode('다음 주는 혼자 하기'));box.append(b,mk('p','chwhen','이번에는 예약한 사람이 모자랐어'));return box}\n  b.classList.add('on');b.innerHTML=TGI('check');b.append(document.createTextNode(' 매칭 완료 · 월요일 시작'));")
one(" const id=m.me?'me':m.id;\n // v225: Give-to-Get", " if(m.live&&!chkSrDone(m)){openMember(m.id);return}\n const id=m.me?'me':m.srId||m.id;\n // v225: Give-to-Get")
one("function openMember(id){", "function openMember(id){const lv=((chLive()||{}).all||[]).find(m=>m.id===id);if(lv){window.TGLIVE.person(lv);return}")
# 투데이토픽 공유: 자동으로 올리지 않고 저장할 때 고른다 (은진님)
one("if(s&&!st.social.shared[s.id]){st.social.shared[s.id]=Date.now();saveSt()}\n", "// 자동으로 피드에 올리지 않는다\n")
one("toast(msg||'그대로 올렸어 · 피드백은 마이 → 지난 기록에서 볼 수 있어');", "toast(msg||'저장했어. 교정은 마이의 지난 기록에서 볼 수 있어');if(window.TGV2&&window.TGV2.shareAsk)window.TGV2.shareAsk(s);")
one("'그냥 올리기 · 광고 없음'", "'그냥 저장 · 광고 없음'")
one("sh.textContent='그냥 올리기';", "sh.textContent='그냥 저장';")
one(" if(full)paintDoneReward();else{", " if(window.TGV2&&window.TGV2.shareRow)window.TGV2.shareRow(full?ds:null);\n if(full)paintDoneReward();else{")
one("const locked=isToday&&!todayDailyDone();", "const dDone=todayDailyDone(),mySay=sessions.filter(s=>s.date===todayKey()&&isDailySess(s)).sort((a,b)=>b.ts-a.ts),locked=isToday&&!(dDone&&mySay.some(s=>st.social.shared[s.id])); // 오늘 말하고 나누면 멤버 답변이 열린다")
one("'오늘 내 답변을 먼저 말하면 멤버들 답변이 열려!'", "dDone?'내 답변을 나누면 멤버들 답변이 열려!':'오늘 내 답변을 먼저 말하면 멤버들 답변이 열려!'")
one("  cap.append(goB);lk.append(cap);box.append(lk);", "  if(dDone&&mySay[0]){goB.textContent='멤버들과 나누기';goB.onclick=()=>{window.TGV2.share.set(mySay[0],true);toast(DEBUG?'나눴어! 멤버 답변이 열렸어':'멤버들과 나눴어')}}\n  cap.append(goB);lk.append(cap);box.append(lk);if(dDone)mine.forEach(x2=>box.append(mineCard(x2,true)));")
one("who.append(nm,mk('small',null,whenTxt+' · 내가 피드에 공유한 말하기'));", "who.append(nm,mk('small',null,whenTxt+(isSeeReal(s)?' · 내가 올린 시리얼로그':st.social.shared[s.id]?' · 멤버들과 나눴어':' · 나만 보는 중')));")
one("h.append(av,who,go3);\n card.append(h);\n // v241 (Q-022): 1차/2차/… 회차 전환 칩\n const chips=feedRoundChips(x,i=>{x.sel=i;card.replaceWith(mineCard(x,noSay))});", "h.append(av,who,go3);\n card.append(h);\n if(window.TGV2.share.can(s)){const sw=mk('button','v2shsw',st.social.shared[s.id]?'나만 보기로 바꾸기':'멤버들과 나누기');sw.type='button';sw.onclick=()=>{const on=!st.social.shared[s.id];window.TGV2.share.set(s,on);toast(on?'멤버들과 나눴어':'이제 나만 볼 수 있어')};card.append(sw)}\n // v241 (Q-022): 1차/2차/… 회차 전환 칩\n const chips=feedRoundChips(x,i=>{x.sel=i;card.replaceWith(mineCard(x,noSay))});")
one("function qMagHtml(q){\n", "function qMagHtml(q){\n {const t=String(q==null?'':q).trim(),k=(window.QUESTION_KEYS||{})[t],i=k?t.indexOf(k):-1;return i<0?escQ(t):escQ(t.slice(0,i))+'<span class=\"mq-hl\">'+escQ(k)+'</span>'+escQ(t.slice(i+k.length))} // 핵심에만 밑줄 (question-keys.js)\n")
one('<script src="items.js"></script>', '<script src="question-keys.js"></script>\n<script src="items.js"></script>')
one("packs:[],hints:0,rerolls:0},st.shop);", "packs:[],hints:0,rerolls:0,colors:{}},st.shop);")
one("function setCard(c,wallet){\n", "function setCard(c,wallet){\n if(c.v2&&window.TGV2&&window.TGV2.cosCard)return window.TGV2.cosCard(c);\n")
s = s.replace("list:COSTUMES().map(c=>", "list:COSTUMES().filter(c=>!c.soon||ownsSet(c)).map(c=>")

one("const txt=`같은 질문 멤버 답변 ${n}개 보기`;", "const txt=window.TGLIVE&&window.TGLIVE.on()?'같은 질문 멤버 답 보기':!DEBUG?'같은 질문 예시 답 보기':n?`같은 질문 멤버 답변 ${n}개 보기`:'같은 질문 멤버 답변 보기';")
s = s.replace('<p class="onb-sub">오늘 1분 말하고, 당근 하나 챙겨</p>', '<p class="onb-sub">머릿속 영어, 오늘은 입 밖으로</p>')

# R-015: 피드 탭 셋이 무엇인지 처음 봐도 알게. 탭 아래 작은 글씨 + 한 줄 설명. 챌린지 칸은 탭 위에서 Today's Topic 맨 아래로 옮겨 탭 자리가 움직이지 않는다
s = s.replace('  <section class="chkmode" id="chkMode" aria-label="챌린지 모드"></section>\n  <div class="ftabs', '  <div class="ftabs')
one("""aria-selected="true">Today's Topic</button><button role="tab" data-fd="sr" aria-selected="false">시리얼로그</button>""", """aria-selected="true">Today's Topic<small>매일 1분</small></button><button role="tab" data-fd="sr" aria-selected="false">시리얼로그<small>사진 한 장</small></button>""")
one("""<use href="#tgi-trophy"/></svg> 토끼굴</button></div>
  <div class="fscope\"""", """<use href="#tgi-trophy"/></svg> 토끼굴<small>모임</small></button></div>
  <p class="fdesc" id="feedDesc"></p>
  <div class="fscope\"""")
one("""말할수록 말이 늘어.</p>
 </div>""", """말할수록 말이 늘어.</p>
  <section class="chkmode" id="chkMode" aria-label="챌린지 모드"></section>
 </div>""")
one(" if(sub)sub.textContent=feedTab==='guild'?'한 주제에 푹 빠지는 모임':feedTab==='sr'?'진짜 일상 · 사진 한 장, 최대 30초':feedMode==='room'?'같이 인증하는 내 스터디 방':'부담 없는 전체 피드';", " if(sub)sub.textContent='';\n const fds=$('#feedDesc');if(fds)fds.textContent=feedTab==='guild'?'같은 목표로 모이는 방이야. 원할 때만 들어가.':feedTab==='sr'?'보이는 대로(See), 진짜(Real) 내 하루를 짧게 말해. 하고 싶은 날만 곁들이면 돼.':'여기가 메인이야. 같은 질문에 1분씩 말하고 나눠.';")
one("fend.hidden=feedTab==='guild';", "fend.hidden=feedTab!=='quest';")
one(""" if(allView){
  const soft=""", """ if(false){ // 전체 안내 칸은 탭 설명과 겹쳐서 뺐다
  const soft=""")
one(" box.append(gd);\n // 3) 전체 공개", " // 안내 한 줄은 탭 설명으로 옮겼다\n // 3) 전체 공개")
# R-016: 혼자 하는 주에는 스터디 방이 없으니 '내 스터디 방 | 전체'를 고르게 하지 않고 전체를 보여 준다
one(" if(feedMode!=='room'&&feedMode!=='all')feedMode='room';", " if(feedMode!=='room'&&feedMode!=='all')feedMode='room';\n const solo=!challengeOn();if(solo){if(feedMode==='room')renderFeed.auto=1;feedMode='all'}else if(renderFeed.auto){renderFeed.auto=0;feedMode='room'}")
one("el.hidden=feedTab==='guild'||(feedTab==='quest'&&!!feedQ);", "el.hidden=feedTab==='guild'||(feedTab==='quest'&&!!feedQ)||!challengeOn()||!!(window.TGLIVE&&window.TGLIVE.on());")
# R-017: 시리얼로그 당근은 하루 첫 장에만 준다(econ v224). 한 장마다 준다고 적혀 있었다
one('<li>한 장 올릴 때마다 <b class="cr">당근 1개!</b> <small>무료 하루 3장 · PRO 5장</small></li>', '<li>오늘 첫 장에 <b class="cr">당근 1개</b> <small>하루 3장까지</small></li>')

# 하나씩 열리기 시험판(?lab=1)에서는 예시로 심어 둔 표현을 넣지 않는다 (unlock.js)
one(" if(DEBUG&&!items.length){", " if(DEBUG&&!items.length&&!/[?&]lab=1\\b/.test(location.search)){")
# R-020: 첫날 빈 당근밭에서 무엇을 심을지 몰랐다(안내는 없는 단추 '+ 담기'를 말했다). 방금 말한 질문에 쓰기 좋은 표현 셋을 바로 심게 한다
one(" box.textContent='';\n if(sub)sub.textContent=order.length?", " box.textContent='';{const o=$('#gpSugs');if(o)o.remove()}\n if(sub)sub.textContent=order.length?")
one("mk('b',null,'밭이 아직 비어 있어'),mk('p',null,'말하기 피드백·시리얼로그·피드에서 + 담기를 누르면 여기에 새싹이 돼.'));box.append(e);return;", "mk('p',null,'표현을 심고 말할 때 쓰면 쑥쑥 자라.'));box.append(e);\n  const q0=currentQuestion()||{},s0=sessions.find(s=>s.date===todayKey()&&isDailySess(s))||{id:'q'+q0.qid,c:q0.c,q:q0.q};let L=[];try{L=pickPhrases(s0,'').slice(0,3)}catch(x){}\n  if(L.length){const g=mk('section','gmiss');g.id='gpSugs';g.append(mk('b','gpsugt','하나 골라 심어 봐'),mk('p',null,'오늘 질문에 쓰기 좋은 표현이야'));\n   L.forEach(p=>{const r=mk('div','gpsug'),tx=mk('div');tx.append(mk('b',null,p.en),mk('span',null,p.ko||''));const b=mk('button',null,'심기');b.type='button';b.setAttribute('aria-label',p.en+' 심기');b.onclick=()=>gexThen(toggleWord(p),()=>{if(tab==='words')renderWords()});r.append(tx,b);g.append(r)});$('#secExprGarden').before(g)}\n  return;")
one("'시리얼로그나 피드백에서 + 담기를 누르면 여기에 새싹이 돼!'", "'위에서 표현을 찾아 심으면 여기에 새싹이 돼.'")

# R-019: 시리얼로그 사진을 고른 뒤 정할 것이 넷이라 멈칫했다. 말하기 시작만 크게 두고 목소리·교정은 '바꾸기' 안에 접는다. 고른 값과 당근은 그대로
if 'id="srMore"' not in s:
    i = s.index(' <div id="srTalkBox">'); j = s.index(' <div id="srTxtBox"'); k = s.index(' <div class="srseg srfbseg"'); m = s.index(' <div class="srprebtns">')
    assert i < j < k < m
    s = s[:i] + s[j:k] + ' <details class="v2srmore" id="srMore">\n  <summary><span id="srMoreNow"></span><b>바꾸기</b></summary>\n' + s[i:j] + s[k:m] + ' </details>\n' + s[m:]
s = s.replace('</svg> AI 음성</b><small>기본</small>', '</svg> 앱 목소리</b><small>기본</small>')
s = s.replace('AI 음성이 기본이야 · 내 목소리로 올리면 하루 1번 보너스 당근 1개 더', '앱 목소리가 네 말을 읽어 줘 · 내 목소리는 하루 1번 당근 1개 더')
s = s.replace("'AI 음성으로 올려 (기본)'", "'앱 목소리로 올려'").replace('AI 음성이 읽어 줘', '앱 목소리가 읽어 줘')
s = s.replace('</svg> 그냥 올리기</button>', '</svg> 바로 올리기</button>').replace('</svg> 피드백 받고 올리기</button>', '</svg> 교정 보고 올리기</button>')
one("function syncSrVoice(){\n", "function syncSrMore(){const e=$('#srMoreNow');if(e)e.textContent=(srHow==='text'?'':srVoiceMode==='mine'?'내 목소리 · ':'앱 목소리 · ')+(srFbMode==='fb'?'교정 보고 올리기':'바로 올리기')}\nfunction syncSrVoice(){syncSrMore();\n")
one("function syncSrPre(){\n", "function syncSrPre(){syncSrMore();\n")
one("function syncSrFb(){document", "function syncSrFb(){syncSrMore();document")
one(" syncSrVoice(); syncSrPre();\n", " syncSrVoice(); syncSrPre(); $('#srMore').open=false;\n")

# 홈: 원서읽기 멤버에게만 보이는 한 줄 (club.js homeRow, R-023)
one(" homeOrder();\n tickLeft();\n", " homeOrder();\n if(window.TGCLUB&&window.TGCLUB.homeRow)window.TGCLUB.homeRow();\n tickLeft();\n")
# ✕로 닫아도 홈을 다시 그린다: 확정한 뒤 쉐도잉 단추가 바로 보이게 (R-025)
one("$('#doneClose').onclick=closeDone;", "$('#doneClose').onclick=()=>{closeDone();if(tab==='home')renderHome()};")
# 고친 곳: 문장 전체가 아니라 고친 자리만 짝으로 보여 준다 (R-024). 군말을 뺀 것은 카드로 만들지 않는다
one("  const taken=[];ed.forEach(z=>", "  const pairs=[];const taken=[];ed.forEach(z=>")
one("   why.push(z.k==='fill'?", "   if(z.to&&z.k!=='fill')pairs.push({me:s0.slice(z.i,z.i+z.len).trim(),fix:z.to,why:z.k==='rep'?'같은 단어를 두 번 말했어':z.why});\n   why.push(z.k==='fill'?")
one("if(why.length)items.push({me:rude.n?raw:raw0,coach:segsOut,why:[...new Set(why)].slice(0,2)})});", "if(why.length)items.push({me:rude.n?raw:raw0,coach:segsOut,why:[...new Set(why)].slice(0,2),pairs:u&&u.kind==='nosub'||gwhy.length?null:kh.map(h=>({me:h[0],fix:h[1],why:KO_WHY})).concat(pairs)})});")
one("function corrFixItemsOf(", "/* 고친 자리 짝: 같은 것은 한 번만, 앞에서 셋까지 */\nfunction fixPairs(items){const seen=new Set(),out=[];(items||[]).forEach(x=>{\n if(x.pairs){x.pairs.forEach(p=>out.push({me:p.me,fix:p.fix,ko:p.why||''}));return}\n const full=(x.coach||[]).map(y=>y.t).join('').replace(/\\s+/g,' ').trim();out.push({me:x.me||'',fix:full,ko:(x.why||[]).join(' · ')})});\n return out.filter(p=>{const k=(p.me+'>'+p.fix).toLowerCase();if(seen.has(k))return false;seen.add(k);return true}).slice(0,3)}\nfunction corrFixItemsOf(")
for ind, me in (('  ', 'x.me'), ('   ', "x.me||''")):
    q = f"{ind} const full=(x.coach||[]).map(y=>y.t).join('').replace(/\\s+/g,' ').trim();\n{ind} const mkp=(x.coach||[]).filter(y=>y.mark).map(y=>String(y.t).trim()).filter(Boolean).join(' ').replace(/\\s+/g,' ').trim();\n{ind} return {{me:{me},fix:mkp||full,ko:(x.why||[]).join(' · ')}};\n{ind}}});\n"
    one(f"{ind}items=(r.items||[]).slice(0,2).map(x=>{{\n" + q, f"{ind}items=fixPairs(r.items);\n")

# R-034: 당근밭 탭 배지는 수확할 수 있는 수. 안 연 표현 카드는 '모든 표현' 줄과 도감 단추에 적는다
one("document.querySelectorAll('.dexn').forEach(x=>{x.textContent=st.cards.pending||'';x.hidden=!st.cards.pending})}", "paintReady()}\nfunction paintReady(){let n=0;try{if(!GX.loaded)gexApplyLocal();n=(GX.active||[]).filter(e=>e.status==='used').length}catch(e){}\n document.querySelectorAll('.dexn').forEach(x=>{x.textContent=n||'';x.hidden=!n;x.setAttribute('aria-label',n?'수확할 표현 '+n+'개':'')})}")
one(" put('gexChipReady','수확 가능 <b>'+ready+'</b>');", " put('gexChipReady','수확 가능 <b>'+ready+'</b>');paintReady();")
one("nt.textContent=cardOnly>0?`심은 ${mine.length} + 표현 카드 ${cardOnly}`:'';nt.hidden=!(cardOnly>0)}", "const pd=st.cards.pending;nt.textContent=pd?`새 카드 ${pd}장`:cardOnly>0?`심은 ${mine.length} + 표현 카드 ${cardOnly}`:'';nt.hidden=!(pd||cardOnly>0)}")
one("W_FILTERS.forEach(([k,l])=>{const b=mk('button',null,l);", "W_FILTERS.forEach(([k,l])=>{const b=mk('button',null,l+(k==='card'&&st.cards.pending?' · 새 카드 '+st.cards.pending:''));")
one("if(g.length)toast(g.join(' / '));renderDex();renderChips()};act.append(b)}\n if(dup)", "if(g.length)toast(g.join(' / '));renderWords(true);renderChips()};act.append(b)}\n if(dup)")
one("toast('기록 탭의 카드 도감에서 열어 봐')", "toast('당근밭 맨 아래 모든 표현에서 열어 봐')")
# R-035: 수확한 표현은 '수확함', 다 자란 표현은 '써먹었어'
one("const k=cropOf(w),el=mk('div','cfline '+k);", "const k=cropOf(w),el=mk('div','cfline '+k),hv=gardenItems().some(e=>e.status==='harvested'&&gexKey(e.text)===gexKey(w.en));")
one("el.append(ic,mk('b',null,CROP[k].l));", "el.append(ic,mk('b',null,hv?'수확함':CROP[k].l));")
one(" else{const g=dayGap(w.ts);el.append(mk('span','cfuse'", " else if(hv||k==='harvest')el.append(mk('span','cfuse',hv?'마스터 도감에 있어':'말할 때 써먹었어'));\n else{const g=dayGap(w.ts);el.append(mk('span','cfuse'")
# R-036: 사전 단추도 심기. R-037: 조사가 틀리지 않는 말로. R-038: 오늘 말했어도 Today's Topic은 눌린다
one("(on?' 저장됨':' 저장');sv.setAttribute('aria-label',w.en+(on?' 저장됨':' 저장'));", "(on?' 심음':' 심기');sv.setAttribute('aria-label',w.en+(on?' 심음':' 심기'));")
s = s.replace("TGI('mic')+' 써보기'", "TGI('mic')+' 써 보기'")
one("'\"'+q+'\"로 찾은 기록이 없어'),mk('p',null,'아직 이 표현으로 말한 기록이 없어 · 오늘 써 보기')", "'\"'+q+'\"에 맞는 기록이 없어'),mk('p',null,'다른 말로 찾아보거나 오늘 써 봐')")
one("'gexprecnone','아직 이 표현으로 말한 기록이 없어 · 오늘 써 보기'", "'gexprecnone','아직 말할 때 써 본 적이 없어'")
one("sub:done?'오늘 완료됨 · 한 번 더 말해도 돼':(itq?itq.q:''),tag:done?'오늘 완료됨':'',off:done}", "sub:done?'한 번 더 말해도 돼':(itq?itq.q:''),tag:done?'오늘 했어':'',off:false}")
# 표현 카드 도감을 볼 때는 '이 칸에는 아직 없어' 상자를 겹쳐 보이지 않는다(바로 아래에 도감이 있다)
one(" if(!L.length&&!q)box.append(", " if(!L.length&&!q&&wFilter!=='card')box.append(")

# 진짜 주소에서는 지어낸 친구를 진짜 멤버처럼 말하지 않는다(R-048). 체험·시험 주소는 그대로. 서버 피드를 이으면 이 줄들을 뺀다
one("koWhen(e.when)+' · '+e.tag));", "(DEBUG||m.live?koWhen(e.when):'예시')+' · '+e.tag));")
one("  shq.append(mk('b',null,`같은 질문 멤버 답변 ${n}개 보기`)", "  shq.append(mk('b',null,DEBUG?`같은 질문 멤버 답변 ${n}개 보기`:window.TGLIVE&&window.TGLIVE.on()?'같은 질문 멤버 답 보기':'같은 질문 예시 답 보기')")
one("document.createTextNode(` · 오늘 ${all.length}명이 남긴 순간`)", "document.createTextNode(LV?` · 지금 ${all.length}장`:DEBUG?` · 오늘 ${all.length}명이 남긴 순간`:' · 지금은 예시야')")
one(" if(ansN>0)out.push({id:'answers:'", " if(DEBUG&&ansN>0)out.push({id:'answers:'")
# 피드의 내 글은 확정한 교정본으로(R-046). AI가 없을 때는 앱이 고친 글이 확정본이다
one("function mineCard(x,noSay){", """const fixMemo=new Map();
function feedFixOf(s,t){
 if(!t||!t.text)return '';if(t.ai&&t.ai.corrected)return t.ai.corrected;if(!s||!s.confirmedAt)return '';if(toneLive&&t.toneFix)return t.toneFix;
 const k=t.text+'|'+(t.segments||[]).length;if(!fixMemo.has(k)){let f='';try{f=correctText(t.text,t.segments).plain}catch(e){}fixMemo.set(k,f)}return fixMemo.get(k)}
function mineCard(x,noSay){""")
one("const otxt=t.text||'',ftxt=(t.ai&&t.ai.corrected)||'';", "const otxt=t.text||'',ftxt=feedFixOf(s,t);")
one(" const cTxt=()=>mine?((tk.ai&&tk.ai.corrected)||tk.text||''):(x.e.fix||x.e.text||'');", " const cTxt=()=>mine?(feedFixOf(x.s,tk)||tk.text||''):(x.e.fix||x.e.text||'');")
# 말투 바꾸기도 규칙의 '앞 단어가 이것이면 건너뜀'을 지킨다(does he go → goes로 바뀌던 것)
one(" for(const [re0,to,why] of rules){", " for(const [re0,to,why,skip] of rules){")
one("    let rep;try{rep=typeof to==='function'?to(m):to}catch(e){rep=m[0]}\n    if(rep!==m[0]){", "    let rep;try{rep=typeof to==='function'?to(m):to}catch(e){rep=m[0]}\n    if(skip){const pv=(out.slice(0,m.index).match(/([\\w']+)\\s*$/)||[])[1];if(pv&&skip.includes(pv.toLowerCase()))rep=m[0]}\n    if(rep!==m[0]){")

HEAD = '''<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700;800;900&family=Bricolage+Grotesque:wght@800&family=Caveat+Brush&display=swap">
'''
# 서버가 있으면 지어낸 친구 대신 진짜 멤버의 답과 시리얼로그 (live.js, R-049). 이름도 서버에 적는다 (R-050)
LVON = "window.TGLIVE&&window.TGLIVE.on()"
one("st.profile.name=v||'나';saveSt();nameEdit=false;", "st.profile.name=v||'나';saveSt();if(window.TGLIVE)window.TGLIVE.name().catch(()=>{});nameEdit=false;")
one(" const list=[],seen={};\n SHARED().forEach(sq=>{", " const list=[],seen={},LV=" + LVON + ";\n if(LV)window.TGLIVE.same(cur).forEach(x=>list.push(x));\n (LV?[]:SHARED()).forEach(sq=>{")
one(" SOC().forEach(m=>{\n  if(seen[m.id])return;", " (LV?[]:SOC()).forEach(m=>{\n  if(seen[m.id])return;")
one(" if(mine.length)mine.forEach(x2=>box.append(mineCard(x2,true)));\n list.forEach(x2=>box.append(feedCard(x2,true)));", """ if(mine.length)mine.forEach(x2=>box.append(mineCard(x2,true)));
 const lvs=LV?window.TGLIVE.state(sq):null,lvn=lvs&&window.TGLIVE.note(lvs.state);if(lvn&&!list.length)box.append(lvn);
 list.forEach(x2=>box.append(feedCard(x2,true)));
 if(lvs&&isToday&&lvs.other.length){box.append(mk('h3','lvother','오늘 다른 질문에 답한 멤버'));feedGroupMembers(lvs.other).forEach(x2=>box.append(feedCard(x2)))}""")
one(" if(pe){const acts=mk('div','fact2');acts.append(pe.b,pe.sp);card.append(acts)}\n card.append(footEl(y,noSay));\n return card;\n}\nconst fixMemo", " if(pe){const acts=mk('div','fact2');acts.append(pe.b,pe.sp);card.append(acts)}\n card.append(footEl(Object.assign({},y,{id:at.id||x.id}),noSay));\n return m.live?window.TGLIVE.card(card,{id:at.id||x.id,m,e}):card;\n}\nconst fixMemo")
one(" else if(!locked)sub.append(mk('p',null,isToday?mine", " else if(!locked&&!(LV&&window.TGLIVE.state(sq).state!=='ok'))sub.append(mk('p',null,isToday?mine")
one("'좋아! 고칠 곳이 없어 · 흐름이 자연스러워'", "'크게 고칠 곳은 못 찾았어. 잘 말했어!'")
# 시리얼로그
one(" (window.SOCIAL_SEEREAL_LOG||[]).forEach(c=>push(c));\n SOC().forEach(m=>{const s=m.seereal;", " const LV=" + LVON + ";if(LV)window.TGLIVE.sr().forEach(c=>push(c,c.ts));\n else (window.SOCIAL_SEEREAL_LOG||[]).forEach(c=>push(c));\n (LV?[]:SOC()).forEach(m=>{const s=m.seereal;")
one(" const roomView=feedMode==='room',roomIds", " const LV=" + LVON + ",roomView=!LV&&feedMode==='room',roomIds")
one("roomView?'스터디 멤버의 시리얼로그가 아직 없어 · 첫 번째로 남겨 봐!':", "LV&&window.TGLIVE.srState()==='load'?'멤버들 시리얼로그를 불러오고 있어':LV&&window.TGLIVE.srState()!=='ok'?'시리얼로그를 못 불러왔어. 조금 뒤에 다시 와 줘':roomView?'스터디 멤버의 시리얼로그가 아직 없어 · 첫 번째로 남겨 봐!':")
one(" top.append(kick,...(lf?[lf]:[]),x);box.append(top);", " const rp=c.live?mk('button','srpx lvrep','⋯'):null;if(rp){rp.type='button';rp.setAttribute('aria-label',c.name+'의 시리얼로그 신고 · 차단');rp.onclick=()=>{closeSrPlayer();window.TGLIVE.menu('seereal',c.id,{id:c.uid,name:c.name})}}\n top.append(kick,...(lf?[lf]:[]),...(rp?[rp]:[]),x);box.append(top);")
one("function openSrSaved(s,before){\n", "function openSrSaved(s,before){\n if(window.TGLIVE)window.TGLIVE.sent();\n")
# 로그인 서버가 있으면 모두 같은 날 같은 질문을 받는다(R-052). 질문 120개를 날짜 순서로 돌리고, 시즌에는 하루 걸러 시즌 질문. 바꾸기 단추는 그대로
one("function ensureToday(){", """function dayQ(k){const a=QS.map((_,i)=>i).filter(i=>!QS[i].pack&&!QS[i].event),ev=eventNow(k),e=ev?QS.map((_,i)=>i).filter(i=>QS[i].event===ev.key):[];
 const d=Math.round(Date.parse(k+'T00:00:00Z')/864e5);if(e.length&&d%2===0)return e[(d/2)%e.length];return a[(d*47)%a.length]}
function drawToday(){const C=window.TG_CONFIG||{};if(DEBUG||!C.supabaseUrl||!C.supabaseAnonKey)return draw();const i=dayQ(todayKey());if(!st.seen.includes(i))st.seen.push(i);return i}
function ensureToday(){""")
one("st.today={date:todayKey(),qid:draw(),rerolled:false,origQid:null,restored:false,freeTalk:false,freeMemo:''};saveSt()}", "st.today={date:todayKey(),qid:drawToday(),rerolled:false,origQid:null,restored:false,freeTalk:false,freeMemo:''};saveSt()}")
# 하지 않은 말을 지어내지 않기(R-054·R-055): 뒷말이 있는 문장에 예시를 붙이지 않고, 짧아도 온전한 문장(I feel bad)은 틀 문장으로 바꾸지 않는다
one("const verbs=nlp?nlp(s).verbs().length:(s.match(VERBISH)||[]).length;", "const verbs=Math.max(nlp?nlp(s).verbs().length:0,(s.match(VERBISH)||[]).length,wordsOf(s).filter(x=>FRAG_VERBS.has(x.toLowerCase())).length);")
one(" if(w.length<=3)return true;\n", " const SUBJ=/^(?:i|we|they|he|she|it|you|this|that|there|these|those|let's|i'(?:m|d|ll|ve)|(?:it|that|he|she|there|what|who)'s|(?:we|they|you)'(?:re|ve|ll|d))$/i,GLUE=/^(?:a|an|the|to|of|in|on|at|for|with|from|by|about|than|as|if|when|because|what|how|don't|can't|didn't|doesn't|not)$/i;\n if((w.length>2||w.length===2&&(hasVerb(w.slice(1))||/'/.test(w[0])))&&SUBJ.test(w[0])&&w.slice(1).some(x=>x.length>1)&&!/[,;]/.test(t.split(/\\s+/)[0])||w.length>3&&(w.some((x,i)=>i&&i<w.length-1&&SUBJ.test(x))||new Set(w.filter(x=>GLUE.test(x)).map(x=>x.toLowerCase())).size>1)||w.length>4&&w.some(x=>GLUE.test(x)||/^(?:my|your|our|me|us|every)$/i.test(x))&&!/,.*,/.test(t)||w.length>1&&/^my$/i.test(w[0])&&hasVerb(w.slice(1)))return false; // 주어나 이어 주는 말이 있으면 낱말 나열이 아니다\n if(w.length<=3)return true;\n")
one("const single=w.filter(x=>x.length===1);", "const single=w.filter(x=>x.length===1&&!/^[ai]$/i.test(x));")
# 끝까지 한 말은 끝난 문장이다(R-068·R-069): so·that·her·with로 끝나도 뒷말을 붙이지 않는다. 정말 끊긴 문장은 지어내지 않고 …로 남긴다
one("const SUB_START=/", """const endsDone=x=>{const s=String(x).replace(/[.!?,\\s]+$/,''),l=(/([A-Za-z']+)$/.exec(s)||['',''])[1].toLowerCase(),T=r=>r.test(s);
 if(/^(?:her|his)$/.test(l))return true;
 if(l==='so')return T(/\\b(?:think|thought|hope|guess|say|said|says|suppose|believe|told (?:me|him|her|us|them)|even|or|do|did|does|doing) so$/i);
 if(l==='that')return !T(/\\b(?:i|we|they|he|she|you|also|really) (?:think|thought|believe|believed|hope|feel|felt|realized|guess|heard|found) that$|\\b(?:means?|meant|fact|so|such) that$|\\b(?:problem|thing|reason|point) is that$/i);
 if(l==='when')return T(/\\b(?:know|remember|sure|say|ask|tell (?:me|him|her|you|us|them)) when$/i);
 if(l==='which')return T(/\\b(?:know|remember|sure) which$/i);
 if(!UNF_END.prep.test(l))return false;
 if(l==='to'&&T(/\\b(?:want|wants|wanted|have|has|had|need|needs|needed|like|love|used|going|try|tried|able|supposed|plan|planned|hope|got|forgot|decided|prefer) to$/i))return true;
 if(/^(?:on|in)$/.test(l)&&T(/\\b(?:is|are|was|were|go|goes|going|went|move|moved|come|comes|came|hold|keep|early|later|now|(?:put|try|tried|turn|turned|have|had|get|got|log|logged|check|checked|join|joined|fit|sleep|slept|stay|stayed)(?: (?:it|them|this|that|my \\w+|the \\w+))?) (?:on|in)$/i))return true;
 return T(/\\b(?:what|who|whom|where|which)\\b|\\b(?:worth|care of)\\b|\\b(?:easy|hard|nice|fun|great|good|difficult|interesting|comfortable) to (?:[a-z]+ ){1,2}[a-z]+$/i)||/\\b(?:nothing|something|anything|everything|all|someone|anyone|everyone|(?:a|an|the|my|only|best|favorite|good|these|those|many|some|of) [a-z]+)(?: that)? (?:to|i|you|we|they|he|she|i'm|i've|we're) (?:[a-z']+ ){1,5}[a-z]+$/i.test(s)};
const SUB_START=/""")
one("  for(const k in UNF_END)if(w>=2&&UNF_END[k].test(last)){", "  for(const k in UNF_END)if(w>=2&&UNF_END[k].test(last)&&!endsDone(s)){")
i, j = s.find("  if(u){const base=segsOut.map(z=>z.t).join('')"), s.find("  if(!/[.!?]$/.test(segsOut[segsOut.length-1].t))segsOut.push({t:'.'});")
if i > 0:
    s = s[:i] + """  if(u&&u.kind==='nosub'&&!/^(?:is|are|was|were|has|had|did|does|do)\\s+(?:there|it|he|she|they|you|we|i|the|that|this|my|your|his|her|our|their)\\b/i.test(s0)){segsOut[0].t=segsOut[0].t.replace(/^[A-Z](?![A-Z'])/,c=>c.toLowerCase());segsOut.unshift({t:'I ',mark:true});why.unshift(u.why)}
  else if(u&&u.kind==='unf'&&!SUB_START.test(s0)){const Z=segsOut[segsOut.length-1];Z.t=Z.t.replace(/[.!?,\\s]+$/,'')+'…'}
""" + s[j:]
s = s.replace("  if(!/[.!?]$/.test(segsOut[segsOut.length-1].t))segsOut.push({t:'.'});", "  if(!/[.!?…]$/.test(segsOut[segsOut.length-1].t))segsOut.push({t:'.'});")
one(" if(/[가-힣]/.test(t)&&w.length<=6&&!hasVerb(w))return true;", " if(/^(?:because|so|and|but|if|when)$/i.test(w[0]||'')&&w.length>2&&/^(?:i|we|they|he|she|it|you|i'm|it's|he's|she's|we're|they're|the|my)$/i.test(w[1]))return false;\n if(/[가-힣]/.test(t)&&w.length<=6&&!hasVerb(w))return true;")
one(" if(/[가-힣]/.test(t)&&w.length<=6&&!hasVerb(w))return true; // 한국어 위주로 짧게 말한 경우", " if(/[가-힣]/.test(t))return false; // 못 알아들은 한국어가 남았으면 그대로 둔다. 안 한 말을 지어내지 않는다 (R-077)")
# 한국어 음식 이름(R-070). 조사가 붙어도 알아본다
one("const KO_EN={", "const KO_EN={떡볶이:'tteokbokki',김밥:'gimbap',김치:'kimchi',김치찌개:'kimchi stew',된장찌개:'soybean paste stew',순두부찌개:'soft tofu stew',부대찌개:'army stew',찌개:'stew',삼겹살:'pork belly',불고기:'bulgogi',갈비:'galbi',비빔밥:'bibimbap',냉면:'cold noodles',국밥:'rice soup',칼국수:'knife-cut noodles',짜장면:'black bean noodles',짬뽕:'spicy seafood noodles',탕수육:'sweet and sour pork',만두:'dumplings',순대:'Korean blood sausage',족발:'pork trotters',보쌈:'boiled pork wraps',곱창:'grilled intestines',회:'raw fish',초밥:'sushi',돈까스:'pork cutlet',떡:'rice cakes',호떡:'sweet pancakes',붕어빵:'fish-shaped pastry',반찬:'side dishes',소주:'soju',막걸리:'makgeolli',")
one("function koToEn(t){let n=0;", "function koToEn(t){let n=0;const hits=[];")
one("return e});return{out,n}}", "return e});return{out,n,hits}}")
one("const gwhy=rude.n?[RUDE_WHY]:ko.n?[KO_WHY]:[];", "const gwhy=rude.n?[RUDE_WHY]:[];") # 한국어를 바꿨다는 까닭은 바꾼 문장에만
one("why=gwhy.slice();let m;", "why=gwhy.slice(),kh=ko.hits.filter(h=>(' '+raw0.toLowerCase()+' ').includes(' '+h[1].toLowerCase()+' '));let m;if(kh.length)why.push(KO_WHY);")
one("const e=KO_EN[w];if(!e)return w;", "const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)?o[k]:'',b=w.replace(/(?:을|를|이랑|랑|하고)$/,''),e=own(KO_EN,w)||own(KO_EN,b);if(!e)return w;hits.push([own(KO_EN,w)?w:b,e]);")
one("out=t.replace(/[가-힣]+/g,w=>{const own=", "out=t.replace(/[가-힣]+/g,(w,at)=>{if(/[가-힣][ \\t]+$/.test(t.slice(0,at))||/^[ \\t]+[가-힣]/.test(t.slice(at+w.length)))return w;const own=")
# 지운 기록은 서버에서도 지운다 (live.js의 gone·cut, R-053)
GONE = "if(window.TGLIVE)window.TGLIVE.gone(s);"
one("  if(!ok)return;\n  sessions=sessions.filter(x=>x.id!==s.id);idb.del(s.id).catch(()=>toast('못 지웠어. 다시 눌러 볼래?'));if(s.kind", "  if(!ok)return;\n  " + GONE + "sessions=sessions.filter(x=>x.id!==s.id);idb.del(s.id).catch(()=>toast('못 지웠어. 다시 눌러 볼래?'));if(s.kind")
one("  if(!ok)return;\n  sessions=sessions.filter(x=>x.id!==s.id);idb.del(s.id).catch(()=>toast('못 지웠어. 다시 눌러 볼래?'));\n  const u=", "  if(!ok)return;\n  " + GONE + "sessions=sessions.filter(x=>x.id!==s.id);idb.del(s.id).catch(()=>toast('못 지웠어. 다시 눌러 볼래?'));\n  const u=")
one("  sessions=sessions.filter(x=>!ids.has(x.id));\n  ss.forEach(s=>idb.del(s.id)", "  sessions=sessions.filter(x=>!ids.has(x.id));\n  ss.forEach(s=>{" + GONE + "});ss.forEach(s=>idb.del(s.id)")
one("  if(n>1){s.takes.splice(ti,1);persist(s)}\n  else{sessions", "  if(n>1){if(window.TGLIVE)window.TGLIVE.cut(s,ti===n-1);s.takes.splice(ti,1);persist(s)}\n  else{" + GONE + "sessions")
# 힌트 키워드(R-057): 말하기 단추 위에 겹치던 단추를 키워드 칸 안으로. 누르면 힌트 셋이 키워드로 들어간다
s = s.replace('\n  <button class="hintbtn" id="hintBtn" hidden></button>\n </div>', '\n </div>')
one('aria-label="키워드 입력"><button type="submit"', 'aria-label="키워드 입력"><button type="button" class="hintbtn" id="hintBtn" hidden></button><button type="submit"')
one("hb.textContent=`힌트 키워드 보기 · ${st.shop.hints}개 남음`;", "hb.textContent=`힌트 ${st.shop.hints}`;$('#kwBox').classList.remove('hinted');hb.setAttribute('aria-label',`힌트 키워드 넣기, ${st.shop.hints}개 남음`);")
one("st.shop.hints--;saveSt();$('#hintBtn').hidden=true;\n const h=[...((window.HINTS||{})[cur.c]||(window.HINTS||{})['나와 일상']||[])].sort(()=>Math.random()-.5).slice(0,3);$('#shint').textContent=`힌트 · ${catEn(cur.c)}: `+h.join('  ·  ')};",
    "const kw=cur.kw=cur.kw||[],h=[...((window.HINTS||{})[cur.c]||(window.HINTS||{})['나와 일상']||[])].filter(x=>!kw.includes(x)).sort(()=>Math.random()-.5).slice(0,Math.min(3,6-kw.length));\n if(!h.length){toast('키워드는 6개까지');return}\n st.shop.hints--;saveSt();$('#hintBtn').hidden=true;kw.push(...h);kwRender();$('#kwBox').classList.add('hinted');setTimeout(()=>{$('#kwChips').scrollLeft=0},30)};")
# 지난 기록은 무슨 질문에 답했는지 펼쳐서 보여 준다(R-059)
one("$('.fq').open=false;\n const isFT=isFreeTopic(s),isSr=isSeeReal(s);", "\n const isFT=isFreeTopic(s),isSr=isSeeReal(s),oldQ=!isFT&&!isSr&&s.date<todayKey();$('.fq').open=oldQ;")
one("(isFT?'자유 주제 보기':'이날의 질문 보기')", "(isFT?'자유 주제 보기':oldQ?'이날의 질문':'이날의 질문 보기')")
# 문구(R-060·R-063), 고친 곳이 없으면 올리기 단추 하나(R-064)
one("t:'자유 주제',sub:'1~2분 · 내 이야기'", "t:'자유 주제',sub:'1분부터 · 내 이야기'")
one("r.append(t,b);if(e.wallet<x.price&&!x.done)r.append(mkH('p','shortcap',`${TGI('carrot')} ${x.price-e.wallet}개 더 모으면 살 수 있어`));box.append(r)});", "r.append(t,b);box.append(r)});")
one("일 교정본 저장 완료`", "일\\n교정본 저장 완료`")
one('</svg> SeeReal · 오늘의 순간</b>', '</svg> 시리얼로그 · 오늘의 순간</b>')
one('</svg> SeeReal 피드백 미리보기</b>', '</svg> 시리얼로그 미리보기</b>')
one("'사진 한 장 + 최대 30초 말해 봐':'SeeReal · 오늘의 순간'", "'사진 한 장 + 최대 30초 말해 봐':'시리얼로그 · 오늘의 순간'")
one("sg.textContent='SeeReal 피드 보기'", "sg.textContent='시리얼로그 보기'")
one("mk('small',null,'SeeReal · 최대 30초')", "mk('small',null,'시리얼로그 · 최대 30초')")
one("'SeeReal · 오늘의 순간 영어로'", "'시리얼로그 · 오늘의 순간 영어로'")
one(" if(fb.plain===fb.raw&&!fb.items.length){", " const same=x=>x.toLowerCase().replace(/[^a-z0-9가-힣']+/g,' ').trim();\n if(!fb.items.length&&same(fb.plain)===same(fb.raw)){")
one("ok.append(' 이대로 올리기');ok.onclick=()=>srFbPost(false)", "ok.append(' 이대로 올리기');ok.onclick=()=>srFbPost(true)")
# 지어낸 친구 알림(콕·스터디·시리얼로그 장수)은 체험·시험 주소에서만. 진짜 멤버의 시리얼로그 장수는 서버가 있을 때(R-074)
one(" if(me&&!me.done&&!me.rest){\n  const m8=", " if(DEBUG&&me&&!me.done&&!me.rest){\n  const m8=")
one(" if(q.total>0){\n  const left=q.total-q.done.length;", " if(DEBUG&&q.total>0){\n  const left=q.total-q.done.length;")
one("let srN=0;try{srN=srLogAll().length}catch(e){}\n if(srN>0)", "let srN=0;try{srN=DEBUG||" + LVON + "?srLogAll().length:0}catch(e){}\n if(srN>0)")
# 23:58에 시작해 자정을 넘겨 끝내면 어제 기록이 된다고 말해 준다(R-076)
one("function closeDone(){try{closeShadowSheet()}catch(e){}", "function closeDone(){if(doneRecent&&doneBefore&&doneIsPast())setTimeout(()=>toast('자정 전에 시작해서 어제 기록으로 저장했어',4500),60);try{closeShadowSheet()}catch(e){}")
# 교정본(R-075): 요일·나라 이름은 조용히 대문자로, 마지막 인사 Thank you는 따로
one(".replace(/\\bi\\b/g,'I'));segsOut=segsOut.filter(", ".replace(/\\bi\\b/g,'I').replace(CR_NAME,c=>c[0].toUpperCase()+c.slice(1)));segsOut=segsOut.filter(")
one("parts=parts.flatMap(x=>x.split(/(?<=[.!?])\\s+/))", "parts=parts.flatMap(x=>x.replace(/\\b(that(?:['’]s| is) (?:all|it)(?: for (?:today|now))?) (?=(?:thank you|thanks|bye)\\b)/i,'$1\\n').split(/(?<=[.!?])\\s+|\\n/))")
one("[k]||[]).forEach(p=>{const x=mkP(p);if(!seen.has(x.en)", "[k]||[]).forEach(p=>{if(p.not&&p.not.test(s.q||''))return;const x=mkP(p);if(!seen.has(x.en)")
one("got.push('전원 퀘스트 달성 · 🥕 +2')", "got.push(challengeOn()?'전원 퀘스트 달성 · 🥕 +2':'오늘 할 일 다 했어 · 보너스 🥕 +2')")
# 소리 내 연습하기(R-082): 들을 수 있는 토끼귀 단추, 녹음은 이미 켠 마이크로(아이폰이 표현마다 허용을 묻지 않게), 내 목소리 다음에 원래 소리
one("  body.append(mk('span','st-kick','표현 연습 · 소리 내어 말해 봐'));", "  body.classList.add('st-word');body.append(mk('span','st-kick','듣고 따라 말해 봐'));")
one("  const note=mk('p','st-note','마이크를 눌러 따라 말해 봐');\n  body.append(wave,note);", "  const note=mk('p','st-note','토끼귀로 먼저 들어 봐');\n  const ear=mk('button','earsay');ear.type='button';ear.setAttribute('aria-label',it.en+' 듣기');ear.onclick=()=>{if(!rec.classList.contains('on'))earSay(ear,it.en)};\n  body.append(ear,wave,note);")
one("  const s=await navigator.mediaDevices.getUserMedia({audio:true});\n  stuRec.stream=s;stuRec.chunks=[];", "  try{stopSay();socStop()}catch(e){}document.querySelectorAll('#studio .earsay').forEach(x=>x.classList.remove('on'));\n  const s=await getMic();if(!btn.isConnected)return;stuRec.chunks=[];")
one("   const blob=new Blob(stuRec.chunks,{type:(stuRec.chunks[0]&&stuRec.chunks[0].type)||'audio/webm'});\n   if(!blob.size)", "   if(!btn.isConnected)return;\n   const blob=new Blob(stuRec.chunks,{type:(stuRec.chunks[0]&&stuRec.chunks[0].type)||'audio/webm'});\n   if(!blob.size)")
one("note.textContent='잘했어! 내 목소리와 비교해 들어 봐'}\n   try{const a=new Audio(URL.createObjectURL(blob));a.play().catch(()=>{})}catch(e){}", "note.textContent='잘했어! 내 목소리 다음에 원래 소리가 나와'}\n   try{const a=new Audio(URL.createObjectURL(blob)),ear=document.querySelector('#studio .earsay');a.onended=()=>{URL.revokeObjectURL(a.src);if(btn.isConnected&&!btn.classList.contains('on')&&ear&&!ear.classList.contains('on'))ear.click()};a.play().catch(()=>{})}catch(e){}")
one("const close=mk('button',null,'닫기');close.onclick=closeStudio;\n row.append(again,close);", "const close=mk('button','go','당근밭으로');close.onclick=closeStudio;\n row.append(again,close);")
# r76: 피드 카드에서 답 전체 읽기(교정본, 그 아래 원문)와 읽는 데 걸리는 시간 (R-086, R-087)
one("function scriptToggle(text,fix){", """function fullToggle(text,fix,hl){
 const w=mk('div','scripts fullt'),full=(fix&&fix!==text?fix:text||'').trim(),has=!!(fix&&text&&fix!==text),sent=hl.textContent.trim(),more=full&&full!==sent;
 if(!more&&!has)return w;
 const p=mk('div','fullp'),b=mk('button','moret origt');p.hidden=true;b.type='button';
 if(more){const i=full.indexOf(sent),f=mk('p','fullx');if(i<0||!sent)f.textContent=full;else f.append(full.slice(0,i),mk('mark',null,sent),full.slice(i+sent.length));p.append(f)}
 if(has){const o=mk('p','fullo');o.append(mk('b',null,'원문'),document.createTextNode(text));p.append(o)}
 const put=()=>{b.textContent=p.hidden?(more?'전체 보기 ▾':'원문 보기 ▾'):'접기 ▴';b.setAttribute('aria-expanded',String(!p.hidden));if(more)hl.hidden=!p.hidden};
 b.onclick=()=>{p.hidden=!p.hidden;put()};put();w.append(p,b);return w;
}
function scriptToggle(text,fix){""")
one(" card.append(scriptToggle(e.text,e.fix));\n card.append(listenRow(y));", " card.append(fullToggle(e.text,e.fix,hl));\n card.append(listenRow(y));")
one(" card.append(scriptToggle(otxt,ftxt));\n card.append(listenRow(y));", " card.append(fullToggle(otxt,ftxt,hl));\n card.append(listenRow(y));")
one(" const d0=secs0();time.textContent=d0?fmt(Math.round(d0)):fmt(30);", " const d0=secs0()||Math.max(2,socSecs(cTxt())||Math.round(((cTxt().match(/[A-Za-z']+/g)||[]).length)*.42+1));time.textContent=fmt(Math.round(d0));")
one("say.innerHTML=TGI('mic')+' 나도 이 주제로 말하기'", "say.innerHTML=TGI('micw')+' 나도 이 주제로 말하기'")
one("sp.innerHTML=TGI('mic')+' 이 표현으로 말하기'", "sp.innerHTML=TGI('micw')+' 이 표현으로 말하기'")
# r78: 받아쓰기가 안 되는 브라우저(R-095). 목소리는 들렸는데 글이 한 자도 없으면 1분 뒤에 끝낼 수 있게 하고, 말한 것을 글로 적게 한다. 인증 기준(1분·25단어)은 적은 글로 그대로 본다
one("function evaWords(){return ", "// 받아쓰기가 아예 없거나, 막혔거나, 20초 넘게 말했는데 한 자도 안 나왔을 때\nlet srBad=false;\nfunction noScript(){\n if(!cur||cur.kind==='seereal'||cur.kind==='photo'||cur.appendRun||(phase!=='rec'&&phase!=='pause')||silText()||!heardVoice)return false;\n if(srBad||(!SR&&!plug('SpeechRecognition')))return true;\n return (phase==='pause'?(certOpen?certPausedEl:silPausedEl):(performance.now()-t0)/1000)>=20;\n}\nfunction evaWords(){return ")
one("if(e.error==='not-allowed'||e.error==='service-not-allowed')sr=null};", "if(e.error==='not-allowed'||e.error==='service-not-allowed'){sr=null;srBad=true}};")
one("heardVoice=!!ap;silResetClock();", "heardVoice=!!ap;srBad=false;$('#session').classList.remove('noscr');silResetClock();")
one(" const w=certWordCount(text);\n const okT=el>=CERT_SEC-0.5,okW=w>=WORD_TARGET;\n if(okT&&okW)return true;", " const w=certWordCount(text),ns=noScript();\n const okT=el>=CERT_SEC-0.5,okW=w>=WORD_TARGET||ns;\n if(okT&&ns&&cur)cur._typed=true;\n if(okT&&okW)return true;")
one(" const w=evaWords(),okT=el>=CERT_SEC-0.5,okW=w>=WORD_TARGET;\n if(okT&&okW){closeCertGate();return}", " const w=evaWords(),okT=el>=CERT_SEC-0.5,okW=w>=WORD_TARGET||noScript();\n if(okT&&okW){closeCertGate();return}")
one(" if(tw)tw.textContent=w+' / '+WORD_TARGET+'단어';", " const typed=noScript();if(tw)tw.textContent=typed?'끝나고 적기':w+' / '+WORD_TARGET+'단어';")
one("||rec.state==='inactive'||!evaWords())return false;\n cur._short=true;", "||rec.state==='inactive'||!(evaWords()||noScript()))return false;\n cur._short=true;")
one("||!rec||!evaWords())return;\n const now=Date.now();", "||!rec||!(evaWords()||noScript()))return;\n const now=Date.now();")
one(" if(p.secs>=CERT_SEC&&w>=WORD_TARGET){delete d.cut;", " if(p.secs>=CERT_SEC&&(w>=WORD_TARGET||!String(p.text||'').trim())){delete d.cut;")
one("   if(noCert){\n     if(daily){showWordCut(cur,certW);return}", "   const typed=!!cur._typed&&!text;delete cur._typed;\n   if(noCert&&!typed){\n     if(daily){showWordCut(cur,certW);return}")
one("ok=n>0&&evaWords()>=WORD_TARGET;g.dataset.end=", "ok=n>0&&(evaWords()>=WORD_TARGET||noScript());g.dataset.end=")
one("ok=n>0&&evaWords()>=WORD_TARGET,sig=", "ns=noScript(),ok=n>0&&(evaWords()>=WORD_TARGET||ns),sig=")
one(" const b=$('#sBtn');if(!b||(sig===talkBtnSig", " {const S=$('#session');if(S)S.classList.toggle('noscr',ns)}\n const b=$('#sBtn');if(!b||(sig===talkBtnSig")
one("const talkGot=n=>!(cur&&(cur.appendRun||(cur.takes&&cur.takes.length)))&&talkBase<n&&evaWords()>=WORD_TARGET;", "const talkGot=n=>!(cur&&(cur.appendRun||(cur.takes&&cur.takes.length)))&&talkBase<n&&evaWords()>=WORD_TARGET;")
one(" if(el<60)return '1분만 말해 봐';", " if(el<60)return noScript()?'받아쓰기가 안 되면 끝나고 적으면 돼':'1분만 말해 봐';")
one("if(rw)rw.classList.toggle('ok',certSnap.okW);", "if(rw)rw.classList.toggle('ok',certSnap.okW&&!typed);")
one("function fbGateApplies(s){return !!(s&&s.date===todayKey()", "function fbGateApplies(s){return !!(s&&!s.noCert&&s.date===todayKey()") # 글이 없거나 짧은 기록에는 `피드백 받기 광고` 칸이 필요 없다
# 내 말 확인: 글이 없으면 적어 달라고 하고, 25단어 전에는 교정·인증으로 넘어가지 않는다
one(" $('#revTx').value=revLines(p);revCount();\n", " $('#revTx').value=revLines(p);revCount();\n {const ty=!(p.segments||[]).length&&s.kind!=='seereal'&&s.kind!=='photo',R=$('#review');R.classList.toggle('typed',ty);$('#revTx').placeholder=ty?'기억나는 대로 영어로 적어 봐':'받아쓴 내용을 고쳐 줘';R.querySelector('.rvedithead label').textContent=ty?'내가 말한 것':'받아쓴 내용';R.querySelector('.rvlead').textContent=ty?'이번에는 받아쓰기가 안 됐어. 말한 것을 25단어만 적어 줘':'녹음을 들으며 잘못 들은 부분을 고친 뒤, 교정을 받아 봐'}\n")
one("function reviewPost(){\n", """// 적은 글이 25단어가 안 되면: 교정은 더 적게 하고, 그냥 저장은 인증 없이 지난 기록에만
function revNeed(save){
 const s=cur,p=s&&s._pending,v=$('#revTx').value;if(!p||(p.segments||[]).length||s.kind==='seereal'||s.kind==='photo'||certWordCount(v)>=WORD_TARGET)return false;
 if(!save){$('#review .rvlead').textContent=(WORD_TARGET-certWordCount(v))+'단어만 더 적으면 교정을 받을 수 있어';$('#revTx').focus();return true}
 const t=v.replace(/\\s+/g,' ').trim(),old=!!(s.takes&&s.takes.length);if(!old)s.noCert=true;s._pending=null;
 s.takes.push({blob:p.blob,mime:p.mime,secs:p.secs,text:t,segments:t?[t]:[],ts:Date.now(),wave:p.wave});
 sessions=[s,...sessions.filter(x=>x.id!==s.id)];persist(s);clearRevDraft();revStop();$('#review').hidden=true;document.body.style.overflow='';renderHome();
 toast(old?'지난 기록에 남겼어':'지난 기록에 남겼어. 오늘 인증은 25단어부터야',3200);return true;
}
function reviewPost(){
 if(revNeed(true))return;
""")
one("function reviewFeedback(){\n", "function reviewFeedback(){\n if(revNeed(false))return;\n")
# v282-r79: 없는 광고를 기다리게 하지 않는다(R-097) · 첫날이 일요일이면 주간 리포트 대신 평소 화면(R-099) · 연속 보너스 이름(R-100) · 적게 말한 날은 비교하지 않기(R-102)
one(" const locked=fbGateLocked();\n done.classList.toggle('fb-locked',locked);", " if(fbGateLocked()){st.ui.fbUnlocked=st.ui.fbUnlocked||{};st.ui.fbUnlocked[ds.id]=Date.now();saveSt()}\n const locked=false;\n done.classList.toggle('fb-locked',locked);")
one(" if(mile)type='streak';\n else if(", " const firstDay=doneDays().size<=1;if(firstDay&&cheerDow(tk)===0)c.lastWeeklyCheerKey=weekKey(tk);\n if(mile)type='streak';\n else if(")
one("?QUEST_BONUS:0;\n [[talk,'말하기']", "?QUEST_BONUS:0,np=newParts(doneBefore),sumOf=re=>np.reduce((a,x)=>a+(re.test(x[0])?x[1]:0),0),sk=sumOf(/연속/),wk=sumOf(/주간/);\n [[talk,'말하기']")
one("[more-qb,'보너스']]", "[sk,'연속 보너스'],[wk,'주간 보너스'],[more-qb-sk-wk,'보너스']]")
one("subTxt=d>0?`어제보다 ${d}단어 더 길게 말했어.`:d===0?`어제랑 같은 ${day.words}단어 말했어.`:`오늘은 ${day.words}단어, 어제보다 ${-d}단어 짧게 말했어.`", "subTxt=d>0?`어제보다 ${d}단어 더 길게 말했어.`:`오늘 ${day.words}단어 · ${fmt(day.secs)} 말했어.`")
# R-103: 뒤돌아보기 정규식은 iOS 16.3까지 글로 적기만 해도 앱 전체가 안 열린다. 같은 뜻으로 바꾼다
one(".split(/(?<=[.!?])\\s+|\\n/)", ".replace(/([.!?])\\s+/g,'$1\\n').split(/\\n+/)")
one("text.split(/(?<=[.!?])\\s+/)", "text.replace(/([.!?])\\s+/g,'$1\\n').split(/\\n+/)")
if 'family=Lexend' not in s:
    s = s.replace('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard', HEAD + '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard', 1)
if 'redesign.css' not in s:
    i = s.rindex('</style>') + len('</style>')
    s = s[:i] + '\n<link rel="stylesheet" href="redesign.css">' + s[i:]
s = re.sub(r'/\* 리디자인 v2 연결.*?TGV2_INIT\(\);\n(?:if\(tab===\'my\'\)renderMy\(\);\n)?', '', s, flags=re.S)
if True:
    # 앱 스크립트 맨 끝(같은 블록 안)에서 필요한 함수만 넘긴다
    j = s.rindex('</script>', 0, s.rindex('<script src="redesign.js">') if '<script src="redesign.js">' in s else len(s)); k = s.rindex('}', 0, j)
    hook = r'''/* 리디자인 v2 연결 (tools/redesign-v2.py가 넣는다) */
window.TGV2={onbDone:()=>hideOnboarding(true),note:t=>{addNote(t);saveSt()},guard:()=>{guardStreak();renderHome()},give:n=>{if(DEBUG){st.wallet.bonus.push({date:todayKey(),amount:n,reason:'검사'});saveSt();renderHome()}},shieldClear:()=>{if(DEBUG){st.shop.shieldDays=[];if(st.social.dive)st.social.dive={};saveSt()}},rest:{n:()=>st.shop.shields,max:SHIELD_MAX,price:SHIELD_PRICE,wallet:()=>econ().wallet,buy:buyShield},dayQ:k=>({i:dayQ(k),q:QS[dayQ(k)].q}),opened:()=>({old:sessions.some(s=>s.date<todayKey()&&s.takes&&s.takes.length&&!/^demo-/.test(s.id)),say:todayDailyDone(),plant:Object.keys(st.words).length>0,share:Object.keys(st.social.shared).length>0,sr:sessions.some(isSeeReal),club:!!guildJoined('book-club-3')||!!(window.TGCLUB&&window.TGCLUB.member())}),questState,challengeOn,doneDays,todayKey,key,chkSrDone,openMemberSeeReal,isSleeper,avHTML,aiOf,correctText,koMixParts,hlRanges,isSeeReal,streakInfo,rrect,userStartDay,shieldDays:()=>st.shop.shieldDays||[],getName:()=>st.profile.name||'',setName:v=>{st.profile.name=String(v).replace(/\s+/g,' ').trim().slice(0,20)||'나';saveSt();if(window.TGLIVE)window.TGLIVE.name().catch(()=>{});renderHome()},loadImg,micMine,streak:()=>{const i=streakInfo();return{cur:i.cur,best:i.best}},mic:()=>+st.mic||0,setMic:(n,t)=>{st.mic=n;addNote(t);saveSt()},demo:{on:DEMO,ready:()=>loaded,seed:L=>{L.forEach(o=>{const d=kOf(dnum(todayKey())-o.ago),ts=kd(d).getTime()+(o.h||20)*36e5,id='demo-'+d+'-'+(o.h||20);if(sessions.some(s=>s.id===id))return;const i=QS.findIndex(x=>x.q===o.q),t={blob:null,mime:'audio/webm',secs:o.secs,text:o.text,segments:[],ts,ai:{text:o.text,corrected:o.fix,items:o.items||[],translations:[],phrases:o.phrases||[],praise:'',ts}},s={id,qid:i<0?null:i,c:i<0?'Daily Life':QS[i].c,q:o.q,mode:o.secs>=120?120:60,date:d,ts,takes:[t],words:attWords(t),noCert:false,confirmedAt:ts};sessions=[s,...sessions];persist(s)});st.wallet.bonus.push({date:todayKey(),amount:100,reason:'체험 당근'});saveSt();renderHome()}},share:{fix:s=>{const t=s.takes&&s.takes[s.takes.length-1];return t?feedFixOf(s,t):''},find:id=>sessions.find(s=>s.id===id)||null,undo:s=>{delete st.social.shared[s.id];saveSt()},can:s=>!!(s&&s.takes&&s.takes.length&&!s.noCert&&!isSeeReal(s)&&s.kind!=='photo'),on:s=>!!st.social.shared[s.id],gift:s=>s.date===todayKey()&&!(st.social.shareC||{})[todayKey()],set:(s,on)=>{let got=false;if(on)st.social.shared[s.id]=Date.now();else delete st.social.shared[s.id];if(window.TGLIVE)window.TGLIVE.share(s,on);if(on&&window.TGV2.share.gift(s)){(st.social.shareC=st.social.shareC||{})[todayKey()]=1;st.wallet.bonus.push({date:todayKey(),amount:1,reason:'멤버들과 나누기'});got=true}saveSt();if(got)try{renderHome()}catch(e){}if(tab==='feed')renderFeed();return got},count:s=>s.date===todayKey()&&s.qid!=null?sameQuestionData({qid:s.qid,q:s.q,c:s.c}).list.length:0,open:s=>{closeDone();const t=s.date===todayKey()&&s.qid!=null;feedQ=t?{qid:s.qid,q:s.q,c:s.c}:null;feedTab='quest';feedMode='room';feedDay=null;if(tab==='feed')renderFeed();go('feed');setTimeout(()=>window.scrollTo({top:0,behavior:'auto'}),60)}},st:{openMember,weekGoal,chPhase,reserved:challengeReserved,ensureMatch,memberById,nudged:socNudged,setNudge,toast,grantQuest,srGo,srToday,ig:josaIga,eul:josaEulReul,jong:nameHasJong,bonus:QUEST_BONUS,shields:()=>st.shop.shields,streak:()=>streakInfo().cur,after:()=>{renderFriendPill();renderCheckin();if(tab==='feed')renderFeed()},reserve:on=>{if(chPhase()!=='open')return false;if(chLive())return window.TGLIVE.reserve(on);const c=st.social.challenge=Object.assign({on:true},st.social.challenge);c.reserve={week:nextWeekKey(),on};saveSt();return true},me:()=>rabbitView({level:stageOf(carrotsTotal()),outfit:st.shop.equipped,plain:true,eyes:true})},club:{dictKo:en=>dictLoad().then(()=>{const q=mmWord(en),f=[q,q.replace(/^(?:to|a|an|the) /,'')];const L=dictAll();for(const x of f.concat(f[1].includes(' ')?[]:lemmas(f[1]))){const w=L.find(w=>w.en.toLowerCase()===x);if(w&&/[가-힣]/.test(w.ko))return w.ko}return ''}),trans:t=>mmTrans(String(t).replace(/\s+/g,' ').trim(),'en','ko').then(r=>{const d=document.createElement('textarea');d.innerHTML=(r&&r.text)||'';const k=d.value.trim();return /[가-힣]/.test(k)?k:''}),toast,getMic,releaseMic,micErr:handleMicError,plant:toggleWord,planted:en=>!!gexBookmarked(en),say:socSay,stop:socStop,confirm:tgConfirm,leave:toggleGuildJoin,joined:guildJoined},myChar:()=>myRabbit(stageOf(carrotsTotal()),{still:true}),shop:{parts:setParts,owns,ownsSet,setOn,payPrice,setFull,partNm:PART_NM,buySet,buyPart,wearSet,wearPart,forSale,col:cosCol,wallet:()=>econ().wallet,eq:()=>st.shop.equipped,stamp:l=>{if(!st.shop.stampBg){st.shop.stampBg=l[Math.floor(Math.random()*l.length)];saveSt()}return st.shop.stampBg},list:COSTUMES,trying:()=>tryOn,tryOn:(o,jump)=>{tryOn=o;jumpNext=!!jump;renderShop()},setCol:(c,v)=>{st.shop.colors=Object.assign({},st.shop.colors,{[c.id]:v});saveSt();renderShop()},view:o=>rabbitView({level:STAGES.length-2,outfit:o,still:true,plain:true}),live:o=>rabbitView({level:STAGES.length-2,outfit:o,plain:true,eyes:true})}};
const drawTalkCard0=drawTalkCard;
drawTalkCard=async s=>{try{if(window.TGV2.card)return await window.TGV2.card(s)}catch(e){console.warn('card',e)}return drawTalkCard0(s)};
if(window.TGV2_INIT)window.TGV2_INIT();
if(tab==='my')renderMy();
'''
    s = s[:k] + hook + s[k:]
    if 'src="redesign.js"' not in s:
        i = s.rindex('<link rel="stylesheet" href="redesign.css">')
        s = s[:i] + '<link rel="stylesheet" href="toki-live.css">\n<script src="redesign.js"></script>\n<script src="live.js"></script>\n<script src="club.js"></script>\n<script src="unlock.js"></script>\n' + s[i:]
# r81 (R-109): 사전에 없던 말 묶음을 더하고, 한국어는 낱말 첫머리부터 맞는 것을 먼저 보여 준다(책 → 산책로, 아내 → 알아내다 막기)
one("'drama','life','hobby'];let dictMoreP", "'drama','life','hobby','need'];let dictMoreP")
one(" return dictAll().map(w=>[sc(w),w]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||a[1].en.length-b[1].en.length).slice(0,6).map(x=>x[1])}", """ const KQ=/[가-힣]/.test(q),hd=(k=>w=>{const s=w.ko.toLowerCase().replace(/^[~(\\s]+/,'');return s===q?0:s.split(/[,;]\\s*/).some(x=>x.replace(/^[~(\\s]+/,'')===q)?1:new RegExp(k+'(?:[을를이가은는에도로와과]|에서)?(?=$|[\\\\s,;)!?.])').test(s)?2:s.startsWith(q)?3:new RegExp(k).test(s)?4:5})('(?:^|[\\\\s,;~(·/])'+esc(q));
 const L=dictAll().map(w=>[sc(w),w,KQ?hd(w):0]).filter(x=>x[0]<9&&x[2]<5);
 if(KQ&&!L.length&&!again)for(const v of koForms(q)){const r=dictFind(v,1);if(r.length)return r}
 return L.sort((a,b)=>a[0]-b[0]||a[2]-b[2]||a[1].en.length-b[1].en.length).slice(0,6).map(x=>x[1])}""")
one("function dictFind(q){", """// 말하는 꼴로 찾아도 나오게: 외로워·외롭다 → 외로운, 졸려 → 졸린, 피곤해 → 피곤
function koForms(q){
 const k=q.replace(/\\s+$/,'').replace(/(?:요|서)$/,''),o=[];
 const b=/([가-힣])다?$/.exec(k);if(b){const c=b[1].charCodeAt(0)-0xAC00,h=k.slice(0,b.index);if(c%28===17)o.push(h+String.fromCharCode(0xAC00+c-17)+'운');if(c%28===0)o.push(h+String.fromCharCode(0xAC00+c+4))}
 if(/워$/.test(k))o.push(k.slice(0,-1)+'운');if(/려$/.test(k))o.push(k.slice(0,-1)+'린');if(/파$/.test(k))o.push(k.slice(0,-1)+'픈');
 const st=k.replace(/(?:했어|했다|하다|하고|하는|해|됐어|되다|돼|이다|났어|나다|나|다)$/,'');if(st!==k&&st.length>1)o.push(st);
 const fw=k.split(' ')[0];if(fw!==k&&fw.length>1)o.push(fw);
 return o}
function dictFind(q,again){""")
# r81 (R-111): 스킨과 질문팩·힌트도 잘못 사면 5초 안에 되돌릴 수 있다
one("function buyItem(it){if(owns(it)||!spend(", "function buyItem(it){shopUndo(it.name,()=>buyItem0(it))}\nfunction buyItem0(it){if(owns(it)||!spend(")
one("else st.shop.packs.push(x.id.slice(5));\n    saveSt();renderShop()};", """else st.shop.packs.push(x.id.slice(5));
    saveSt();renderShop();
    if(x.id!=='cardpack')toast(x.name+' 샀어 · 당근 -'+x.price,5000,{label:'되돌리기',ms:5000,fn(){const S0=st.shop;if(x.id==='hint'){if(S0.hints<1)return;S0.hints--}else if(x.id==='reroll'){if(S0.rerolls<1)return;S0.rerolls--}else{const i=S0.packs.indexOf(x.id.slice(5));if(i<0)return;S0.packs.splice(i,1)}
     st.wallet.spent=Math.max(0,st.wallet.spent-x.price);const LG=st.carrotLog||[],j=LG.map(y=>y.label).lastIndexOf(lb);if(j>=0)LG.splice(j,1);saveSt();renderChips();if(tab==='shop')renderShop();toast('되돌렸어 · 당근 +'+x.price)}})};""")
# r81 (R-112): 추천 표현을 하나 심어도 나머지 둘은 그 자리에 남는다. 당근밭을 나갔다 오면 사라진다
one(" box.textContent='';{const o=$('#gpSugs');if(o)o.remove()}", " box.textContent='';{const o=$('#gpSugs');if(o&&!(order.length&&o.dataset.keep))o.remove()}")
one("b.onclick=()=>gexThen(toggleWord(p),()=>{if(tab==='words')renderWords()});r.append(tx,b);g.append(r)});", "b.onclick=()=>{if(b.disabled)return;const g0=b.closest('#gpSugs');if(!g0.dataset.keep)addEventListener('hashchange',()=>g0.remove(),{once:true});g0.dataset.keep='1';b.disabled=true;b.textContent='심음';gexThen(toggleWord(p),()=>{if(tab==='words')renderWords();if([...g0.querySelectorAll('button')].every(x=>x.disabled))g0.remove()})};r.append(tx,b);g.append(r)});")
one("toast('당근밭에 심었어 · '+text+' · 1분 말하기에서 써먹으면 자라')", "toast(text+' 심었어. 1분 말하기에서 쓰면 자라')")
# r81 (R-107): 바로 앞말이 usually·always면 글 다른 곳에 was가 있어도 늘 하는 일로 본다
one("const r=koMixSay(sg.ko,pres);out+=t.slice(at,sg.i);", "const r=koMixSay(sg.ko,pres||/\\b(?:usually|always|often|sometimes)\\s*$/i.test(t.slice(at,sg.i)));out+=t.slice(at,sg.i);")
# r81 (R-114): 알림 안내를 두 문장으로
one("정확한 시간에 오는 알림은 앱 버전에서 줄게. 지금은 앱을 열었을 때 알림 시간이 지났고 오늘 아직 안 했으면 홈 화면 아이콘에 배지를 달아 둘게.", "지금은 홈 화면에 둔 앱 아이콘에 배지로만 알려 줘. 시간 맞춰 울리는 알림은 앱 버전에서 줄게.")
# r82 (R-116): 시리얼로그 길이는 실제로 말한 초. 내 목소리로 올린 것은 그 녹음을 튼다 (R-122)
one(" const sec=+it.mode||+it.secs||15;\n return sec>15?'30초':'15초';", " const sec=Math.round(+it.secs||+it.mode||0);\n return sec?Math.max(1,sec)+'초':'';")
one("((cur.mode||15)>15?'30초 녹음':'15초 녹음');dtop", "srDurLabel({secs:tkl0.secs,mode:cur.mode})+' 녹음';dtop")
one("const lbl=(mine.srHow==='text'||tk.typed)?'글':((mine.mode||15)>15?'30초':'15초');", "const lbl=(mine.srHow==='text'||tk.typed)?'글':srDurLabel({secs:tk.secs,mode:mine.mode});")
one(" const dur=+s.mode||+tk.secs||15;\n", "")
one("'SEEREAL · '+(dur>15?'30초':'15초')+' · '+dstr", "'SEEREAL · '+srDurLabel({secs:tk.secs,mode:s.mode})+' · '+dstr")
one("big.setAttribute('aria-label','시리얼로그 30초 재생');hero", "big.setAttribute('aria-label','시리얼로그 듣기');hero")
one("S.playing?'일시정지':'시리얼로그 30초 재생'", "S.playing?'일시정지':'시리얼로그 듣기'")
one("typed:!!(s.srHow==='text'||t.typed),\n   text:t.text||''", "typed:!!(s.srHow==='text'||t.typed),blob:s.srVoice==='mine'&&t.blob&&t.blob.size?t.blob:null,\n   text:t.text||''")
one("function srSpeak(text,g,rate,ondone){", """// 올린 사람이 내 목소리를 골랐으면 그 녹음을 튼다. 못 틀면 앱 목소리로
function srOwn(src,rate,ondone,fallback){
 const u=typeof src==='string'?src:URL.createObjectURL(src),free=()=>{if(u!==src)URL.revokeObjectURL(u)};let over=false;
 const fb=()=>{if(over)return;over=true;free();fallback()};
 try{socAudio.pause()}catch(e){}
 socAudio.onended=()=>{if(over)return;over=true;free();ondone&&ondone()};socAudio.onerror=fb;socAudio.src=u;
 try{socAudio.playbackRate=rate||1}catch(e){}
 socAudio.play().catch(e=>{if(e.name!=='AbortError')fb()});
 return true}
function srSpeak(text,g,rate,ondone){""")
one("  socSay(it.fix||it.text,g.gender,()=>{if(!srv.playing)return;", "  const vend=()=>{if(!srv.playing)return;")
one("play.setAttribute('aria-label','시리얼로그 듣기')});\n };", "play.setAttribute('aria-label','시리얼로그 듣기')},app=()=>socSay(it.fix||it.text,g.gender,vend);\n  if(it.blob){const tk0=sayTok;srOwn(it.blob,1,()=>{if(tk0===sayTok)vend()},()=>{if(tk0===sayTok)app()})}else app();\n };")
one("const S={rate:1,loop:false,mode:hasFix?'c':'o',playing:false,tok:0};", "const S={rate:1,loop:false,mode:hasFix&&!c.audio?'c':'o',playing:false,tok:0};")
one("const total=()=>Math.round(socSecs(txt())||c.secs||30);", "const total=()=>{const a=c.audio&&S.mode==='o',w=(txt().match(/[A-Za-z']+/g)||[]).length;return Math.max(1,Math.round((!a&&socSecs(txt()))||(!a&&c.live&&w*.42+1)||c.secs||30))};")
one("if(!srSpeak(txt(),c.g||'f',S.rate,done)){", "const say=()=>srSpeak(txt(),c.g||'f',S.rate,done);\n   if(!(c.audio&&S.mode==='o'?srOwn(c.audio,S.rate,done,()=>{if(t===S.tok&&!say())stop()}):say())){")
# r82 (R-117): 지난 날 내 글은 올린 때로
one("const whenTxt=(x.n>=2&&s.ts)?whenOf(s.ts):'방금';", "const ts0=t.ts||s.ts,whenTxt=ts0&&(x.n>=2||Date.now()-ts0>6e5)?koWhen(whenOf(ts0)):'방금';")
# r82 (R-119): 시리얼로그 교정 미리보기도 고친 자리만 짝으로
one(" (c.items||[]).forEach(it=>{\n  const full=", " const prs=fixPairs(c.items).filter(p=>p.fix);\n if(prs.length)prs.forEach(p=>items.push({me:p.me,fix:p.fix,hp:[p.fix],ko:p.ko}));\n else (c.items||[]).forEach(it=>{\n  const full=")
one("km.forEach(p=>{if(p.en&&!items.some(x=>x.fix===p.en))", "km.forEach(p=>{if(p.en&&!items.some(x=>x.fix===p.en||x.me===p.ko))")
# r82 (R-123): 시리얼로그 교정도 말한 토막대로 문장을 나눈다. 글을 고쳤으면 토막을 안 쓴다
one("function srFbCalc(text){\n const raw=String(text||'').replace(/\\s+/g,' ').trim();\n const c=correctText(raw,[]);", "function srFbCalc(text,segs){\n const raw=String(text||'').replace(/\\s+/g,' ').trim(),sg=segs&&segs.join(' ').replace(/\\s+/g,' ').trim()===raw?segs:[];\n const c=correctText(raw,sg);")
one("const fb=srFbCalc(tk.text||'');", "const fb=srFbCalc(tk.text||'',tk.segments);")
# r82 (R-115): 옷 색·단품·사기 단추는 코스튬 칸에서만
one(" const e=econ(),si=stageOf(e.xp),lv=si+1,box=$('#shopItems');\n", " const e=econ(),si=stageOf(e.xp),lv=si+1,box=$('#shopItems');$('#vShop').dataset.tab=shopTab;\n")
# r85 (R-136): 수를 나타내는 말 뒤의 막힌 이름은 여럿으로(a lot of 회의 → a lot of meetings)
one("   else if((r.noun||/^(?:a|an|the|my) /i.test(rep))&&ART){", "   else if(r.noun&&/\\b(?:a lot of|lots of|so many|too many|many|a few|several|some|two|three|four|five|six|these|those|all the|other)\\s*$/i.test(out)){const c=/^an? /.test(rep)||/^(?:the|my) (?!subway|bus|train|air|weather|work|homework|health|beach|doctor|dentist|gym|UK|US|trip|Han|rain|snow)/.test(rep)&&!/(?:work|weather|s)$/.test(rep);rep=rep.replace(/^(?:a|an|the|my|some) /,'');if(c)rep=/[^aeiou]y$/.test(rep)?rep.slice(0,-1)+'ies':/(?:s|sh|ch|x)$/.test(rep)?rep+'es':rep+'s'}\n   else if((r.noun||/^(?:a|an|the|my) /i.test(rep))&&ART){")
# r85 (R-137): my kid 아파서 I took … → my kid was sick, so I took … / 갑자기가 앞에 붙은 말도 주어 뒤에 잇는다
one("&&/^(?:I|it)\\b/.test(rep)){const pl=", "&&/^(?:(?:because |suddenly )?(?:I|it))\\b/.test(rep)){const sd=/^suddenly /.test(rep),bc=/^because (?:I|it) (was|is) /.exec(rep)||/^because I('m) /.exec(rep);if(sd)rep=rep.slice(9);const pl=")
one("    if(/^(?:I'm|it's) /.test(rep))rep=(pl?'are ':'is ')", "    if(/^because /.test(rep)){if(!bc){out+=sg.ko;at=sg.i+sg.len;return}rep=(bc[1]==='was'?(pl?'were ':'was '):(pl?'are ':'is '))+rep.slice(bc[0].length)+(subj?', so':'')}\n    else if(/^(?:I'm|it's) /.test(rep))rep=(pl?'are ':'is ')")
one("else if(/^I /.test(rep)&&(r.past||pl))rep=rep.slice(2);", "else if(/^I /.test(rep)&&(r.past||pl))rep=(sd?'suddenly ':'')+rep.slice(2);")
one("((?:my|our|his|her|the|this|these) [a-z]+|we|they|he|she|you)\\s*$/i.exec(out);", "((?:my|our|his|her|the|this|these) [a-z]+(?:-[a-z]+)*(?: (?:leaders?|members?|managers?|friends?|teachers?|mates?))?|we|they|he|she|you)\\s*$/i.exec(out)||(n=>n&&!/^(?:I|It|This|That|There|Yesterday|Today|Tomorrow|Tonight|Then|So|And|But|Because|Well|Also|Maybe|Actually|Honestly|Really|Now|Finally|Sometimes|Usually|Suddenly|After|Before|When|While|If|Just|Oh|Yes|No|Yeah|Okay|Ok|Um|Uh|Like|Or|Still|Later|Anyway|[A-Z][a-z]+day)$/.test(n[1].split(' ').pop())?n:null)(/(?:^|[.!?\\u2028,] *|\\b(?:and|but|so|because|then|when) )((?:my [a-z]+ )?[A-Z][a-z]+)\\s*$/.exec(out));\n   if(!SB&&/^I g[ai]ve me /.test(rep)){out+=sg.ko;at=sg.i+sg.len;return}\n   /* we 싸웠어 but 화해했어 → we argued but we made up */\n   if(r.past&&/^I (?!was|had)/.test(rep)&&/\\bwe\\b(?:(?!\\b(?:i|he|she|they|you|my)\\b)[^.!?\\u2028])*\\b(?:and|but|so|then)\\s*$/i.test(out))rep='we'+rep.slice(1);")
# r85 (R-140): 토막 앞이 때를 말하는 마디면(on weekends I …) 앞 문장에 붙이지 않는다
one("LEADS=/^(?:because|after|before|as soon as)\\b[^,]{3,},/i;", "LEADS=/^(?:because|after|before|as soon as)\\b[^,]{3,},|^(?:(?:on|in|at) (?:(?:the |my )?(?:weekends?|weekdays?|mornings?|evenings?|afternoons?|summer|winter|fall|spring|future)|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|night|first|that (?:day|time))) (?:i|i'm|we|they|he|she|it|it's|my|our|there)\\b/i;")
one("SUB.test(t)&&!/^(?:my|this)$/i.test(t)&&c.length>=(/^(?:it|it's|there|there's)$/i.test(t)?8:12))", "SUB.test(t)&&!/^(?:my|this)$/i.test(t)&&c.length>=(/^(?:it|it's|there|there's)$/i.test(t)?8:12)&&!(/^it$/i.test(t)&&!FRAG_VERBS.has(n.toLowerCase())&&!/(?:ed|s|n't|ly)$/i.test(n))&&!/\\bafter (?:i|we) (?:[a-z']+ ){0,3}[a-z']+$/i.test(c.join(' '))||/^after$/i.test(t)&&c.length>=7&&/^after (?:i|we) (?:[a-z']+ ){1,4}(?:i|we) /i.test(w.slice(i).join(' ')))")
# r85: what is it 뭐라고 하지 … 처럼 낱말을 찾던 말은 영어 쪽도 뺀다
one(" if(r&&r.drop){out=out.replace(/ +$/,' ');", " if(r&&(r.drop||r.en)&&/^(?:영어로 )?(?:뭐지|뭐더라|뭐였지|뭐라고?\\s?하지|뭐라\\s?그러지|뭐였더라)/.test(sg.ko))out=out.replace(/(^|[\\s\\u2028])(?:what is it|what was it|what's it called|what do you call it|how do (?:i|you) say(?: it| that)?)\\s*$/i,'$1');\n  if(r&&r.drop){out=out.replace(/ +$/,' ');")
one("has=c.length&&clauseLike(c.join(' '));", "cj=c.join(' '),has=c.length&&(clauseLike(cj)||/\\b(?:i|we|they|he|she|it|my|our|the)\\b/i.test(cj)&&hasVerb(wordsOf(cj)));")
# r85 (R-138): I want to 아무것도 안 하고 싶어 → I don't want to do anything, feel like 답답해 → feel frustrated, I think 번아웃… 은 그대로 잇는다
one("   const BEX=", "   {const w=/\\bI want to\\s*$/i.exec(out);if(w&&/^I don't want to /.test(rep))out=out.slice(0,w.index);const f=/\\b(feel|feels|felt) like\\s*$/i.exec(out);if(f&&/^I(?:'m| was) /.test(rep)&&r.adj)out=out.slice(0,f.index)+f[1]+' '}\n   const BEX=")
# r85: 앞에 붙은 두세 낱말짜리 군말(뭐라고 하지 산 정상)도 뺀다
one("  if(KO_FILL.test(w[0])){w.shift();ch=true}", "  const fn=[3,2].find(n=>w.length>n&&KO_FILL.test(w.slice(0,n).join(' ')));if(fn){w=w.slice(fn);ch=true}\n  else if(KO_FILL.test(w[0])){w.shift();ch=true}")
# r85 (R-137): 쉐도잉에는 한국어가 남은 문장을 넣지 않는다. 영어 문장이 하나도 없을 때만 그대로
one("  const ok=w.length>=5&&w.length<=22&&clauseLike(s)&&", "  const ok=w.length>=5&&w.length<=22&&!/[가-힣]/.test(s)&&clauseLike(s)&&")
one(" if(!good.length)return all.map((s,i)=>i).filter(i=>enW(all[i]).length>=3).slice(0,5);", " if(!good.length){const a=all.map((s,i)=>i).filter(i=>enW(all[i]).length>=3),e=a.filter(i=>!/[가-힣]/.test(all[i]));return (e.length?e:a).slice(0,5)}")
# r85: 마침표 없이 이어진 글에서 what is / it 사이를 자르지 않는다
one("|like|believe|maybe|the|a|an)$/i;\n const out=[];let c=[];", "|like|believe|maybe|the|a|an|is|are|was|were|do|does|did|can|could|will|would|should|have|has)$/i;\n const out=[];let c=[];")
# r85 (R-130): 어제 말하지 않았으면(쉬기권) 어제와 견주거나 하루도 안 빠졌다고 하지 않는다
one(" let cand=all.filter(x=>!c.usedComments.includes(x.id));", " {const dd=doneDays(),n0=dnum(todayKey()),gap=s>1&&[...Array(Math.min(s,31))].some((_,i)=>!dd.has(kOf(n0-i))),f=gap?all.filter(x=>!/어제보다|안 빠지고|하루도|내내|동안 매일|안 끊기고/.test(x.text)):all;if(f.length)all.splice(0,all.length,...f)}\n let cand=all.filter(x=>!c.usedComments.includes(x.id));")
# r85 (R-131): 이번 주에 시작한 사람에게는 지난주 기록이 없다고 하지 않는다
one(" else chip.textContent=`${cmp} 기록이 없었어`;\n sub.append(chip);", " else if(isCur&&userStartDay()>=wk)chip.textContent='첫 주야. 잘 시작했어';\n else chip.textContent=`${cmp} 기록이 없었어`;\n sub.append(chip);")
# r86 (R-149): 보상 칩에 같은 이름의 `보너스`가 둘 나오지 않게 무엇으로 받았는지 적는다 (당근 수는 그대로)
one("[more-qb-sk-wk,'보너스']]", "[dx,'모으기 보너스'],[cd,'표현 카드'],[om,'표현 미션'],[more-qb-sk-wk-dx-cd-om,'선물']]")
one("wk=sumOf(/주간/);", "wk=sumOf(/주간/),dx=sumOf(/도감/),cd=sumOf(/카드 표현/),om=sumOf(/표현 미션/);")
# r86 (R-151): 지난 기록 목록의 한 줄은 확정한 교정본으로. 긴 글을 다 고치지 않고 앞 토막만 본다
one("function histGroupCard(g,rec){", """const saidMemo=new Map();
function saidLine(s,tk){
 if(!tk||!tk.text)return '';if(tk.ai&&tk.ai.corrected)return tk.ai.corrected;if(!s||!s.confirmedAt)return tk.text;if(toneLive&&tk.toneFix)return tk.toneFix;
 const a=(tk.segments||[]).length>3?tk.segments.slice(0,3):null,x=a?a.join(' '):tk.text;
 if(!saidMemo.has(x)){let f='';try{f=correctText(x,a||tk.segments).plain}catch(e){}saidMemo.set(x,f||x)}return saidMemo.get(x)}
function histGroupCard(g,rec){""")
one("said=((tk.ai&&tk.ai.corrected)||tk.text||'').replace(", "said=saidLine(s,tk).replace(")
one("mk('span','gp',g.preview||'녹음만 있어')", "mk('span','gp',saidLine(s,g.rep.tk).replace(/\\s+/g,' ').trim()||g.preview||'녹음만 있어')")
# r86 (R-152): 마이 지난 기록에서 열면 오늘 것도 질문이 펼쳐져 있다
one("oldQ=!isFT&&!isSr&&s.date<todayKey();", "oldQ=!isFT&&!isSr&&(s.date<todayKey()||doneFrom==='hist');")
# r86 (R-153): 이미 수확한 표현이면 `당근밭에서 수확하기`를 보이지 않는다
one(" const goB=mk('button','mw-go','당근밭에서 수확하기');", " if(!gardenItems().some(e=>e.status==='used'&&gexKey(e.text)===gexKey(en)))return;\n const goB=mk('button','mw-go','당근밭에서 수확하기');")
# r86 (R-154): 낱말이 맞는 표현이 있으면 예문에만 나오는 것(wake up → envy)은 뺀다
one(" if(KQ&&!L.length&&!again)", " if(!KQ&&L.some(x=>x[0]<3))for(let i=L.length;i--;)if(L[i][0]>3)L.splice(i,1);\n if(KQ&&!L.length&&!again)")
# r87 (R-145): 얼굴만 쓰는 창의 토키는 턱 밑선이 닫힌 그림으로 (tools/toki-head.py)
s = re.sub(r'(<img class="cmod-bun"[^>]*src="assets/v2/)toki([14])\.webp', r'\1head\2.webp', s)
one("im.src='assets/v2/toki1.webp'; im.alt=''; a.append(im); avs.append(a)", "im.src='assets/v2/head1.webp'; im.alt=''; a.append(im); avs.append(a)")
one("bun.setAttribute('src','assets/v2/toki1.webp')", "bun.setAttribute('src','assets/v2/head1.webp')")
# r87 (R-146): 마이크를 처음 허용했을 때는 홈에 머문다. 다시 말하기를 누르면 그때 시작한다
one(">확인했어, 녹음 시작</button>", ">마이크 허용하기</button>")
one("async function micGuideFirst(){", "let micNew=false; // 이번에 처음 안내를 보고 허용했다\nasync function micGuideFirst(){")
one("st.micGuideSeen=true;saveSt();return openMicGuide(true)}", "st.micGuideSeen=true;saveSt();return micNew=await openMicGuide(true)}")
one(" catch(e){srTarget=tg0;handleMicError(e,()=>startFlow(same,now,kind));return}\n if(!same){const tg=tg0;", " catch(e){micNew=false;srTarget=tg0;handleMicError(e,()=>startFlow(same,now,kind));return}\n if(micNew){micNew=false;srTarget=tg0;toast('마이크 켰어! 이제 말할 수 있어',2600);return}\n if(!same){const tg=tg0;")
# r87 (R-155): 담기·줍기·심기를 `심기` 하나로
s = s.replace("'✓ 담음':'+ 담기'", "'✓ 심음':'+ 심기'")
one("mkBtn('pick',IC.plus,'+ 표현 줍기')", "mkBtn('pick',IC.plus,'+ 표현 심기')")
# r92 (R-171): 전에 막힌 말은 키워드 칸 안에. 어제가 아닐 수도 있다
one("mk('span','kr-k','어제 막힌 표현: ')", "mk('span','kr-k','지난번에 막힌 말')")
s = s.replace("`어제 막힌 표현 ${recallCur.ko}", "`지난번에 막힌 말 ${recallCur.ko}").replace("'어제 막힌 표현을 키워드에 담았어'", "'지난번에 막힌 말을 키워드에 담았어'")
# r92 (R-170): 앞 문장이 지난 일이면 이어지는 문장도 과거형
one("  const rr=/\\b(\\w+)(?:,?\\s+\\1\\b)+/gi;while((m=rr.exec(s0)))", "  if(window.CR_CARRY)CR_CARRY(sl.filter(y=>y.i<x.i).map(y=>y.s).join('. '),s0).forEach(z=>ed[z.first?'unshift':'push']({...z,k:'rule'}));\n  const rr=/\\b(\\w+)(?:,?\\s+\\1\\b)+/gi;while((m=rr.exec(s0)))")
# r92 (R-174): 숫자로 끝난 말(woke up at 6)은 끝난 말이다
one("/[가-힣]$/.test(s))return; // 한국어로", "/[가-힣\\d]$/.test(s))return; // 숫자나 한국어로")
one("last=/[가-힣]\\s*$/.test(l||'')?''", "last=/[가-힣\\d]\\s*$/.test(l||'')?''")
# r92 (R-178): 한국어로 끝난 문장 뒤의 새 문장은 붙이지 않는다
one("(a.length<=3&&!SHORT_OK.test(l)&&!clauseLike(l)));", "(a.length<=3&&!SHORT_OK.test(l)&&!clauseLike(l)&&!(/[가-힣](?:어|다|요)\\s*$/.test(l)&&clauseLike(x))));")
# r92 (R-173): so every weekend I …는 so 앞에서 나눈다. every weekend 뒤에서는 나누지 않는다
one("  const link=/^(?:then|so|but|and|also|however|because)$/i.test(t)&&(SUB.test(n)||", "  const TM='(?:(?:every|last|this|next|one) [a-z]+|yesterday|today|tomorrow|(?:on|in) (?:the )?[a-z]+|at night|these days|after (?:that|work|school|class|lunch|dinner|breakfast))';if(new RegExp('\\\\b(?:so|and|but|then|because|when|if|that) '+TM+'$','i').test(cj)){c.push(t);return}\n  const link=/^(?:then|so|but|and|also|however|because)$/i.test(t)&&(SUB.test(n)||/^(?:so|but|and)$/i.test(t)&&new RegExp('^'+TM+' (?:i|we|they|he|she|it|my)\\\\b','i').test(w.slice(i+1,i+6).join(' '))||")
# r92 (R-177): I 씻고 잤어 → 앞의 I를 겹치지 않게, I felt 기분이 좋아졌어 → I felt better
one("I (?:hope|don't know|have|think|like|need|spend|spent))\\s*$/i.exec(out);", "I (?:hope|don't know|have|think|like|need|spend|spent|felt))\\s*$/i.exec(out);")
one("more=/^\\s*[a-z]/i.test(t.slice(sg.i+sg.len));\n   if(I0&&LEAD.test(rep)&&more)", "more=/^\\s*[a-z]/i.test(t.slice(sg.i+sg.len)),full=/, (?:I|it|the|my|we) /.test(rep);\n   if(I0&&LEAD.test(rep)&&full){out=out.slice(0,I0.index)+I0[1];if(!out.trim()||/[.!?\\u2028]\\s*$/.test(out))rep=cap1(rep);rep=rep.replace(', I ',', '+(/ (?:was|am)$/.test(I0[2])?'I':I0[2])+' ')}\n   else if(I0&&/^I$/.test(I0[2])&&/^(?:at|on|in) (?:(?:the|a) )?[a-z]+ I /.test(rep)){out=out.slice(0,I0.index)+I0[1];rep=rep.replace(' I ',', I ');if(!out.trim()||/[.!?\\u2028]\\s*$/.test(out))rep=cap1(rep)}\n   else if(I0&&LEAD.test(rep)&&more)")
one("LEAD.test(rep)&&more)rep+=',';", "LEAD.test(rep)&&more&&!full)rep+=',';")
# it was 다행이었어 → it was a relief: 사람 기분이 아니라 일을 말할 때
one("   else if(/^I(?:'m)? /.test(rep)&&(no=", "   if(r.adj&&/\\b(?:it|that)(?: was|'s| is)(?: (?:so|very|really))?\\s*$/i.test(out)){const IT={relieved:'a relief',flustered:'embarrassing',surprised:'surprising',bored:'boring',frustrated:'frustrating',annoyed:'annoying',disappointed:'disappointing',scared:'scary',exhausted:'exhausting',excited:'exciting'}[rep.replace(/^so /,'')],so=/^so /.test(rep);if(IT)rep=IT==='a relief'?(so?'such ':'')+(/\\b(?:so|very|really)\\s*$/i.test(out)?'relieving':IT):(so?'so ':'')+IT}\n   else if(/^it\\b/.test(rep)&&/(^|\\s)(?:I|[Ii]t(?: is|'s| was)?)\\s*$/.test(out)){out=out.replace(/(?:I|[Ii]t(?: is|'s| was)?)\\s*$/,'');if(!out.trim()||/[.!?\\u2028]\\s*$/.test(out))rep=cap1(rep)}\n   else if(/^I(?:'m)? /.test(rep)&&(no=")
# r92 (R-176): 오늘 질문과 맞는 표현이 아니면 그렇게 말하지 않는다
one("mk('p',null,'오늘 질문에 쓰기 좋은 표현이야')", "mk('p',null,(tp=>L.every(p=>tp.has(p.id)))(new Set(phraseTopicsFor(s0,'').flatMap(k=>((window.PHRASE_TOPICS||{})[k]||[]).map(p=>phId(p)))))?'오늘 질문에 쓰기 좋은 표현이야':'이런 표현부터 심어 봐')")
# r93 (R-179): 유튜브 이름, after I heard that은 끝난 말
s = s.replace("c=>c[0].toUpperCase()+c.slice(1)));segsOut=", "c=>c==='youtube'?'YouTube':c[0].toUpperCase()+c.slice(1)));segsOut=")
one(" if(l==='that')return !T(", " if(l==='that'&&T(/\\b(?:after|before|when|because|since) (?:i|we|he|she|they) (?:heard|saw|knew|realized|found|did|said|read|learned) that$/i))return true;\n if(l==='that')return !T(")
# r93 (R-175): please wait until 3은 낱말 나열이 아니다
one(" if(w.length<=3)return true;\n", " if(w.length>1&&(/^please$/i.test(w[0])||/^wait$/i.test(w[0])&&/^(?:for|until|a|here|there)$/i.test(w[1])||w.length>2&&/^(?:nobody|everyone|everybody|someone|people)$/i.test(w[0])&&hasVerb(w.slice(1))||/^my [a-z]+ (?:hurts?|aches?)$/i.test(w.join(' '))))return false;\n if(w.length<=3)return true;\n")
# r93 (R-178): 한 줄로 온 받아쓰기도 한국어로 끝난 문장 뒤의 새 문장은 나눈다
one("   out+=rep;parts.push({...sg,...r,rep,say});", "   if((r.verb||/^(?:I|it|we)\\b/i.test(r.en||''))&&/(?:어|아|다|요|해)$/.test(sg.ko.trim())&&/^ +(?:I|we|tomorrow|today) [a-z]/i.test(t.slice(sg.i+sg.len))&&!/\\b(?:when|if|because|after|before|that|while)\\b[^.!?\\u2028]*$/i.test(out)&&!/[.!?]$/.test(rep))rep+='.';\n   out+=rep;parts.push({...sg,...r,rep,say});")
# r93 (R-180): 찾은 기록 한 줄도 확정한 교정본으로
one(" const snip=A.find(x=>{const lx=x.toLowerCase();return toks.some(t=>lx.includes(t))})||A[0]||'';", " const ltk=(s.takes||[]).slice(-1)[0]||{};let sl='';try{sl=(ltk.ai&&ltk.ai.corrected)||(s.confirmedAt&&ltk.text?ltk.toneFix||correctText(ltk.text,ltk.segments).plain:'')}catch(e){}\n const snip=[sl].concat(A).find(x=>{const lx=String(x||'').toLowerCase();return toks.some(t=>lx.includes(t))})||A[0]||'';")
# r94 (R-182): 멤버 시리얼로그는 읽어 주는 글을 다 보여 준다. 고친 것이 없으면 원문 보기도 없다
one("quote.append(mk('span','srpqk','오늘의 한 문장'));", "const qk=mk('span','srpqk','오늘의 한 문장');quote.append(qk);")
one(" const sent=hlSentence(mainTx,exPick);\n const ln=mk('p','srpln');", " const sent={hl:mainTx.trim()},many=(sent.hl.match(/[.!?](?=\\s|$)/g)||[]).length>1;if(many)qk.textContent='오늘의 이야기';\n const ln=mk('p','srpln'+(sent.hl.length>90?' long':''));")
one(" quote.append(ln,scriptToggle(c.text,c.fix));\n box.append(quote);", " quote.append(ln);if(c.fix&&c.text&&c.fix!==c.text)quote.append(scriptToggle(c.text,c.fix));\n box.append(quote);")
# r94 (R-183): 누를 것이 없는 단추는 안 보인다. 표현이 없으면 심기·따라 말하기, 고친 글이 없으면 교정본
one(" el.append(bSpd,bLoop,bMode,bPick,bSay);\n sync();syncPick();resetProg()", " el.append(bSpd,bLoop,...(hasFix?[bMode]:[]),...(e0?[bPick,bSay]:[]));\n sync();syncPick();resetProg()")
s = re.sub(r'<meta name="theme-color" content="[^"]*"', '<meta name="theme-color" content="#F7CBD0"', s)
# 폰이 옛 파일을 붙잡지 않게: 앱 파일 주소 뒤에 sw.js의 VERSION을 붙인다. VERSION을 올리면 이 도구를 한 번 더 돌린다
V = re.search(r"VERSION = 'tgdaily-([^']+)'", (P.parent / 'sw.js').read_text())[1]
s = re.sub(r'((?:src|href)="[\w./-]+\.(?:js|css))"', rf'\1?v={V}"', s)
P.write_text(s)
print('blue left:', len(re.findall('#1E54FF|#1644EB|#1440D8', s, re.I)))
