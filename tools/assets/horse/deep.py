"""How much open air each point of the skin sees, written into public/horse/body.glb.

deep.py [BODY] [OUT]     then node tools/assets/lite.mjs OUT

The map of shadows of a show ground has texels of a finger's width, so it cannot know
that the wall of a nostril lies behind its rim: the sun painted it white. Here every
point looks out in all directions and counts how much of what it sees, weighted as light
would be, is not skin within a hand's breadth. _DEEP is 0 on every open place and
goes to 1 at the end of the nostril, in the shell of the ear and between the lips. The
front of the nose, two centimetres away, stays at 0, which no mask by position managed.
The second number is 1 where the skin turns round an edge, at the rim of ear, nostril and
lid: from there more than half of everything can be seen."""
import json,struct,sys,numpy as np,trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
import bound
FROM=sys.argv[1] if len(sys.argv)>1 else bound.BODY;OUT=sys.argv[2] if len(sys.argv)>2 else FROM
REACH=.12;EDGE=.012;RAYS=256
b=bound.load(FROM);half=b.half;see=RayMeshIntersector(trimesh.Trimesh(b.p,b.f,process=False))
i=np.arange(RAYS)+.5;ph=np.arccos(1-2*i/RAYS);th=np.pi*(1+5**.5)*i
ways=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1)
# Only the head has such places. Under belly and saddle the shade is that of the renderer.
head=np.nonzero(b.p[:half,0]>1.02)[0];head=head[b.p[head,1]>1.38];deep=np.zeros((len(b.p),2))
for part in np.array_split(head,max(1,len(head)//4000)):
    n=b.n[part];cos=n@ways.T;who,way=np.nonzero(cos>.02);O=b.p[part][who]+n[who]*3e-4
    at,ray,_=see.intersects_location(O,ways[way],multiple_hits=False);near=np.linalg.norm(at-O[ray],axis=1)<REACH
    shut=np.zeros(len(O));shut[ray[near]]=1;w=cos[who,way]
    deep[part,0]=np.bincount(who,shut*w,len(part))/np.bincount(who,w,len(part))
    who=np.repeat(np.arange(len(part)),RAYS);O=b.p[part][who]+n[who]*1e-3
    at,ray,_=see.intersects_location(O,np.tile(ways,(len(part),1)),multiple_hits=False);near=np.linalg.norm(at-O[ray],axis=1)<EDGE
    deep[part,1]=np.clip((1-np.bincount(who[ray[near]],minlength=len(part))/RAYS-.56)/.24,0,1)
deep[head+half]=deep[head]
raw=open(FROM,'rb').read();size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=raw[28+size:]
full=doc.get('extras',{}).pop('full',None);q=doc['meshes'][0]['primitives'][0]
if full:
    doc['bufferViews']=doc['bufferViews'][:full['views']];doc['accessors']=doc['accessors'][:full['accessors']];data=data[:full['bytes']]
    for k in('lite','liteBase','litePieces'):q.get('extras',{}).pop(k,None)
data=data[:doc['buffers'][0]['byteLength']]
if '_DEEP' in q['attributes']:
    a=doc['accessors'][q['attributes']['_DEEP']];v=doc['bufferViews'][a['bufferView']];o=v['byteOffset'];ours=bytearray(data)
    ours[o:o+v['byteLength']]=np.column_stack([np.round(deep*255),np.zeros((len(deep),2))]).astype('u1').tobytes();data=bytes(ours)
else:
    data+=b'\0'*(-len(data)%4);rows=np.column_stack([np.round(deep*255),np.zeros((len(deep),2))]).astype('u1').tobytes()
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(data),byteLength=len(rows),byteStride=4,target=34962));data+=rows
    doc['accessors'].append(dict(bufferView=len(doc['bufferViews'])-1,componentType=5121,normalized=True,count=len(deep),type='VEC2'))
    q['attributes']['_DEEP']=len(doc['accessors'])-1
doc['buffers'][0]['byteLength']=len(data);head_=json.dumps(doc,separators=(',',':')).encode();head_+=b' '*(-len(head_)%4);data+=b'\0'*(-len(data)%4)
open(OUT,'wb').write(b'glTF'+struct.pack('<II',2,28+len(head_)+len(data))+struct.pack('<I',len(head_))+b'JSON'+head_+struct.pack('<I',len(data))+b'BIN\0'+data)
print(len(head),'points looked round,',int((deep[:,0]>.5).sum()),'lie deep')
