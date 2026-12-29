"""Reads a glTF as plain arrays: every primitive in metres of its own scene, with its material and pictures. Data only, nothing of it is run."""
import json,os,base64
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=300_000_000
KIND={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};WIDE=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
class Gltf:
    def __init__(s,path):
        s.dir=os.path.dirname(path);s.g=json.load(open(path));s.buf=[]
        for b in s.g['buffers']:
            u=b['uri'];s.buf.append(base64.b64decode(u.split(',')[1]) if u.startswith('data:') else open(os.path.join(s.dir,os.path.normpath(u.replace('%20',' '))),'rb').read())
        s.parts=[]
        for i in s.g['scenes'][s.g.get('scene',0)]['nodes']:s.walk(i,np.eye(4))
    def read(s,i):
        a=s.g['accessors'][i];v=s.g['bufferViews'][a['bufferView']];t=np.dtype(KIND[a['componentType']]);w=WIDE[a['type']];at=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or t.itemsize*w
        r=np.ndarray((a['count'],w),t,s.buf[v['buffer']],at,(st,t.itemsize)).copy()
        return r/np.iinfo(t).max if a.get('normalized') else r
    def local(s,n):
        if 'matrix' in n:return np.array(n['matrix'],'f8').reshape(4,4).T
        m=np.eye(4);q=n.get('scale',(1,1,1));x,y,z,w=n.get('rotation',(0,0,0,1))
        r=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        m[:3,:3]=r*np.array(q);m[:3,3]=n.get('translation',(0,0,0));return m
    def walk(s,i,m):
        n=s.g['nodes'][i];m=m@s.local(n)
        if 'mesh' in n:
            for p in s.g['meshes'][n['mesh']]['primitives']:
                if p.get('mode',4)!=4:continue
                a=p['attributes'];P=s.read(a['POSITION'])@m[:3,:3].T+m[:3,3];F=s.read(p['indices'])[:,0].astype('i8').reshape(-1,3) if 'indices' in p else np.arange(len(P)).reshape(-1,3)
                if np.linalg.det(m[:3,:3])<0:F=F[:,::-1]
                N=None
                if 'NORMAL' in a:N=s.read(a['NORMAL'])@np.linalg.inv(m[:3,:3]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
                U=s.read(a['TEXCOORD_0']).astype('f8') if 'TEXCOORD_0' in a else np.zeros((len(P),2))
                C=s.read(a['COLOR_0'])[:,:3] if 'COLOR_0' in a else None
                s.parts.append(dict(P=P,N=N,U=U,F=F,C=C,mat=p.get('material'),node=n.get('name',''),mesh=s.g['meshes'][n['mesh']].get('name','')))
        for c in n.get('children',[]):s.walk(c,m)
    def mat(s,i):return s.g['materials'][i] if i is not None else {}
    def image(s,tex,mode='RGB',size=None):
        im=s.g['images'][s.g['textures'][tex['index']]['source']];u=im['uri'];q=Image.open(os.path.join(s.dir,os.path.normpath(u.replace('%20',' '))))
        if size:q.draft(mode if mode=='RGB' else 'RGB',(size,size))
        q=q.convert(mode);return q.resize((size,size),Image.LANCZOS) if size and q.size!=(size,size) else q
