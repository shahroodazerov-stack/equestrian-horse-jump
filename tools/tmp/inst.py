import json,shutil,os
G='/home/user/study/grow2/';P='/home/user/equestrian-horse-jump/public/trees/'
for n in ('monterey0','monterey1','monterey2'):
    for s in ('','-light'):shutil.copy(G+n+s+'.webp',P)
    shutil.copy(G+'near/'+n+'.bin',P+'near/')
for f,g in ((G+'wild.json',P+'wild.json'),(G+'near/near.json',P+'near/near.json')):
    a=json.load(open(f));b=json.load(open(g))
    for k,v in a.items():
        if k.startswith('monterey'):
            if 'sheet' in v:v['sheet']='cypress-autumn'
            b[k]=v
    json.dump(b,open(g,'w'),separators=(',',':'))
print('ok')
