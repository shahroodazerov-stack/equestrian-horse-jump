"""WHAT STANDS ROUND A RING: free models of other people (CC0 and CC BY, each one named in list.json), all on two pictures.

    python3 -I tools/assets/gear/build.py FOLDER OUT      then      node tools/assets/gear/pack.mjs OUT public/gear/gear.bin
    python3 -I tools/assets/gear/build.py FOLDER OUT only NAME ...    a trial with a few of them (LIST=other.json for another table)

FOLDER holds the unpacked glTF of each, FOLDER/sf/NAME from Sketchfab and FOLDER/ph/NAME from Poly Haven. It lies outside the repository:
what comes from outside is data and never run. Writes sheet.webp (colour), sheet-n.webp (slope x, slope y, roughness, metal), gear.raw and gear.json.
Every thing ends in metres, stands on y=0 with its middle over 0,0 and looks towards +z.
"""
import sys,json,os,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from gltf import Gltf
from bake import rebake,painter
src,out=sys.argv[1:3];only=sys.argv[4:] if len(sys.argv)>3 else None
here=os.path.dirname(os.path.abspath(__file__));LIST=json.load(open(os.environ.get('LIST') or here+'/list.json'));SIDE=2048
def path(n):
    for d in('sf','ph'):
        f=sorted(glob.glob(f'{src}/{d}/{n}/*.gltf'))
        if f:return f[0]
    raise SystemExit('There is no '+n+' in '+src)
def turn(yaw=0,pitch=0,roll=0):
    a,b,c=np.radians([yaw,pitch,roll]);Y=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);X=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]]);Z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);return Y@X@Z
class Pictures:
    """The surface of one material: colour, slope, roughness and metal, as pictures of one size or as one value."""
    def __init__(s,g,i,q):
        m=g.mat(i);p=m.get('pbrMetallicRoughness') or {};old=(m.get('extensions') or {}).get('KHR_materials_pbrSpecularGlossiness') or {}
        s.g=g;s.m=m;s.colour=p.get('baseColorTexture') or old.get('diffuseTexture');f=p.get('baseColorFactor') or old.get('diffuseFactor') or [1,1,1,1]
        s.dye=np.array(f[:3],'f8');s.glass=m.get('alphaMode')=='BLEND' and (f[3] if len(f)>3 else 1)<.9
        s.rough=p.get('roughnessFactor',1-old.get('glossinessFactor',.4) if old else 1);s.metal=p.get('metallicFactor',0 if old else 1);s.orm=p.get('metallicRoughnessTexture');s.slope=m.get('normalTexture');s.shade=m.get('occlusionTexture')
        s.flat=not(s.colour or s.orm or s.slope);s.key=None if s.flat else json.dumps([t and t['index'] for t in(s.colour,s.orm,s.slope)]+[f[:3],s.rough,s.metal])
        s.cut=m.get('alphaMode')=='MASK' or m.get('alphaMode')=='BLEND' and not s.glass
    def bake(s,n,q):
        srgb=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055);lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
        c=np.asarray(s.g.image(s.colour,'RGB',n),'f4')/255 if s.colour else np.ones((n,n,3),'f4');c=srgb(np.clip(lin(c)*s.dye,0,1))
        r=np.full((n,n),.0+s.rough,'f4');m=np.full((n,n),.0+s.metal,'f4')
        if s.orm:o=np.asarray(s.g.image(s.orm,'RGB',n),'f4')/255;r=o[...,1]*s.rough;m=o[...,2]*s.metal
        if s.shade:c*=(.45+.55*np.asarray(s.g.image(s.shade,'RGB',n),'f4')[...,:1]/255)
        v=np.asarray(s.g.image(s.slope,'RGB',n),'f4')[...,:2]/255 if s.slope else np.full((n,n,2),.5,'f4')
        return c,np.dstack([v,r[...,None],m[...,None]])
