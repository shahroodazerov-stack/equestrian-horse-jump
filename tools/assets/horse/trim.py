"""python3 trim.py FILE.glb part ...
Take whole parts out of a finished model, with every byte that only they used.
Run tools/assets/lite.mjs on the file afterwards if it had short lists."""
import json,struct,sys
path,gone=sys.argv[1],set(sys.argv[2:]);raw=open(path,'rb').read();n=struct.unpack('<I',raw[12:16])[0];d=json.loads(raw[20:20+n]);body=raw[28+n:]
for m in d['meshes']:
    m['primitives']=[p for p in m['primitives'] if p.get('extras',{}).get('part') not in gone]
    for p in m['primitives']:
        for k in ('lite','liteBase','litePieces'):p.get('extras',{}).pop(k,None)
d.pop('extras',None);used=[];mats=[]
for m in d['meshes']:
    for p in m['primitives']:
        used+=[*p['attributes'].values(),p['indices']]
        if p['material'] not in mats:mats.append(p['material'])
used=list(dict.fromkeys(used));views=[];data=bytearray();acc=[]
for i in used:
    a=d['accessors'][i];v=dict(d['bufferViews'][a['bufferView']]);o=v.get('byteOffset',0);v['byteOffset']=len(data);data+=body[o:o+v['byteLength']];data+=b'\0'*(-len(data)%4);views.append(v);acc.append(dict(a,bufferView=len(views)-1))
for m in d['meshes']:
    for p in m['primitives']:p['attributes']={k:used.index(v) for k,v in p['attributes'].items()};p['indices']=used.index(p['indices']);p['material']=mats.index(p['material'])
d.update(accessors=acc,bufferViews=views,materials=[d['materials'][i] for i in mats],buffers=[dict(byteLength=len(data))])
doc=json.dumps(d,separators=(',',':')).encode();doc+=b' '*(-len(doc)%4)
open(path,'wb').write(struct.pack('<4s4I',b'glTF',2,len(doc)+len(data)+28,len(doc),0x4E4F534A)+doc+struct.pack('<II',len(data),0x004E4942)+bytes(data));print(path,len(raw)//1024,'to',(len(doc)+len(data)+28)//1024,'KB')
