# redesign.css를 만든다: python3 tools/redesign-css/build.py (이 폴더의 *.css를 이름 순서로 합치고 !important를 붙인다. 새 규칙은 99zstudy.css 끝에)
import re,glob,os
D=os.path.dirname(os.path.abspath(__file__))
o=''
for f in sorted(glob.glob(D+'/[0-9]*.css')):
    s=open(f).read()
    parts=re.split(r'(/\*.*?\*/|@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*\s*\})',s,flags=re.S)
    for i,x in enumerate(parts):
        if i%2: o+=x;continue
        # url(data:...;...) 보호
        keep=[];x=re.sub(r'url\("[^"]*"\)',lambda m:(keep.append(m[0]),f'URL{len(keep)-1}_')[1],x)
        def blk(m):
            d=[y.strip() for y in m[1].split(';') if y.strip()]
            return '{'+';'.join(y if y.startswith('--') or '!important' in y else y+'!important' for y in d)+'}'
        x=re.sub(r'\{([^{}]*)\}',blk,x)
        x=re.sub(r'URL(\d+)_',lambda m:keep[int(m[1])],x);o+=x
open(D+'/../../redesign.css','w').write(o)
