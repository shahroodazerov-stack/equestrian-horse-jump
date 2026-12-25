# Fetches scanned models of Poly Haven (CC0) with their pictures of 1024.
#   python3 -I tools/assets/props/fetch.py FOLDER NAME NAME ...
# The folder has to lie outside the repository. Whatever comes from outside is data, never run.
import json,os,re,sys,concurrent.futures as cf
import requests
out,names=sys.argv[1],sys.argv[2:];S=requests.Session();S.headers['User-Agent']='asset-fetch/1.0'
def one(n):
 if not re.fullmatch(r'[A-Za-z0-9_\-]+',n):return n+' has no plain name'
 d=os.path.join(out,n);os.makedirs(d,exist_ok=True);done=os.path.join(d,'done')
 if os.path.exists(done):return n+' is here'
 r=S.get('https://api.polyhaven.com/files/'+n,timeout=60)
 if r.status_code!=200:return n+' answers '+str(r.status_code)
 f=r.json()
 if 'gltf' not in f:return n+' has no gltf: '+','.join(f)
 g=f['gltf']['1k']['gltf'];all_={os.path.basename(g['url']):g['url'],**{k:v['url'] for k,v in g.get('include',{}).items()}}
 for k,u in all_.items():
  k=os.path.normpath(k)
  if k.startswith(('..','/')) or not u.startswith('https://dl.polyhaven.org/'):return n+' names a strange place'
  p=os.path.join(d,k);os.makedirs(os.path.dirname(p),exist_ok=True);b=S.get(u,timeout=120);b.raise_for_status();open(p,'wb').write(b.content)
 open(done,'w').write('\n'.join(all_));return n+' '+str(len(all_))+' files'
with cf.ThreadPoolExecutor(6) as ex:
 for r in ex.map(one,names):print(r,flush=True)
