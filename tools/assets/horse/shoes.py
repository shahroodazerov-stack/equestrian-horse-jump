"""Puts the front irons right in public/horse/tack.glb.

tack.py cut the hoof a little above the ground to find its outline. In front the cut also ran
through the hollow of the sole, and the last of the two loops was taken: the front irons were
rings of 4 cm in the middle of the foot, which nobody saw until a hoof was drawn from below.
The hind iron has the same points in the same order, so here each front one becomes a copy of
it, as long and as wide as the front hoof. tack.py itself now takes the longer loop.
    python3 shoes.py [IN] [OUT]"""
import json,os,struct,sys,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));F=os.path.join(HERE,'../../../public/horse/tack.glb')
src=sys.argv[1] if len(sys.argv)>1 else F;out=sys.argv[2] if len(sys.argv)>2 else F
KIND={5120:('i1',127.),5121:('u1',255.),5122:('<i2',32767.),5123:('<u2',65535.),5125:('<u4',1.),5126:('<f4',1.)};WIDE=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4)
raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(bytes(raw[20:20+size]));start=28+size
def view(i):
    a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];k,full=KIND[a['componentType']];c=WIDE[a['type']];step=v.get('byteStride') or np.dtype(k).itemsize*c
    return np.ndarray((a['count'],c),k,raw,start+v.get('byteOffset',0)+a.get('byteOffset',0),(step,np.dtype(k).itemsize)),(full if a.get('normalized') else 1.)
# Where the hooves stand: the first and last of them ahead and to the side (body.glb, below 2 cm).
HIND=((-.7873,-.6277),(.0990,.2432));FORE=((.6192,.7758),(.0977,.2336))
done=0
for node in doc['nodes']:
    if 'mesh' not in node:continue
    s,t=np.array(node.get('scale',[1,1,1])),np.array(node.get('translation',[0,0,0]))
    for q in doc['meshes'][node['mesh']]['primitives']:
        P,full=view(q['attributes']['POSITION']);p=P/full*s+t;N,_=view(q['attributes']['NORMAL']);low=np.nonzero(p[:,1]<.0095)[0]
        for side in (-1,1):
            a=low[(p[low,0]>0)&(p[low,2]*side>0)];b=low[(p[low,0]<0)&(p[low,2]*side>0)]
            if not len(a):continue
            assert len(a)==len(b),(len(a),len(b))
            if np.ptp(p[a,0])>.1:continue
            to=p[b].copy();to[:,0]=FORE[0][0]+(p[b,0]-HIND[0][0])/(HIND[0][1]-HIND[0][0])*(FORE[0][1]-FORE[0][0])
            to[:,2]=side*(FORE[1][0]+(abs(p[b,2])-HIND[1][0])/(HIND[1][1]-HIND[1][0])*(FORE[1][1]-FORE[1][0]))
            P[a]=np.round((to-t)/s*full).astype(P.dtype) if P.dtype.kind!='f' else (to-t)/s;N[a]=N[b];done+=1
        lo,hi=P.min(0),P.max(0);A=doc['accessors'][q['attributes']['POSITION']]
        assert all(abs(lo[k]-A['min'][k])<1e-3+1/full*2 or lo[k]>=A['min'][k] for k in range(3)) and all(hi[k]<=A['max'][k]+1e-3 for k in range(3))
print(done,'irons');open(out,'wb').write(raw)