def weld(P,N,U,K,F):
    q=np.concatenate([np.round(P*2e4),np.round(N*60),np.round(U*8192),K[:,None]],1).astype('i8');_,first,back=np.unique(q,axis=0,return_index=True,return_inverse=True);F=back.reshape(-1)[F]
    ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);return P[first],N[first],U[first],K[first],F[ok]
def place(P,q):
    lo,hi=P.min(0),P.max(0);k=q['tall']/(hi[1]-lo[1]) if q.get('tall') else q['long']/(hi[2]-lo[2]) if q.get('long') else 1;return (P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*k
things=[];cells=[]          # cells: (side, picture bake)
swatch={}                   # one colour: 16 dots of the last field
for q in LIST:
    if only and q['name'] not in only:continue
    g=Gltf(path(q['from']));M=turn(*q.get('turn',[0,0,0]))*q.get('size',1);keep=q.get('keep');drop=q.get('drop',[]);parts=[]
    for i,p in enumerate(g.parts):
        name=(g.mat(p['mat']).get('name') or '')+' '+p['node']+' '+p['mesh']
        if keep is not None and not any(k in name if isinstance(k,str) else k==i for k in keep) or any(k in name if isinstance(k,str) else k==i for k in drop):continue
        P=p['P']@M.T
        if 'above' in q:p['F']=p['F'][(P[p['F']][:,:,1]>q['above']).any(1)]
        T=P[p['F']];N=p['N']@(M/q.get('size',1)).T if p['N'] is not None else None
        if N is None:
            n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);N=np.zeros_like(P);[np.add.at(N,p['F'][:,k],n) for k in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        s=Pictures(g,p['mat'],q);parts.append((P,N,p['U'],p['F'],s,np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1).sum()/2))
    # The far form of everything, and the near one of what comes with too many faces or pictures, is baked anew on a field of its own.
    look=painter(g,q.get('blank',()));dense=[(P,N,U,F,next(p['mat'] for p in g.parts if p['F'] is F)) for P,N,U,F,*_ in parts]
    def anew(most,px,far):
        P,N,U,F,c,r=rebake(dense,look,most,px-4,want=2_500_000 if not far else 300_000);things.append([dict(q,far=far),place(P,q),N,np.stack([U[:,0].clip(0,1)+2+4*len(cells),U[:,1].clip(0,1)],1),np.zeros(len(P)),F]);cells.append((px,(c,r),q));return len(F)
    if q.get('bake'):
        n=anew(q['near'],q['px'],0);print(q['name'],n,'triangles, baked anew from',sum(len(r[3]) for r in parts),'and far',anew(q['far'],q.get('dots',64),1),flush=True);continue
    area={}
    for *_,s,a in parts:
        if not s.flat:area[s.key]=area.get(s.key,0)+a
    # The largest surface gets the size that is asked for, a smaller one half or a quarter of it.
    side={};most=max(area.values(),default=0)
    for k,a in area.items():side[k]=q['px']>>(0 if a>.45*most else 1 if a>.1*most else 2)
    where={}
    for *_,s,_ in parts:
        if not s.flat and s.key not in where:where[s.key]=len(cells);cells.append((max(64,side[s.key]),s,q))
    raw=[]
    for P,N,U,F,s,a in parts:
        if s.flat:
            c=tuple(np.round(np.clip(s.dye,0,1),3))+(round(s.rough,2),round(s.metal,2));at=swatch.setdefault(c,len(swatch));raw.append((P,N,np.full((len(P),2),-1.-at),np.full(len(P),1 if s.glass else 0),F));continue
        # Each face into the first tile. A face that is wider than one tile is drawn together to fit.
        W=U[F];W=W-np.floor(W.min(1,keepdims=True)+1e-6);far=W.max(1,keepdims=True);W=W/np.maximum(far,1);n=len(F)
        raw.append((P[F].reshape(-1,3),N[F].reshape(-1,3),np.clip(W,0,1).reshape(-1,2)+[2+4*where[s.key],0],np.full(3*n,1 if s.glass else 0),np.arange(3*n).reshape(-1,3)))
    o=np.cumsum([0]+[len(r[0]) for r in raw]);P,N,U,K=[np.concatenate([r[j] for r in raw]) for j in range(4)];F=np.concatenate([r[4]+e for r,e in zip(raw,o)])
    P=place(P,q);P,N,U,K,F=weld(P,N,U,K,F);things.append([dict(q,far=0),P,N,U,K,F]);print(q['name'],len(F),'triangles',np.ptp(P,0).round(2).tolist(),'m',len(where),'pictures, far',anew(q['far'],q.get('dots',64),1),flush=True)
