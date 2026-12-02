# 本文中の <!-- 図:… --> を Day・ページごとに一覧にする: python3 src/figwish.py > 図の希望.md
import glob,re,os
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__),'content','d*.txt'))):
    h=None;out=[]
    for l in open(f,encoding='utf-8'):
        if l.startswith('@') and not l.startswith('@lesson'): break
        if l.startswith('## '): h=l[3:].strip()
        m=re.match(r'\s*<!--\s*図[:：](.*?)-->',l)
        if m: out.append(f'- **{h}**:{m.group(1).strip()}')
    if out: print(f'## Day {int(os.path.basename(f)[1:3])}\n'+'\n'.join(out)+'\n')
