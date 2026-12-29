"""People who were scanned as they stood: a hundred scans of ten men and women of the Digital Reality Lab (HSRD-100,
CC BY 4.0, docs/assets.md), in the stances people really have at a rail. Each gets a picture of its own, laid out anew so
that the face has as many points as the back, and a mask of what it wears above the belt, which can be dyed.

  python3 -I tools/assets/people/posed.py ZIPS WORK NAME...      then tools/assets/people/posed.mjs

ZIPS holds NAME.zip, the mesh of ten thousand faces of NAME (HSR0023-Body-042-Scan-LOD2.zip there)."""
import sys,io,json,zipfile,os
import numpy as np
import numba as nb
import xatlas
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
SIZE,OVER=1024,3
# The cloth above the belt, by who and by outfit (the first number of the next outfit less one): the hem as a share of the
# height, and between which lights it lies, so that dark hair on a pale blouse keeps its colour. Who is not in it is
# never dyed: a shirt as orange as a face cannot be told from it.
HEM={('0015',59):(.61,0,60),('0015',46):(.60,30,97),('0023',31):(.53,20,97),('0023',46):(.50,0,99),('0023',59):(.50,0,99),('0023',72):(.50,20,99),('0040',31):(.53,8,99),('0040',46):(.53,8,99),('0040',200):(.50,8,60),
 ('0042',31):(.52,3,50),('0081',200):(.58,60,101),('0081',59):(.58,60,101),('0102',31):(.52,24,70),('0102',46):(.50,20,70),('0102',59):(.50,20,70),('0112',31):(.52,18,80),('0112',46):(.43,30,92)}

def read(path):
    z=zipfile.ZipFile(path);names=z.namelist()
    v,t,n,f,g=[],[],[],[],[]
    for l in io.TextIOWrapper(z.open(next(x for x in names if x.endswith('.obj')))):
        p=l.split()
        if not p:continue
        if p[0]=='v':v.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':t.append([float(x) for x in p[1:3]])
        elif p[0]=='f':
            q=[[int(y or 0) for y in x.split('/')] for x in p[1:]]
            for k in range(1,len(q)-1):
                f.append([q[0][0]-1,q[k][0]-1,q[k+1][0]-1]);g.append([q[0][1]-1,q[k][1]-1,q[k+1][1]-1])
    im=np.asarray(Image.open(io.BytesIO(z.read(next(x for x in names if x.endswith('diffuse.png'))))).convert('RGB'))
    return np.array(v,'f8'),np.array(t,'f8'),np.array(f,'i8'),np.array(g,'i8'),im

@nb.njit(cache=True)
def lay(uv,src,pos,tex,S):
    """Every point of the new picture from the old one, and where on the body it lies."""
    out=np.zeros((S,S,3),nb.float32);at=np.zeros((S,S,3),nb.float32);has=np.zeros((S,S),nb.uint8);H,W=tex.shape[0],tex.shape[1]
    for i in range(uv.shape[0]):
        ax,ay=uv[i,0,0]*S,uv[i,0,1]*S;bx,by=uv[i,1,0]*S,uv[i,1,1]*S;cx,cy=uv[i,2,0]*S,uv[i,2,1]*S
        d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
        if abs(d)<1e-12:continue
        for y in range(max(0,int(min(ay,by,cy))-1),min(S,int(max(ay,by,cy))+2)):
            for x in range(max(0,int(min(ax,bx,cx))-1),min(S,int(max(ax,bx,cx))+2)):
                px,py=x+.5,y+.5;w1=((px-ax)*(cy-ay)-(cx-ax)*(py-ay))/d;w2=((bx-ax)*(py-ay)-(px-ax)*(by-ay))/d;w0=1-w1-w2
                if w0<-.02 or w1<-.02 or w2<-.02:continue
                u=(w0*src[i,0,0]+w1*src[i,1,0]+w2*src[i,2,0])*W-.5;v=(1-(w0*src[i,0,1]+w1*src[i,1,1]+w2*src[i,2,1]))*H-.5
                u0=min(max(int(np.floor(u)),0),W-2);v0=min(max(int(np.floor(v)),0),H-2);fu=min(max(u-u0,0.),1.);fv=min(max(v-v0,0.),1.)
                for k in range(3):
                    out[y,x,k]=(tex[v0,u0,k]*(1-fu)+tex[v0,u0+1,k]*fu)*(1-fv)+(tex[v0+1,u0,k]*(1-fu)+tex[v0+1,u0+1,k]*fu)*fv
                    at[y,x,k]=w0*pos[i,0,k]+w1*pos[i,1,k]+w2*pos[i,2,k]
                has[y,x]=1
    return out,at,has

def shrink(a,m,q):
    S=a.shape[0]//q;w=m.reshape(S,q,S,q).sum((1,3));s=(a*m[...,None]).reshape(S,q,S,q,-1).sum((1,3));return s/np.maximum(w,1)[...,None],w>0

