"""python3 edge.py BODY.glb, the last step after quarters.py, deep.py, lite.mjs and muscle.py

One and a half millimetres more flesh at the lower outer edge of the thigh. When he pushes
off after a landing this edge stood out over the gaskin a little more than it may
(tests/hock-profile.ts, the regular body at tick 646). Only places change, in the file as it is."""
import json,struct,sys,numpy as np
src=sys.argv[1];raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);at=doc['meshes'][0]['primitives'][0]['attributes']
def view(name):
    a=doc['accessors'][at[name]];v=doc['bufferViews'][a['bufferView']]
    kind={5126:'<f4',5122:'<i2',5120:'i1'}[a['componentType']];n=3
    return a,np.ndarray((a['count'],n),kind,raw,28+size+v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or n*np.dtype(kind).itemsize,np.dtype(kind).itemsize))
a,p=view('POSITION');b,n=view('NORMAL');N=n.astype(float);N/=np.linalg.norm(N,axis=1)[:,None]
q=p.astype(float);c=np.array([-.750,.833]);d=np.hypot((q[:,0]-c[0])/.055,(q[:,1]-c[1])/.045);k=np.exp(-d*d)*(abs(q[:,2])>.15)*np.clip((abs(N[:,2])-.1)/.4,0,1)
q+=N*(.0016*k)[:,None];print('moved',(k*.0016>1e-4).sum(),'points, at most',round(1.6*k.max(),2),'mm');p[:]=q
open(src,'wb').write(raw)
