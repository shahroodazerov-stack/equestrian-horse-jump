"""Repair the small faults that decimation and folded cloth leave in a GLB.

    python3 tools/assets/mend.py public/horse/*.glb public/rider/*.glb

Triangles without area, and pairs that lie back to back on the same three
points, are taken out of the index. So are triangles lying in the plane where
the two halves of the horse meet. A vertex whose faces cancel each other gets
the normal of one of them. The files are rewritten in place. Vertex
order and every other attribute stay as the exporter wrote them.
"""
import json,struct,sys
import numpy as np

KIND={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
WIDE={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}

def mend(path):
    raw=bytearray(open(path,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(bytes(raw[20:20+size]))
    data=np.frombuffer(raw,np.uint8,offset=28+size)
    def view(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];T=np.dtype(KIND[a['componentType']]);w=WIDE[a['type']]
        start=v.get('byteOffset',0)+a.get('byteOffset',0);step=v.get('byteStride') or w*T.itemsize
        return np.ndarray((a['count'],w),T,data[start:].data,strides=(step,T.itemsize))
    cut=filled=0;halves=doc['nodes'][0].get('name')=='Thalia'
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            P=view(prim['attributes']['POSITION']).astype(float);N=view(prim['attributes']['NORMAL']);index=view(prim['indices'])
            F=index.reshape(-1,3).astype(int);n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);area=np.linalg.norm(n,axis=1)
            keep=area>1e-12
            _,group,count=np.unique(np.sort(F,1),axis=0,return_inverse=True,return_counts=True);group=group.ravel()
            way=np.zeros((len(count),3));np.add.at(way,group,n)
            keep&=~((count[group]>1)&(np.linalg.norm(way[group],axis=1)<.01*area))
            if halves:keep&=~(np.abs(P[F][:,:,2])<1e-6).all(1)
            own=prim.get('extras',{})
            if 'base' in own:own['base']=3*int(keep[:own['base']//3].sum())  # the coarse triangles come first
            cut+=(~keep).sum();F=F[keep];n=n[keep]/area[keep][:,None]
            index[:F.size,0]=F.ravel();doc['accessors'][prim['indices']]['count']=int(F.size)
            top=127 if N.dtype==np.int8 else 32767 if N.dtype==np.int16 else 1
            blank=np.abs(N.astype(float)).sum(1)<.02*top
            first=np.full(len(P),-1);first[F[::-1].ravel()]=np.repeat(np.arange(len(F))[::-1],3)
            fix=blank&(first>=0);filled+=fix.sum();value=n[first[fix]]*top
            N[fix]=value if top==1 else np.round(value)
            N[blank&(first<0)]=[0,top,0]                                     # not drawn, but no loader should meet a zero
    text=json.dumps(doc,separators=(',',':')).encode();assert len(text)<=size;raw[20:20+size]=text.ljust(size)
    open(path,'wb').write(raw)
    print(path,'triangles removed',int(cut),'normals restored',int(filled))

if __name__=='__main__':
    for path in sys.argv[1:]:mend(path)