def grow(a,m,n):
    """What lies between the pieces takes the colour of the nearest one: a small picture of the picture would mix it in."""
    a=a.copy();m=m.copy()
    for _ in range(n):
        s=np.zeros_like(a);c=np.zeros(m.shape,'f4')
        for dy,dx in ((0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)):
            r=np.roll(m,(dy,dx),(0,1));s+=np.roll(a,(dy,dx),(0,1))*r[...,None];c+=r
        k=(~m)&(c>0);a[k]=s[k]/c[k][:,None];m|=k
    a[~m]=a[m].mean(0);return a

def lab(rgb):
    c=np.asarray(rgb,'f8')/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92);x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/np.array([.9505,1,1.089])
    g=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.stack([116*g[...,1]-16,500*(g[...,0]-g[...,1]),200*(g[...,1]-g[...,2])],-1)

def one(zips,work,name):
    v,t,f,g,tex=read(f'{zips}/{name}.zip')
    # x to the right hand of whoever looks at them, y up, z towards the one who looks: they face +z.
    v=np.stack([-v[:,0],v[:,2],v[:,1]],-1);v[:,1]-=v[:,1].min();tall=v[:,1].max()
    feet=v[v[:,1]<.10];mid=(feet.min(0)+feet.max(0))/2;v[:,0]-=mid[0];v[:,2]-=mid[2]
    # The neck: the narrowest slice under the chin, near the middle of the body.
    chest=v[(v[:,1]>.66*tall)&(v[:,1]<.76*tall)];cx,cz=np.median(chest[:,0]),np.median(chest[:,2]);best=None
    for h in np.arange(.80,.885,.006):
        s=v[abs(v[:,1]-h*tall)<.012*tall];s=s[np.hypot(s[:,0]-cx,s[:,2]-cz)<.17]
        if len(s)>5:
            w=np.ptp(s[:,0])*np.ptp(s[:,2])
            if best is None or w<best[0]:best=(w,h*tall,(s[:,0].min()+s[:,0].max())/2,(s[:,2].min()+s[:,2].max())/2)
    neck=[best[2],best[1],best[3]];top=v[v[:,1]>neck[1]+.05];near=np.hypot(top[:,0]-neck[0],top[:,2]-neck[2]);head=top[near<.19]
    # A larger share of the picture for the head, less for the shoes.
    big=1+.75*np.clip((v[:,1]-neck[1]+.03)/.05,0,1)*(np.hypot(v[:,0]-neck[0],v[:,2]-neck[2])<.24)-.12*(v[:,1]<.12)
    w=np.array(neck)+(v-np.array(neck))*np.where(v[:,1]>neck[1]-.03,big,1)[:,None]
    # Everything on one sheet: what does not fit would go to a second one and lie over the first.
    c=xatlas.ChartOptions();c.max_iterations=3;c.max_cost=3.0;p=xatlas.PackOptions();p.resolution=SIZE;p.padding=4;p.bruteForce=False;p.create_image=False;dense=0
    for _ in range(12):
        a=xatlas.Atlas();a.add_mesh(w.astype('f4'),f.astype('u4'));p.texels_per_unit=dense;a.generate(c,p)
        if a.atlas_count==1:break
        dense=a.texels_per_unit*.965
    assert a.atlas_count==1
    old,idx,uv=a[0];fill=np.mean(a.utilization)
    if a.width!=SIZE or a.height!=SIZE:uv=uv*np.array([a.width,a.height])/max(a.width,a.height)
    S=SIZE*OVER;colour,at,has=lay(uv[idx].astype('f8'),t[g],v[f],tex,S)
    pic,m=shrink(colour,has.astype('f4'),OVER);place,_=shrink(at,has.astype('f4'),OVER)
    L=lab(pic);X=place-np.array(neck);flat=np.hypot(X[...,0],X[...,2])
    # The skin of this one, from the cheeks, and which way the face looks.
    top_=m&(X[...,1]>.05)&(flat<.17);mid_=place[top_].mean(0);face=top_&(X[...,1]>.06)&(X[...,1]<.18)&(L[...,1]>5)&(L[...,2]>4);bright=np.percentile(L[...,0][face],55) if face.sum()>60 else 0
    face&=L[...,0]>bright;tone=np.median(L[face],0) if face.sum()>60 else np.array([62.,17.,17.])
    hue=np.arctan2(L[...,2],L[...,1]);chroma=np.hypot(L[...,1],L[...,2]);rich=np.hypot(tone[1],tone[2])
    skin=m&(abs(hue-np.arctan2(tone[2],tone[1]))<.45)&(chroma>.5*rich)&(chroma<1.7*rich)&(L[...,0]>tone[0]*.38)&(L[...,0]<tone[0]*1.5)
    cheek=skin&(X[...,1]>.07)&(X[...,1]<.18)&(flat<.17);to=(place[cheek].mean(0)-mid_) if cheek.sum()>60 else np.array([0,0,1.]);look=float(np.arctan2(to[0],to[2]))
    # A yellow and green ball was in the hand of some of them, to keep them from fidgeting. It becomes a part of the hand.
    ball=m&(L[...,2]>26)&(L[...,1]<4)&(place[...,1]>.5*tall-.25)&(place[...,1]<.62*tall)&(name[3:7] not in ('0112',) or L[...,2]>38);pic[ball]=0
    if ball.sum():pic[ball]=np.median(pic[skin],0)*.8
    # Signs of makers, and words on shirts, are painted over with the cloth round them.
    who=name[3:7];act=int(name[-3:]) if name[-3:].isdigit() else int(name.split('-')[2]);chest=(X[...,1]<-.03)&(X[...,1]>-.52)&(X[...,2]>.0)&(abs(X[...,0])<.21)
    def over(where,base):
        if where.sum() and base.sum():pic[where]=np.median(pic[base],0)*(.97+.06*np.random.default_rng(act).random((where.sum(),1)))
    def wide(q,n):
        for _ in range(n):q=q|np.roll(q,1,0)|np.roll(q,-1,0)|np.roll(q,1,1)|np.roll(q,-1,1)
        return q&m
    # Sandals become closed shoes: nobody works in a ring with bare toes.
    if who=='0040' and act>60:
        q=m&(place[...,1]<.108);pic[q]=np.array([50,52,57])*(.55+.9*np.clip(L[...,0][q]/62,.2,1.05))[:,None]
    shoe=m&(place[...,1]>.012)&(place[...,1]<.13)&~skin
    if who=='0102':over(wide(shoe&(L[...,0]<48)&(place[...,1]>.03),1),shoe&(L[...,0]>70))
    if who=='0028':over(wide(shoe&(L[...,0]>44)&(place[...,1]>.03),2),shoe&(L[...,0]<30))
    if who=='0161':over(wide(chest&m&(L[...,2]>9)&(chroma>11),2),chest&m&(chroma<6))
    if who=='0102' and 30<act<50:over(wide(chest&m&~skin&~((L[...,2]<-24)&(L[...,1]>12)&(L[...,0]<52)),2),chest&m&(L[...,2]<-28))
    if who=='0081' and act>=50:over(wide(chest&m&(X[...,1]<-.10)&(abs(X[...,0])<.15)&((L[...,0]<88)|(chroma>6))&~skin,2),chest&m&(L[...,0]>89))
    if who=='0023' and 40<act<62:
        q=chest&m&(X[...,0]>.05)&(X[...,0]<.13)&(X[...,1]<-.12)&(X[...,1]>-.24)&(L[...,0]<62);over(wide(q,2),chest&m&(L[...,0]>78))
    # What can be dyed: the cloth between the belt and the chin. HEM says how high it begins and how dark it is at most.
    hem,low,high=HEM.get((who,next((k for k in (14,31,46,59,72,200) if act<=k),200)),HEM.get((who,0),(0,0,0)));L=lab(pic)
    dye=m&~skin&(place[...,1]<min(neck[1]+.045,.864*tall))&(place[...,1]>hem*tall)&(L[...,0]>low)&(L[...,0]<high) if hem else np.zeros_like(m)
    soft=grow(dye.astype('f4')[...,None],m,6)[...,0];mean=float((pic[dye]@np.array([.2126,.7152,.0722])).mean()/255) if dye.sum()>400 else 0.
    np.savez_compressed(f'{work}/{name}.npz',v=v[old].astype('f4'),uv=uv.astype('f4'),f=idx.astype('u4'),neck=np.array(neck,'f4'),tall=tall)
    Image.fromarray(np.dstack([np.clip(grow(pic,m,8),0,255),255-soft*205]).astype('u1')).save(f'{work}/{name}.png')
    far=top[(near>.21)];still=int(len(far)>12)
    d=json.loads(zipfile.ZipFile(f'{zips}/{name}.zip').read('pose_metadata.json'))
    json.dump(dict(name=name,neck=[round(float(x),4) for x in neck],tall=round(float(tall),4),still=still,look=round(look,3),dyed=round(mean,4),shirt=[int(x) for x in np.median(pic[dye],0)] if mean else None,used=round(float(fill),3),season=d.get('Season'),pose=d.get('Pose'),act=d.get('Activity'),wear=[d.get(k) for k in ('Upper Body Clothing','Lower Body Clothing','Footwear','Head Accessories','Hand Accessories','Primary Color')]),open(f'{work}/{name}.json','w'))
    print(name,len(old),'corners',len(idx),'faces',f'{tall:.2f} m, neck {neck[1]:.2f}, used {fill:.2f}, still {still}, looks {look:.2f}, dyed {mean:.2f}',d.get('Season'),d.get('Pose'),flush=True)
if __name__=='__main__':
    for n in sys.argv[3:]:
        try:one(sys.argv[1],sys.argv[2],n)
        except Exception as e:print(n,'FAILED',repr(e),flush=True)