# The fields in one square after another, large ones first: powers of two leave no gap.
order=sorted(range(len(cells)),key=lambda i:-cells[i][0]);colour=np.zeros((SIDE,SIDE,3),'f4')+.5;relief=np.zeros((SIDE,SIDE,4),'f4')+[.5,.5,.8,0];at=[None]*len(cells);used=0
def morton(n):
    x=y=0
    for b in range(12):x|=(n>>(2*b)&1)<<b;y|=(n>>(2*b+1)&1)<<b
    return x*64,y*64
for i in order:
    w,s,q=cells[i];x,y=morton(used);used+=(w//64)**2
    if y+w>SIDE or x+w>SIDE:raise SystemExit('The sheet is full: '+', '.join(f"{c[2]['name']} {c[0]}" for c in cells))
    c,r=s if isinstance(s,tuple) else s.bake(w-4,q)
    for box in q.get('blank',[]):
        # Writing and signs that belong to somebody: [material, left, top, right, bottom, red, green, blue].
        if not isinstance(s,tuple) and box[0] in s.m.get('name',''):a,b,e,f=[int(v*(w-4)) for v in box[1:5]];c[b:f,a:e]=np.array(box[5:8])/255
    pad=lambda a:np.pad(a,((2,2),(2,2),(0,0)),'edge');colour[y:y+w,x:x+w]=pad(c);relief[y:y+w,x:x+w]=pad(r);at[i]=(x+2,y+2,w-4)
sx,sy=morton(used);used+=1
if len(swatch)>64:raise SystemExit('Too many plain colours: '+str(len(swatch)))
for c,i in swatch.items():
    x,y=sx+i%8*8,sy+i//8*8;a=np.array(c[:3]);colour[y:y+8,x:x+8]=np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055);relief[y:y+8,x:x+8,2]=c[3];relief[y:y+8,x:x+8,3]=c[4]
print('sheet',round(used*64*64/SIDE/SIDE*100),'% full,',len(swatch),'plain colours')
os.makedirs(out,exist_ok=True);Image.fromarray(np.uint8(np.clip(colour,0,1)*255+.5)).save(out+'/sheet.webp',quality=92,method=4);Image.fromarray(np.uint8(np.clip(relief,0,1)*255+.5),'RGBA').save(out+'/sheet-n.webp',quality=92,method=4,exact=True)
raw=[];book=[]
for q,P,N,U,K,F in things:
    V=np.empty_like(U)
    plain=U[:,0]<0;i=(-U[:,0]-1).astype(int);V[plain]=np.stack([sx+i[plain]%8*8+4,sy+i[plain]//8*8+4],1)
    c=((U[~plain,0]-2)//4).astype(int);a=np.array([at[k] if at[k] else (0,0,0) for k in range(len(at))],'f8').reshape(-1,3)
    if len(c):b=a[c];V[~plain]=np.stack([b[:,0]+(U[~plain,0]-2-4*c)*b[:,2],b[:,1]+U[~plain,1]*b[:,2]],1)
    book.append(dict(name=q['name'],n=len(P),t=len(F),far=q['far'],most=q['near'] if not q['far'] else len(F)));raw+=[P.astype('<f4').tobytes(),N.astype('<f4').tobytes(),(V/SIDE).astype('<f4').tobytes(),K.astype('<f4').tobytes(),F.astype('<u4').tobytes()]
open(out+'/gear.raw','wb').write(b''.join(raw));json.dump(book,open(out+'/gear.json','w'));print('raw',sum(map(len,raw))>>20,'MB')
