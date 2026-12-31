# 온보딩 둘째 장: 당근 들고 빼꼼 나온 토키
from hip import *
import io
from PIL import Image
f4=base64.b64encode(open('/home/claude/talkgrow-daily/assets/v2/full4.webp','rb').read()).decode()
car=f'<g transform="translate(-6,640) rotate(-16) scale(3.1)"><path d="M-3,-14 Q-22,-34 -13,-42 Q-4,-40 0,-22 Q2,-50 11,-48 Q17,-36 4,-14Z M-2,-14 Q-34,-26 -30,-36 Q-18,-38 0,-16Z" fill="#7DB85A" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-17,-12 Q0,-24 17,-12 Q16,20 0,46 Q-16,20 -17,-12Z" fill="#FF7A2F" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-9,-10 Q-9,8 -3,22" fill="none" stroke="#FFB07A" stroke-width="3.500" stroke-linecap="round"/><path d="M-14,2h9M15,8h-8M-9,20h6" fill="none" stroke="{INK}" stroke-width="2.400" stroke-linecap="round"/></g>'
g=f'<image href="data:image/webp;base64,{f4}" width="436" height="854"/>{car}<g transform="translate(6,-2)">{paw()}</g>'
with sync_playwright() as p:
    b=p.chromium.launch();q=b.new_page(viewport={'width':620,'height':810},device_scale_factor=1.4);q.set_content(f'<style>*{{margin:0}}html,body{{background:transparent}}svg{{display:block;width:620px;height:810px}}</style><svg viewBox="-140 -10 620 810">{g}</svg>');q.wait_for_timeout(200)
    i=Image.open(io.BytesIO(q.screenshot(omit_background=True)));i.save('/home/claude/talkgrow-daily/assets/v2/toki-peek.webp',quality=88,method=6);b.close()
