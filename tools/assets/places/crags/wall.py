# The scan of the wall seen straight from the side, as one flat picture and the depth behind every point of it.
import os;sys_=__import__('sys');sys_.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from where import SOURCES
import sys,numpy as np,trimesh
from numba import njit
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
@njit(cache=True)
def ras(S,Z,UV,Tx,F,tex,ti,W,H,zb,o,n,Nm):
    h,w=tex.shape[:2]
    for t in range(F.shape[0]):
        a,b,c=F[t];x0,y0,x1,y1,x2,y2=S[a,0],S[a,1],S[b,0],S[b,1],S[c,0],S[c,1];A=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(A)<1e-9:continue
        lx,hx=max(0,int(min(x0,x1,x2))),min(W-1,int(max(x0,x1,x2))+1);ly,hy=max(0,int(min(y0,y1,y2))),min(H-1,int(max(y0,y1,y2))+1)
        for y in range(ly,hy+1):
            for x in range(lx,hx+1):
                u=((x+.5-x0)*(y2-y0)-(x2-x0)*(y+.5-y0))/A;v=((x1-x0)*(y+.5-y0)-(x+.5-x0)*(y1-y0))/A
                if u<-1e-6 or v<-1e-6 or u+v>1.000001:continue
                z=Z[a]*(1-u-v)+Z[b]*u+Z[c]*v
                if z<zb[y,x]:
                    zb[y,x]=z;uu=UV[a,0]*(1-u-v)+UV[b,0]*u+UV[c,0]*v;vv=UV[a,1]*(1-u-v)+UV[b,1]*u+UV[c,1]*v
                    i=min(h-1,max(0,int((1-vv)*h)));j=min(w-1,max(0,int(uu*w)))
                    for k in range(3):o[y,x,k]=tex[i,j,k]
def view(i,az,cx,cz,y0,y1,width,px,out,depth=None):
    # straight from the side, from the direction az, scale px per unit
    s=trimesh.load(SOURCES+f'sk/dl/b{i}/scene.gltf',force='scene',process=False);a=np.radians(az);f=np.array([np.sin(a),0,np.cos(a)]);r=np.array([-f[2],0,f[0]]);W=int(width*px);H=int((y1-y0)*px)
    zb=np.full((H,W),1e9);o=np.zeros((H,W,3),np.uint8);c={}
    for node in s.graph.nodes_geometry:
        T,g=s.graph[node];g=s.geometry[g];v=trimesh.transform_points(g.vertices,T)-np.array([cx,0,cz]);t=g.visual.material.baseColorTexture;k=hash(t.tobytes()[:9000])
        if k not in c:c[k]=np.asarray(t.convert('RGB'))
        Z=-(v@f) ;S=np.stack([W/2+px*(v@r),(y1-v[:,1])*px],-1)
        if depth:Z=np.where(Z<depth[0],1e8,Z)
        ras(S.astype('f8'),Z.astype('f8'),g.visual.uv.astype('f8'),0,g.faces.astype('i8'),c[k],0,W,H,zb,o,0,0)
    Image.fromarray(o).save(out+'.png');np.save(out+'.npy',zb.astype('f4'));print(out,W,H,zb[zb<1e7].min() if (zb<1e7).any() else None)
if __name__=='__main__':view(21,2,-54,-25,1424,1586,900,10,SOURCES+'sk/w21')
