# WHAT STANDS BESIDE A FENCE: scanned models of Poly Haven (CC0) and what we build ourselves, each in a near and a far
# form, all of them on the same sheets, so that a whole land of props is one draw call.
#   python3 -I tools/assets/props/fetch.py /tmp/props/get NAME ...      models, and textures into /tmp/props/tex
#   python3 -I tools/assets/props/build.py /tmp/props public/props [NAME ...]
#   node tools/assets/compress.mjs props
# Writes sheet.webp (colour, metal in the cover), sheet-n.webp (slope x, slope y, roughness, shade), shapes.bin, shapes.json.
# Everything is in metres and stands on z=0. Shade is baked into the corners, with the ground below.
import bpy,sys,os,json,math,random,io,contextlib
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image,ImageFilter
SRC,OUT,ONLY=sys.argv[1],sys.argv[2],sys.argv[3:]
S=1024;LAYERS=8;tau=2*math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
# —— The sheets ——
# name: (layer, x, y, side). A cell belongs to one material.
cells={'table':(0,0,0,1024),'cask':(1,0,0,1024)}
def quarter(l,*n):
 for i,a in enumerate(n):cells[a]=(l,i%2*512,i//2*512,512)
def small(l,*n):
 for i,a in enumerate(n):cells[a]=(l,i%4*256,i//4*256,256)
quarter(2,'table2','chest','basket','pannier');quarter(3,'churn','pail','tub','stump');quarter(4,'fallen','lantern','stool','ladder')
quarter(5,'gingham','canvas','boards','plaid');quarter(6,'tea','can','boulder','weave')
small(7,'apple','lemon','pear','pomegranate','lime','croissant','jug','label1','label2','goblet','pot','axe','banana','vase','flat','cork')
colour=np.zeros((LAYERS,S,S,4),np.float32);relief=np.zeros((LAYERS,S,S,4),np.float32);colour[...,:3]=.4;colour[...,3]=1;relief[...,:2]=.5;relief[...,2]=.8;relief[...,3]=1
def fill(name,d,n=None,r=None,a=None,m=None,flip=True):
 l,x,y,s=cells[name]
 def put(im,mode):
  if im is None:return None
  if isinstance(im,str):im=Image.open(im)
  if isinstance(im,np.ndarray):im=Image.fromarray(np.uint8(np.clip(im,0,1)*255+.5))
  return np.asarray(im.convert(mode).resize((s,s),Image.LANCZOS),np.float32)/255
 c=put(d,'RGB');colour[l,y:y+s,x:x+s,:3]=c
 if n is not None:
  q=put(n,'RGB');relief[l,y:y+s,x:x+s,0]=q[...,0];relief[l,y:y+s,x:x+s,1]=1-q[...,1]
 for v,i in((r,2),(a,3)):
  if v is not None:relief[l,y:y+s,x:x+s,i]=v if isinstance(v,(float,int)) else put(v,'L')
 if m is not None:colour[l,y:y+s,x:x+s,3]=1-.5*(put(m,'L') if not isinstance(m,(float,int)) else m)
# —— Bodies ——
class M:
 def __init__(s,P=None,N=None,U=None,F=None,cell='flat',tint=(1,1,1),dye=0,cloth=0):
  s.P=np.zeros((0,3)) if P is None else np.asarray(P,float).reshape(-1,3);n=len(s.P);s.N=np.zeros((0,3)) if N is None else np.asarray(N,float).reshape(-1,3);s.F=np.zeros((0,3),int) if F is None else np.asarray(F,int).reshape(-1,3)
  l,x,y,w=cells[cell];u=np.zeros((0,2)) if U is None else np.asarray(U,float).reshape(-1,2);h=1.5/w
  # Corners in the sheet: from the lower left corner of the scan to the upper left corner of the file. Half a pixel of room.
  s.U=np.stack([(x+np.clip(u[:,0],h,1-h)*w)/S,(y+(1-np.clip(u[:,1],h,1-h))*w)/S],1) if n else np.zeros((0,2))
  s.L=np.full(n,l);s.C=np.ones((n,3))*np.asarray(tint);s.D=np.full(n,float(dye));s.H=np.full(n,float(cloth));s.A=np.ones(n)
 def copy(s):
  o=M.__new__(M)
  for k in 'PNUFLCDHA':setattr(o,k,getattr(s,k).copy())
  return o
 def add(s,*others):
  for o in others:
   s.F=np.concatenate([s.F,o.F+len(s.P)]).astype(int)
   for k in 'PNULCDHA':setattr(s,k,np.concatenate([getattr(s,k),getattr(o,k)]))
  return s
 def at(s,x=0,y=0,z=0,turn=0,size=1,tip=0,roll=0,scale=None,tint=None,dye=None):
  o=s.copy();q=np.asarray(size if scale is None else scale,float)*np.ones(3);o.P=o.P*q;o.N=o.N/q
  def rot(a,i,j):
   c,d=math.cos(a),math.sin(a)
   for V in(o.P,o.N):
    p,r=V[:,i].copy(),V[:,j].copy();V[:,i]=p*c-r*d;V[:,j]=p*d+r*c
  if roll:rot(roll,2,0)
  if tip:rot(tip,1,2)
  if turn:rot(turn,0,1)
  o.N/=np.linalg.norm(o.N,axis=1,keepdims=True)+1e-9;o.P=o.P+np.array([x,y,z])
  if tint is not None:o.C=o.C*np.asarray(tint)
  if dye is not None:o.D[:]=dye
  return o
 def ground(s):s.P[:,2]-=s.P[:,2].min();return s
def join(*l):
 o=M()
 for a in l:o.add(a)
 return o
cache={}
def clear():
 for o in list(bpy.data.objects):bpy.data.objects.remove(o)
# A scan: some of its objects as one body, cut down to so many triangles. The light of the full body stays on it.
def scan(name,tris,cell,only=None,keep_place=False,flat=None):
 key=(name,only,keep_place)
 if key not in cache:
  clear();d=SRC+'/get/'+name;g=[f for f in os.listdir(d) if f.endswith('.gltf')][0]
  with contextlib.redirect_stdout(io.StringIO()):bpy.ops.import_scene.gltf(filepath=d+'/'+g)
  parts=[]
  for o in bpy.context.scene.objects:
   if o.type!='MESH' or(only and not any(w in o.name for w in only.split('|'))):continue
   m=o.data.copy();m.transform(o.matrix_world);parts.append((m,[(x.material.name if x.material else '') for x in o.material_slots]))
  cache[key]=parts
 parts=cache[key];total=sum(len(m.loop_triangles) if m.calc_loop_triangles() is None else 0 for m,_ in parts);out=M()
 lo=np.min([np.min([v.co[:] for v in m.vertices],0) for m,_ in parts],0);hi=np.max([np.max([v.co[:] for v in m.vertices],0) for m,_ in parts],0);mid=np.array([0,0,lo[2]]) if keep_place else np.array([(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])
 for m,names in parts:
  k=max(.004,min(1,tris/total));o=bpy.data.objects.new('x',m.copy());bpy.context.scene.collection.objects.link(o)
  if k<1:
   # Corners of the picture seams lie together, or the cut would tear them open.
   import bmesh;b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);b.to_mesh(o.data);b.free()
   d=o.modifiers.new('d','DECIMATE');d.ratio=k;d.use_collapse_triangulate=True
  e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());w=e.to_mesh();w.calc_loop_triangles();uv=w.uv_layers[0].data
  m.calc_loop_triangles();V=[v.co.copy() for v in m.vertices];T=[t.vertices[:] for t in m.loop_triangles];tree=BVHTree.FromPolygons(V,T)
  cn=np.array([[m.corner_normals[l].vector[:] for l in t.loops] for t in m.loop_triangles])
  P,N,U,F,seen={},{},{},[],{};P=[];N=[];U=[];by={}
  for t in w.loop_triangles:
   c=[w.vertices[i].co for i in t.vertices];mid_=(c[0]+c[1]+c[2])/3;fn=t.normal;row=[];cl=cell if isinstance(cell,str) else cell(names[t.material_index] if names else '')
   if cl is None:continue
   for i in range(3):
    q=c[i].lerp(mid_,.12);hit=tree.find_nearest(q+fn*1e-4);n=np.array(fn[:])
    if hit[2] is not None:
     a,b,g=[V[j] for j in T[hit[2]]];v0,v1,v2=b-a,g-a,hit[0]-a;d00,d01,d11,d20,d21=v0.dot(v0),v0.dot(v1),v1.dot(v1),v2.dot(v0),v2.dot(v1);den=d00*d11-d01*d01
     if abs(den)>1e-18:
      y=(d11*d20-d01*d21)/den;z=(d00*d21-d01*d20)/den;n2=cn[hit[2]][0]*(1-y-z)+cn[hit[2]][1]*y+cn[hit[2]][2]*z;L=np.linalg.norm(n2)
      if L>1e-6 and n2@n/L>.15:n=n2/L
    u=uv[t.loops[i]].uv;key=(t.vertices[i],round(u.x,4),round(u.y,4));g=by.setdefault(cl if isinstance(cl,str) else cl[0],dict(P=[],N=[],U=[],F=[],m={},k=cl))
    # Sides that meet at less than about 40 degrees share one corner and its light.
    same=g['m'].setdefault(key,[]);at=next((j for j in same if g['N'][j]@n>.76*np.linalg.norm(g['N'][j])),None)
    if at is None:at=len(g['P']);same.append(at);g['P'].append(np.array(c[i][:])-mid);g['N'].append(n.copy());g['U'].append((u.x,u.y))
    else:g['N'][at]+=n
    row.append(at)
   if len(set(row))==3:g['F'].append(row)
  for g in by.values():
   g['N']=[n/np.linalg.norm(n) for n in g['N']];k=g['k'];k={'cell':k} if isinstance(k,str) else k[1];out.add(M(g['P'],g['N'],g['U'],g['F'],**k))
  e.to_mesh_clear();bpy.data.objects.remove(o)
 return out
# A board, a bar, a rib: four sides with a small chamfer that the light rounds off, bent as its points run.
def bar(pts,w,h,up=(0,0,1),cell='boards',c=.004,strip=None,strips=5,n=0,tint=(1,1,1),R=random,**k):
 pts=[np.asarray(p,float) for p in pts];strip=R.randrange(strips) if strip is None else strip;v0=R.random()*.5;P,N,U,F=[],[],[],[];s=0;c=min(c,w*.3,h*.3);flip=R.random()<.5
 rows=[]
 for i,p in enumerate(pts):
  d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d);a=np.cross(d,up);a/=np.linalg.norm(a);b=np.cross(a,d);s+=np.linalg.norm(p-pts[i-1]) if i else 0;rows.append((p,d,a,b,s))
 L=rows[-1][4];full=max(1,L+.02)
 for (p,d,a,b,s_) in rows:
  for (n_,t,hw,hh) in((b,a,w/2,h/2),(a,-b,h/2,w/2),(-b,-a,w/2,h/2),(-a,b,h/2,w/2)):
   for e in(-1,1):
    P.append(p+n_*(hh)+t*e*(hw-c));N.append(n_);q=(e*(hw-c)/max(w,h)+.5);U.append(((strip+.06+.88*q)/strips,(v0*(1-min(1,L))+(s_ if not flip else L-s_))/full))
 for i in range(len(rows)-1):
  for j in range(8):
   A,B=i*8+j,i*8+(j+1)%8;F+=[[A,A+8,B+8],[A,B+8,B]]
 for e,i in((-1,0),(1,len(rows)-1)):
  p,d,a,b,s_=rows[i];k0=len(P)
  for j in range(8):P.append(P[i*8+j]+(-0)*d);N.append(d*e);U.append(((strip+.3+.4*(j%3)/2)/strips,.02+.03*(j//3)))
  for j in range(1,7):F.append([k0,k0+j,k0+j+1] if e>0 else [k0,k0+j+1,k0+j])
 return fix(M(P,N,U,F,cell,tint,**k))
def fix(m):
 a,b,c=[m.P[m.F[:,i]] for i in range(3)];g=np.cross(b-a,c-a);n=m.N[m.F].sum(1);w=(g*n).sum(1)<0;m.F[w]=m.F[w][:,[0,2,1]];keep=np.linalg.norm(g,axis=1)>1e-10;m.F=m.F[keep];return m
# A skin over a grid of points.
def skin(G,uv,cell,wrap=False,**k):
 G=np.asarray(G,float);r,c=G.shape[:2];P=G.reshape(-1,3);U=np.asarray(uv,float).reshape(-1,2);F=[]
 for i in range(r-1):
  for j in range(c-1):a=i*c+j;F+=[[a,a+1,a+c+1],[a,a+c+1,a+c]]
 F=np.array(F);g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P)
 for i in range(3):np.add.at(N,F[:,i],g)
 if wrap:
  N=N.reshape(r,c,3);N[:,0]+=N[:,-1];N[:,-1]=N[:,0];N=N.reshape(-1,3)
 return M(P,N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12),U,F,cell,**k)
def tube(pts,r,n,cell='flat',u=(0,1),v=(0,1),**k):
 pts=[np.asarray(p,float) for p in pts];r=r if hasattr(r,'__len__') else [r]*len(pts);G,UV=[],[]
 for i,p in enumerate(pts):
  d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)];d/=np.linalg.norm(d)+1e-12;a=np.cross(d,(0,0,1.) if abs(d[2])<.9 else (1.,0,0));a/=np.linalg.norm(a);b=np.cross(d,a);w=np.linspace(0,tau,n+1)
  G.append([p+r[i]*(a*math.cos(t)+b*math.sin(t)) for t in w]);UV.append([(u[0]+(u[1]-u[0])*t/tau,v[0]+(v[1]-v[0])*i/(len(pts)-1)) for t in w])
 return skin(G,UV,cell,True,**k)
turned=lambda rows,n,**k:tube([(0,0,z) for r,z in rows],[max(r,1e-4) for r,z in rows],n,**k)
# Fruit that has fallen into its place: balls that push each other away and settle under their weight.
def settle(n,r,half,high,seed,round_=False,steps=420,floor=None):
 R=np.random.default_rng(seed);p=np.stack([R.uniform(-half[0]+r,half[0]-r,n),R.uniform(-half[1]+r,half[1]-r,n),np.linspace(r,r+2.6*r*n*r*r*4/(half[0]*half[1]*4)*1.6+.02,n)],1);p[:,2]+=R.uniform(0,r,n);q=r*R.uniform(.92,1.08,n)
 for t in range(steps):
  p[:,2]-=.0035*(1-t/steps*.9)
  for _ in range(4):
   d=p[:,None]-p[None];L=np.linalg.norm(d,axis=2)+np.eye(n);over=np.maximum(0,(q[:,None]+q[None])*.985-L)*(1-np.eye(n));p+=(d/L[...,None]*(over*.42)[...,None]).sum(1)
   low=p[:,2]<high+.4*r
   if round_:
    e=np.linalg.norm(p[:,:2],axis=1);f=np.minimum(1,(half[0]-q)/np.maximum(e,1e-6));p[:,:2]=np.where(low[:,None],p[:,:2]*f[:,None],p[:,:2])
   else:
    for a in(0,1):p[:,a]=np.where(low,np.clip(p[:,a],-half[a]+q,half[a]-q),p[:,a])
   p[:,2]=np.maximum(p[:,2],q)
 return p,q
def pile(kind,n,r,half,high,seed,z=0,dye=0,mix=None):
 # `kind`: bodies of one fruit. Only what can be seen from above stays.
 R=random.Random(seed);p,q=settle(n,r,half,high-z,seed);out=M()
 def seen(i):
  # Of 40 ways to the sky, how many are free of other fruit.
  o=p-p[i];free=0
  for d in rays[::1]:
   if d.z<.12:continue
   t=o@np.array(d);h=np.linalg.norm(o-t[:,None]*np.array(d),axis=1);free+=not((t>.1*r)&(h<r*.95)&(np.arange(n)!=i)).any()
  return free/40
 for i in range(n):
  if seen(i)<.08 or np.hypot(*p[i,:2])>max(half)*1.35:continue
  k=kind[i%len(kind)];b=k.at(size=q[i]/k.r);v=R.uniform(.74,1.08);g=R.uniform(-.10,.10)
  b=b.at(tip=R.uniform(-1.3,1.3),roll=R.uniform(-1.3,1.3),turn=R.uniform(0,tau));out.add(b.at(*(p[i]+[0,0,z]),tint=(v*(1+g*.4),v*(1-g),v*(1-g)) if mix is None else tuple(v*c for c in mix[R.randrange(len(mix))]),dye=dye))
 return out
def fruit(name,tris,cell,only=None):
 m=scan(name,tris,cell,only);m.P-=(m.P.max(0)+m.P.min(0))/2;m.r=float(np.sort((m.P.max(0)-m.P.min(0))/2)[1]);return m
# Shade: how much of the sky a corner sees, the ground below counted as half dark.
rays=[]
for i in range(48):
 z=(i+.5)/48;a=i*2.399963;s_=math.sqrt(1-z*z);rays.append(Vector((s_*math.cos(a),s_*math.sin(a),z)))
def shade(m,reach,ground=True):
 tree=BVHTree.FromPolygons([Vector(p) for p in m.P],m.F.tolist());A=np.ones(len(m.P));key={}
 for i,(p,n) in enumerate(zip(m.P,m.N)):
  k=(tuple(np.round(p*400).astype(int)),tuple(np.round(n*3).astype(int)))
  if k in key:A[i]=key[k];continue
  N=Vector(n);t=N.orthogonal().normalized();b=N.cross(t);o=Vector(p)+N*.004;s=0;w=0
  for r in rays[::2] if len(m.P)>9000 else rays:
   d=t*r.x+b*r.y+N*r.z;c=r.z;w+=c;h=tree.ray_cast(o,d,reach)
   if h[0] is not None:s+=c*min(1,(h[3]/reach))**.7*.55
   elif ground and d.z<-.05 and (-o.z/d.z)<reach*2:s+=c*.42
   else:s+=c
  A[i]=key[k]=s/w
 m.A=A*m.A;return m
# —— What the sheets are filled with ——
import glob
def scanned(cell,model,part='',**k):
 g=lambda w:(sorted(glob.glob(f'{SRC}/get/{model}/textures/*{part}*{w[1:]}*'),key=lambda f:(len(f),f)) or [None])[0];a=g('_arm_');A=Image.open(a).split() if a else (None,None,None)
 fill(cell,Image.open(g('_diff_')),Image.open(g('_nor_gl_')) if g('_nor_gl_') else None,A[1] if a else .3,A[0] if a else None,A[2] if a and k.get('metal',True) else 0)
def tiled(cell,name,level=None,grey=0,turn=False,part=1.):
 f=lambda w:Image.open(glob.glob(f'{SRC}/tex/{name}/{w}.*')[0]);d=f('d').convert('RGB')
 cut=lambda im:im.crop((0,0,int(im.width*part),int(im.height*part)))
 a=np.asarray(cut(d),np.float32)/255
 if grey:a=a*(1-grey)+a.mean(2,keepdims=True)*grey
 if level:a=np.clip(a*level/a.mean((0,1),keepdims=True),0,1)
 fill(cell,a,cut(f('n')),cut(f('r').convert('L')),cut(f('a').convert('L')));return a
def cloths():
 R=np.random.default_rng(3);n=1024;y,x=np.mgrid[0:n,0:n]/n
 def cloud(f,seed):
  r=np.random.default_rng(seed).random((f+1,f+1)).astype(np.float32);return np.asarray(Image.fromarray(r).resize((n,n),Image.BICUBIC))
 lin=np.asarray(Image.open(f'{SRC}/tex/rough_linen/d.jpg').convert('L').resize((n,n)),np.float32);lin=lin/np.asarray(Image.fromarray(np.uint8(lin)).filter(ImageFilter.GaussianBlur(30)))
 nor=Image.open(f'{SRC}/tex/rough_linen/n.jpg');weave=1+(lin-1)*1.6
 # A checked cloth of 2.3 by 1.85 metres with a hem.
 X,Y=x*2.3,(1-y)*1.85;w=.0575;a=(np.floor(X/w)%2)[...,None];b=(np.floor(Y/w)%2)[...,None];twill=(((x*n+y*n)//3)%2)[...,None];white=np.array([.90,.88,.83]);red=np.array([.60,.055,.05])
 k=np.where(a==b,a,.52+.10*(twill-.5));c=white*(1-k)+red*k;c=c*weave[...,None]*(.94+.08*cloud(5,1)[...,None]);hem=(np.minimum(np.minimum(X,2.3-X),np.minimum(Y,1.85-Y))<.022)[...,None];c=np.where(hem,c*.90,c);fill('gingham',c,nor,.86,1.)
 # Canvas for parasols: one gore from seam to seam, stitched twice, a little rain.
 c=np.ones((n,n,3))*np.array([.84,.82,.78]);c*=weave[...,None];e=np.minimum(x,1-x);seam=np.exp(-((e-.022)/.006)**2);st=((np.abs(e-.012)<.003)|(np.abs(e-.034)<.003))&((y*n//7)%2==0);c*=(1-.16*seam-.22*st)[...,None];c*=(.86+.20*cloud(6,4)*cloud(23,9)+.05*cloud(80,5))[...,None];run=np.asarray(Image.fromarray(np.random.default_rng(8).random((3,60)).astype(np.float32)).resize((n,n),Image.BICUBIC));c*=(1-.10*np.clip(run-.62,0,1)*2.6)[...,None];fill('canvas',c,nor,.88,1-.25*seam)
 # A rug of wool: green and blue with red and yellow threads.
 def lines(t):
  t=(t*6)%1;o=np.zeros((n,n,3));o[:]=(.045,.13,.085);o[(t>.30)&(t<.62)]=(.030,.055,.14);o[(t>.44)&(t<.48)]=(.55,.05,.04);o[(t<.02)|(t>.98)]=(.66,.46,.09);o[(t>.14)&(t<.165)]=(.55,.05,.04);return o
 t=(((x*n+y*n)//4)%2)[...,None];c=np.where(t>0,lines(x*1.0),lines(y*.72+.1));c=c**(1/1.5)*(.82+.36*R.random((n,n,1)))*(.9+.2*cloud(7,2)[...,None]);fill('plaid',c,nor,.97,1.)
def weave():
 # Split willow, .60 metres a side: 36 rods over and under seven stakes, each with its own colour and its own bark.
 n=1024;y,x=np.mgrid[0:n,0:n]/n;y=1-y;R=np.random.default_rng(12);rows=36;v=y*rows+.10*np.sin(x*31)+.06*np.sin(x*83+y*20);j=np.floor(v).astype(int)%rows;f=v-np.floor(v)-.5;stake=np.cos((x*7+(j%2))*math.pi);rod=np.sqrt(np.clip(1-(f*2.05)**2,0,1));h=rod*(.55+.45*stake);u=(x*7+.5)%1-.5;post=np.sqrt(np.clip(1-(u/.13)**2,0,1))*.55;H=np.maximum(h,post)
 gy,gx=np.gradient(H);k=n/rows*.42;nx,ny=-gx*k,gy*k;L=np.sqrt(nx*nx+ny*ny+1);N=np.stack([nx/L*.5+.5,ny/L*.5+.5,1/L*.5+.5],2)
 fibre=np.asarray(Image.fromarray(R.random((n,12)).astype(np.float32)).resize((n,n),Image.BICUBIC));own=R.uniform(.68,1.30,rows)[j]*(.9+.2*np.sin(x*9+j*2.4));base=np.array([.42,.335,.265])[None,None]*(own*(.74+.52*fibre))[...,None]**.6;base=np.where((H>h)[...,None],base*.8,base);ao=np.clip(.22+.95*H,0,1);fill('weave',np.clip(base*(.45+.55*ao[...,None]),0,1),N,.74,ao)
def sheets():
 for a in(('table','wooden_picnic_table','top'),('table2','wooden_picnic_table','bottom'),('cask','wine_barrel_01'),('chest','wooden_crate_01'),('basket','wicker_basket_01'),('pannier','wicker_basket_02'),('churn','metal_jug'),('pail','wooden_bucket_01'),('tub','wooden_bucket_02'),('stump','tree_stump_01'),('fallen','dead_tree_trunk_02'),('lantern','wooden_lantern_01','lantern_01_'),('stool','folding_wooden_stool'),('ladder','wooden_ladder'),('tea','tea_set_01'),('can','watering_can_metal_01'),('boulder','boulder_01'),('apple','food_apple_01'),('lemon','lemon'),('pear','food_pears_asian_01'),('pomegranate','food_pomegranate_01'),('lime','food_lime_01'),('croissant','croissant'),('jug','jug_01'),('goblet','brass_goblets','01_'),('pot','planter_pot_clay'),('axe','wooden_axe'),('banana','bananas'),('vase','antique_ceramic_vase_01')):scanned(*a)
 scanned('label1','wine_bottles_01','ftero_vinea_02');scanned('label2','wine_bottles_01','clearwater');scanned('cork','wine_bottles_01')
 tiled('boards','wood_planks_grey',.62,1);weave();cloths()
 # Plain ground for glass, iron and enamel: four roughnesses side by side.
 l,x,y,s=cells['flat'];colour[l,y:y+s,x:x+s]=[1,1,1,1];relief[l,y:y+s,x:x+s]=[.5,.5,.5,1]
 for i,(r,m) in enumerate(((.10,0),(.45,0),(.85,0),(.42,1))):relief[l,y:y+s,x+i*64:x+i*64+64,2]=r;colour[l,y:y+s,x+i*64:x+i*64+64,3]=1-.5*m
gloss,satin,matt,iron=[(.25*i+.06,.25*i+.19) for i in range(4)]
# —— Things ——
oak=(.50,.33,.19);pale=(.74,.55,.35);old=(.46,.40,.33);black=(.10,.095,.09)
def crate(w,d,h,seed,far,tint=pale):
 # A fruit crate of thin boards, nailed to three-cornered posts.
 R=random.Random(seed);o=M();k=dict(R=R,c=0 if far else .0022);b=(h-.03)/3
 for s in(-1,1):
  for i in range(3):
   z=.02+b*(i+.5);v=lambda:tuple(c*R.uniform(.80,1.12) for c in tint);j=lambda:R.uniform(-.003,.003)
   mid=[] if far else [(0,s*(d/2+R.uniform(-.004,.006)),z+j())]
   o.add(bar([(-w/2,s*d/2,z+j()),*mid,(w/2,s*d/2,z+j())],b-.016,.010,(0,0,1) if 0 else (0,s,0),tint=v(),**k));mid=[] if far else [(s*(w/2+R.uniform(-.004,.005)),0,z+j())];o.add(bar([(s*w/2,-d/2,z+j()),*mid,(s*w/2,d/2,z+j())],b-.016,.012,(s,0,0),tint=v(),**k))
  for t in(-1,1):o.add(bar([(s*(w/2-.02),t*(d/2-.02),0),(s*(w/2-.02),t*(d/2-.02),h+.008)],.032,.032,(0,1,0),tint=tuple(c*.86 for c in tint),**k))
 for i in range(4):y=-d/2+d*(i+.5)/4;o.add(bar([(-w/2,y,.012),(w/2,y,.012)],d/4-.012,.010,(0,0,1),tint=tuple(c*.8 for c in tint),**k))
 return o
def leaves(n,half,z,seed,cell='lime'):
 R=random.Random(seed);o=M()
 for i in range(n):
  a=R.uniform(0,tau);l=R.uniform(.045,.07);x,y=R.uniform(-half[0],half[0])*.85,R.uniform(-half[1],half[1])*.85;d=np.array([math.cos(a),math.sin(a),R.uniform(-.1,.45)]);s=np.array([-math.sin(a),math.cos(a),R.uniform(-.3,.3)])*.42;p=np.array([x,y,z+R.uniform(0,.035)])
  G=[[p,p,p],[p+l*(.5*d-s*.5),p+l*(.5*d)-[0,0,.007],p+l*(.5*d+s*.5)],[p+l*d]*3];c=(R.uniform(.05,.10),R.uniform(.16,.26),.035);o.add(skin(G,[[(0,0),(.5,0),(1,0)],[(.27,.5),(.30,.5),(.33,.5)],[(0,1),(.5,1),(1,1)]],'flat',tint=c))
 return o
kinds={'apples':('food_apple_01','apple',.044,None),'lemons':('lemon','lemon',.036,None),'pears':('food_pears_asian_01','pear',.041,'01_a|01_b|01_d'),'pomegranates':('food_pomegranate_01','pomegranate',.052,None)}
tone={'apples':[(1,1,1),(1,1,1),(.92,1.25,.9),(1.05,1.5,1)],'lemons':[(1,1,1),(1,.96,.9)],'pears':[(1,1,1),(1.05,.95,.8)],'pomegranates':[(1,1,1),(.9,.9,.9)]}
def ball(k):
 # From afar a fruit is twenty faces, each in one colour of its own skin. A scan cut down that far is a star.
 g=(1+5**.5)/2;V=np.array([(-1,g,0),(1,g,0),(-1,-g,0),(1,-g,0),(0,-1,g),(0,1,g),(0,-1,-g),(0,1,-g),(g,0,-1),(g,0,1),(-g,0,-1),(-g,0,1)])/math.hypot(1,g);F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
 c,e=(k.P.max(0)+k.P.min(0))/2,(k.P.max(0)-k.P.min(0))/2;P=np.array([V[i] for f in F for i in f]);o=M(c+P*e*1.03,P/e,np.full((60,2),.5),np.arange(60).reshape(-1,3));o.N/=np.linalg.norm(o.N,axis=1,keepdims=True)
 for i in range(20):j=int(np.argmin(((k.P-o.P[3*i:3*i+3].mean(0))**2).sum(1)));o.U[3*i:3*i+3]=k.U[j];o.L[3*i:3*i+3]=k.L[j]
 return o
def single(name,cell,t,**k):return lambda far:(lambda m:ball(m) if far else m)(scan(name,t,cell)).at(**k)
def fruits(name,far,tris=None):
 f,cell,r,only=kinds[name];t=tris or 76;k=fruit(f,t,cell,only.split('|')[0] if only else None);l=[k]
 if only:l=[fruit(f,t,cell,w) for w in only.split('|')]
 for i,k in enumerate(l):
  k.P*=r/k.r;k.r=r
  if far:l[i]=ball(k);l[i].r=r
 return l,r
def bed(w,d,z,far):
 n=3 if far else 7;g=np.linspace(-.5,.5,n);return skin([[(a*w,b*d,z+.008*math.sin(a*19+b*7)) for a in g] for b in g],[[(.5+a*.8,.5+b*.8) for a in g] for b in g],'boards',tint=(.60,.44,.20))
def crated(name,seed,n,far):
 # Straw fills the lower half, the fruit lies on it.
 w,d,h=.58,.38,.26;k,r=fruits(name,far);return join(crate(w,d,h,seed,far),pile(k,n,r,(w/2-.012,d/2-.012),h+.01,seed,z=.145,mix=tone[name]),bed(w-.03,d-.03,.15,far),M() if far else leaves(9,(w/2,d/2),h+.02,seed))
def shell(m,G):
 # Woven rods cannot be cut down to a few triangles. From afar a plain skin takes the colour of the rod that lies nearest.
 o=skin(G,np.zeros(np.asarray(G).shape[:2]+(2,)),'flat');o.U[:]=[(cells['flat'][1]+160)/S,(cells['flat'][2]+100)/S];tree=BVHTree.FromPolygons([Vector(p) for p in m.P],m.F.tolist())
 for i,p in enumerate(o.P):
  c=[]
  for d in((0,0,0),(.012,0,.01),(-.012,.01,0),(0,-.01,-.012),(.01,.012,-.01)):
   h=tree.find_nearest(Vector(p+np.array(d)));u=m.U[m.F[h[2]]].mean(0);l=int(m.L[m.F[h[2]][0]]);c.append(colour[l,min(S-1,int(u[1]*S)),min(S-1,int(u[0]*S)),:3]**2.2*m.C[m.F[h[2]]].mean(0))
  o.C[i]=np.mean(c,0)*.85
 return o
def pattern(cell):
 l,x,y,w=cells[cell];return (colour[l,int(y):int(y+w),int(x):int(x+w),:3]**2.2).mean((0,1))
def mean(m):
 l,x,y=m.L.astype(int),np.clip((m.U[:,0]*S).astype(int),0,S-1),np.clip((m.U[:,1]*S).astype(int),0,S-1);return ((colour[l,y,x,:3]**2.2)*m.C).mean(0)
def headed(m):
 # The scan is an open cask. One that is stored has a head of boards at both ends, a thumb's breadth inside the rim.
 P=m.P;z0,z1=P[:,2].min(),P[:,2].max();h=z1-z0;q=np.hypot(P[:,0],P[:,1]);o=m.copy();n=np.linspace(0,tau,25);wood=np.clip(mean(m)*1.2/pattern('boards'),.02,3.9)
 for v,up in((.955,1),(.045,-1)):
  R=float(np.quantile(q[np.abs(P[:,2]-z0-h*v)<h*.05],.96))*.975;e=skin([[(r_*math.cos(a),r_*math.sin(a)*up,z0+h*v) for a in n] for r_ in(R,R*.93,.001)],[[(.5+r_*math.cos(a),.5+r_*math.sin(a)) for a in n] for r_ in(.46,.43,.0)],'boards',tint=wood);e.N[:]=(0,0,up);e.C[:25]*=.45;o.add(e)
 return o
def coopered(m):
 # A cask from afar: closed staves and six hoops. Cut down as a scan it opens like a birdcage.
 P=m.P;z0,z1=P[:,2].min(),P[:,2].max();h=z1-z0;q=np.hypot(P[:,0],P[:,1]);f=lambda t:float(np.quantile(q[np.abs(P[:,2]-z0-h*t)<h*.06],.96));t=[.02,.17,.34,.5,.66,.83,.98];R=[f(v)*.985 for v in t];wood=np.clip(mean(m)*1.05/pattern('boards'),.02,3.9)
 o=turned([(R[0]*.90,z0+h*.05),*[(r,z0+h*v) for r,v in zip(R,t)],(R[-1]*.90,z0+h*.95)],14,cell='boards',u=(.02,.98),v=(0,.9),tint=wood);n=np.linspace(0,tau,15)
 for v,up in((.95,1),(.05,-1)):
  e=skin([[(r_*math.cos(a),r_*math.sin(a)*up,z0+h*v) for a in n] for r_ in(R[0]*.92,.001)],[[(.5+r_*math.cos(a),.5+r_*math.sin(a)) for a in n] for r_ in(.40,.0)],'boards',tint=wood*.9);e.N[:]=(0,0,up);o.add(e)
 for a,b in((.005,.075),(.135,.185),(.29,.335),(.665,.71),(.815,.865),(.925,.995)):
  g=lambda v:float(np.interp(v,t,R))+.007;o.add(skin([[(g(v)*math.cos(w),g(v)*math.sin(w),z0+h*v) for w in n] for v in(a,b)],[[(.2,.2)]*15]*2,'flat',tint=(.105,.100,.095)))
 return o
def turnery(m,n=10,k=8,deep=0,tint=1):
 # What came from a wheel or a lathe is turned again from its own outline: from twelve sides the ray that meets the body
 # tells the radius, the middle one of them passes over handles and spouts. `deep`: how far down one looks into it.
 P=m.P;z0,z1=P[:,2].min(),P[:,2].max();h=z1-z0;low=P[P[:,2]<z0+h*.3];cx,cy=(low[:,0].max()+low[:,0].min())/2,(low[:,1].max()+low[:,1].min())/2;tree=BVHTree.FromPolygons([Vector(p) for p in P],m.F.tolist());rows=[(1e-4,z0)]
 # The body ends where a ray from some side finds nothing: above it are only handles and the lip.
 for t in np.linspace(.99,.3,70):
  c=np.array([cx,cy,z0+h*t])
  if all((q:=tree.ray_cast(Vector(c),Vector((math.cos(i/16*tau),math.sin(i/16*tau),0))))[0] is not None and q[3]>.012 for i in range(16)):break
 if deep:z1=z0+h*t;h=z1-z0
 for t in np.concatenate([[.015],np.linspace(.12,.88,k-2),[.985]]):
  l=[]
  for i in range(12):
   d=np.array([math.cos(i/12*tau+.13),math.sin(i/12*tau+.13),0]);c=np.array([cx,cy,z0+h*t]);q=tree.ray_cast(Vector(c+d*4),Vector(-d))
   if q[0] is not None:l.append(4-q[3])
  if len(l)>5:rows.append((max(float(np.median(l)),1e-4),z0+h*t))
 e=rows[-1][0];rows+=[(e*.90,z1),(e*.80,z1-h*deep),(1e-4,z1-h*deep)] if deep else [(e*.9,z1),(1e-4,z1)]
 a=np.linspace(0,tau,n+1);o=shell(m,[[(cx+r_*math.cos(w),cy+r_*math.sin(w),z) for w in a] for r_,z in rows]);R=np.array(rows);T_=np.gradient(R,axis=0);T_[0]=R[1]-R[0];T_[-1]=R[-1]-R[-2];T_/=np.linalg.norm(T_,axis=1,keepdims=True)+1e-9
 o.N=np.array([(z*math.cos(w),z*math.sin(w),-d) for d,z in T_ for w in a]);f=np.cross(o.P[o.F[:,1]]-o.P[o.F[:,0]],o.P[o.F[:,2]]-o.P[o.F[:,0]]);w=(f*o.N[o.F].mean(1)).sum(1)<0;o.F[w]=o.F[w][:,::-1];o.F=o.F[np.linalg.norm(f,axis=1)>1e-9]
 if deep:o.C[-2*(n+1):]*=.45
 o.C*=tint;return o
def turned_far(name,near,cell,only=None,n=10,k=8,deep=0,dull=1,**q):return lambda far:(lambda m:turnery(m,n,k,deep,dull) if far else m)(scan(name,near,cell,only)).at(**q)
def basket(far,tris=3600):
 m=scan('wicker_basket_01',tris,'basket')
 if not far:return m
 x,y,z=m.P[:,0].max(),m.P[:,1].max(),m.P[:,2].max();ring=lambda f,h:[(sx*x*f,sy*y*f,h) for sx,sy in((-1,-1),(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0),(-1,-1))]
 rows=[ring(.84,.004),ring(.92,z*.5),ring(1,z),ring(.93,z*.98),ring(.84,z*.4),ring(.78,.02)];v=[.02,.20,.42,.44,.20,.02];b=[mean(m)/pattern('weave')]
 return M().add(skin(rows,[[(i/8*2%1.001,w) for i in range(9)] for w in v],'weave',tint=b[0]),skin([ring(.01,.022),ring(.78,.022)],[[(.2,.1)]*9,[(.4,.1)]*9],'weave',tint=b[0]*.6))
def basketed(name,seed,n,far):
 k,r=fruits(name,far);b=basket(far).at(scale=(1.25,1.25,1.75));q=b.P;x,y,z=q[:,0].max(),q[:,1].max(),q[:,2].max();return join(b,pile(k,n,r,(x-.045,y-.045),z+.005,seed,z=.115,mix=tone[name]),bed(2*x-.10,2*y-.10,.12,far),M() if far else leaves(10,(x-.03,y-.03),z,seed))
def bottle(far,which='bordeaux',cell='label1',glass=(.022,.040,.018),t=1500):
 def pick(m):
  if 'glass' in m:return ('flat',dict(cell='flat',tint=glass))
  if 'seal' in m:return ('cork',dict(cell='cork'))
  if 'wine_red' in m or 'wine_clear' in m or 'wine_light' in m:return None
  return cell
 m=scan('wine_bottles_01',t,pick,which);l,x,y,s=cells['flat'];w=(m.L==l)&(m.U[:,0]*S>=x)&(m.U[:,0]*S<x+s)&(m.U[:,1]*S>=y)&(m.U[:,1]*S<y+s);m.U[w]=[(x+32)/S,(y+100)/S]
 return turnery(m,7,9) if far else m
def tablecloth(far,L=2.30,W=1.85,edge=.625):
 # Linen over a table: flat on the boards with the folds it was ironed in, over the edge in one round, then hanging in
 # shallow waves that grow towards the hem. It has been pulled a little to one side.
 n,m=(14,11) if far else (46,34);u=np.linspace(0,1,n);v=np.linspace(0,1,m) if far else np.array(sorted(set(np.round(np.concatenate([np.linspace(0,1,17),(.5+np.array([-1,1])[:,None]*(edge+np.linspace(-.015,.04,5))/W).ravel()]),4))));m=len(v);G=np.zeros((m,n,3));r=.022;R=np.random.default_rng(6);ph=R.uniform(0,6,12)
 for j,b in enumerate(v):
  for i,a in enumerate(u):
   x=(a-.5)*L;y=(b-.5)*W+.030*math.sin(x*1.1+.4)+.035;side=1 if y>0 else -1;s_=abs(y)-(edge+.004);fold=.0022*(math.exp(-((x+.02)/.012)**2)+math.exp(-((abs(x)-.58)/.012)**2)-math.exp(-((y-.02)/.012)**2))
   top=.003+fold+.0012*math.sin(x*9+y*5+ph[0])+.0010*math.sin(x*17-y*13+ph[1])
   if s_<=0:G[j,i]=(x,y,top);continue
   q=min(s_/r,math.pi/2);out=r*math.sin(q);down=r*(1-math.cos(q))+max(0,s_-r*math.pi/2);t=min(1,down/.30);k=x+side*.3
   # Folds stand close where the cloth is held and wide at the hem; the corners fall in a cone.
   wave=t**.8*(.020*math.sin(k*13+ph[2+(side>0)]+.7*math.sin(k*3.1))+.012*math.sin(k*23+ph[4]+side)+.006*math.sin(k*41+ph[5]));corner=max(0,abs(x)-L/2+.22)/.22;wave+=t*corner**2*.055
   G[j,i]=(x-math.copysign(1,x)*t*corner**2*.03+t*.012*math.cos(k*13+ph[2]),side*(edge+.004+out+max(-.012*t,wave)+.018*t),top-down*(1-.03*math.sin(k*4)*t))
 o=skin(G,[[(a,b) for a in u] for b in v],'gingham',cloth=1);return o
def rug(far):
 # A rug on grass: it follows the tussocks, one corner has been turned back, a fringe at both ends.
 n,m=(9,7) if far else (30,22);w,d=1.75,1.35;R=np.random.default_rng(5);ph=R.uniform(0,6,8)
 G=np.zeros((m,n,3));x=np.linspace(-w/2,w/2,n);y=np.linspace(-d/2,d/2,m);X,Y=np.meshgrid(x,y);wave=.020*np.sin(X*7+Y*3+ph[0])+.016*np.sin(Y*11-X*4+ph[1])+.030*np.maximum(0,np.sin(X*3.1-Y*5.2+ph[2]))**4
 G[...,0]=X+.02*np.sin(Y*6);G[...,1]=Y+.02*np.sin(X*5+1);G[...,2]=.035+wave
 s=(X/w+Y/d-1.1);over=np.maximum(0,s);dirn=np.array([d,w])/math.hypot(w,d);L=over*w*d/math.hypot(w,d);r=.035;a=np.minimum(L/r,math.pi);out=np.where(L<math.pi*r,r*np.sin(a),-(L-math.pi*r));up=np.where(L<math.pi*r,r*(1-np.cos(a)),2*r-.012*np.minimum(1,(L-math.pi*r)*9))
 G[...,0]+=(out-L)*dirn[0]*(over>0);G[...,1]+=(out-L)*dirn[1]*(over>0);G[...,2]+=up*(over>0)
 U=[[(i/(n-1),j/(m-1)) for i in range(n)] for j in range(m)];o=skin(G,U,'plaid')
 if far:return o
 Q=random.Random(2)
 for e in(0,n-1):
  for j in range(m*3-2):
   k=j/3;j0=min(m-2,int(k));p=G[j0,e]*(1-(k-j0))+G[j0+1,e]*(k-j0);s_=1 if e else -1
   q=p+[s_*Q.uniform(.05,.075),Q.uniform(-.015,.015),-p[2]*.7];o.add(M([p+[0,-.006,0],p+[0,.006,0],q],[[0,0,1]]*3,[(.1,.5),(.12,.5),(.11,.52)],[[0,1,2]],'plaid',tint=(1.5,1.4,1.0)))
 return o
def parasol(far,R_=1.75,n=8,rim=2.42,top=3.12):
 # Canvas over ribs of ash: it hangs a little between them, its edge is drawn in, a short valance moves in the air.
 o=M();cu,cv=(3,3) if far else (10,8);Q=random.Random(4);vent=.20
 def on(i,f,s):
  a=(i+f)/n*tau;b=math.sin(math.pi*f);r=R_*s*(1-.052*b*s);z=top-(top-rim)*(s**1.12)-.075*b*s**1.4*(.8+.4*Q.random() if 0 else 1);k=math.cos(math.pi/n)/max(.8,math.cos((f-.5)*tau/n));return [r*k*math.cos(a)/math.cos(math.pi/n)*.98,r*k*math.sin(a)/math.cos(math.pi/n)*.98,z]
 for i in range(n):
  sv=np.linspace(vent*.7,1,cv);G=[[on(i,f,s) for f in np.linspace(0,1,cu)] for s in sv];U=[[(f,1-s) for f in np.linspace(0,1,cu)] for s in sv];o.add(skin(G,U,'canvas',cloth=1,dye=i%2))
  cap=[[np.array(on(i,f,s*vent))*[1.05,1.05,1]+[0,0,.075-.03*s] for f in np.linspace(0,1,cu)] for s in(.05,.5,1.12)];o.add(skin(cap,[[(f,1-s*.3) for f in np.linspace(0,1,cu)] for s in(0,.5,1)],'canvas',cloth=1,dye=(i+1)%2))
  # The valance.
  h=.17;V=[]
  for t in(0,.5,1) if not far else(0,1):
   row=[]
   for f in np.linspace(0,1,cu):p=np.array(on(i,f,1.0));a=(i+f)/n*tau;c=.018*math.sin(f*tau*1.5+i*2.1)*t+.012*t;p=p+[c*math.cos(a),c*math.sin(a),-h*t*(1+(.16*math.sin(math.pi*((f*3)%1)) if t==1 and not far else 0))];row.append(p)
   V.append(row)
  o.add(skin(V,[[(f,.12*(1-t)) for f in np.linspace(0,1,cu)] for t in np.linspace(0,1,len(V))],'canvas',cloth=1,dye=(i+1)%2))
  if not far:
   rib=[np.array(on(i,0,s))-[0,0,.014] for s in(.08,.4,.7,.985)];o.add(bar(rib,.016,.020,(0,0,1),tint=pale,c=.003,R=Q));o.add(bar([(.05*math.cos(i/n*tau),.05*math.sin(i/n*tau),rim-.30),np.array(on(i,0,.56))-[0,0,.03]],.014,.018,(0,0,1),tint=pale,c=.003,R=Q))
 m=6 if far else 12;o.add(turned([(.024,.0),(.024,1.2),(.024,2.0),(.022,top+.06)],m,cell='boards',u=(.02,.18),v=(0,1),tint=pale))
 if not far:
  o.add(turned([(.030,1.28),(.033,1.30),(.033,1.52),(.030,1.54)],m,u=iron,v=(.2,.4),tint=(.62,.48,.22)));o.add(turned([(.03,rim-.36),(.055,rim-.34),(.055,rim-.27),(.03,rim-.25)],m,cell='boards',u=(.22,.38),v=(0,.1),tint=pale))
 o.add(turned([(.012,top+.05),(.035,top+.09),(.042,top+.12),(.026,top+.155),(.012,top+.19),(.002,top+.20)],m,cell='boards',u=(.42,.58),v=(0,.1),tint=pale));o.add(turned([(.30,0),(.31,.02),(.31,.055),(.28,.075),(.06,.085),(.055,.26),(.03,.27)],10 if far else 26,u=satin,v=(.2,.6),tint=(.075,.080,.075)));return o
def plate(far,k='plate_large_circular_03',t=240):m=scan('tea_set_01',t,'tea',k);return turnery(m,9,3,.5) if far else m
def rolls(far):
 p=plate(far).at(size=1.35);o=M().add(p);c=scan('croissant',40 if far else 300,'croissant')
 for x,y,z,a,tp in((-.04,-.035,.022,.3,0),(.045,-.02,.022,1.9,0),(.0,.055,.022,2.9,0),(.005,.0,.066,1.1,.15)):o.add(c.at(x,y,z,a,.92,tp))
 return o
def woven(w,d,far):
 # A flat lid of split willow: rods go over and under the stakes, a plait runs round the edge.
 brown=(.155,.100,.058);R=random.Random(9)
 if far:
  g=lambda n,a:np.linspace(-a/2,a/2,n);G=[[(x,y,0) for x in g(5,w)] for y in g(4,d)];U=[[(.02+.24*i,.02+.32*j) for i in range(5)] for j in range(4)];o=skin(G,U,'weave');u=skin([[(x,y,-.02) for x in g(5,w)[::-1]] for y in g(4,d)],U,'weave');return o.add(u)
 o=M();n=int(d/.021);st=7
 for i in range(st+1):x=-w/2+w*i/st;o.add(tube([(x,-d/2,0),(x,0,.002),(x,d/2,0)],.0052,5,'boards',(.05,.1),(0,.6),tint=brown))
 for j in range(n):
  y=-d/2+d*(j+.5)/n;v=R.uniform(.75,1.35);p=[(-w/2+w*i/(st*2),y+R.uniform(-.0012,.0012),.0105*math.cos(i*math.pi/2+(j%2)*math.pi)) for i in range(st*2+1)];o.add(tube(p,0.0104,4,'boards',(.24+.02*(j%4),.30+.02*(j%4)),(0,.9),tint=tuple(c*v for c in brown)))
 for a,b in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))):
  A=np.array([a[0]*w/2,a[1]*d/2,0]);B=np.array([b[0]*w/2,b[1]*d/2,0]);L=np.linalg.norm(B-A);m=int(L/.040);dn=(B-A)/L;s_=np.cross(dn,(0,0,1))
  for q in range(3):o.add(tube([A+(B-A)*t/m+(s_*math.cos(t*1.45+q*2.094)+np.array([0,0,1])*math.sin(t*1.45+q*2.094))*.0105 for t in range(m+1)],.0088,4,'boards',(.62,.68),(0,.9),tint=tuple(c*(.85+.2*q) for c in brown)))
 return o
def hamper(far):
 # A hamper with its lid thrown back: linen inside, two necks, rolls.
 b=basket(far,3300);h=1.72;o=b.at(scale=(1.55,1.45,h));q=o.P;x,y,z=q[:,0].max(),q[:,1].max(),q[:,2].max();lid=woven(2*x+.02,2*y+.02,far).at(y=y+.01).at(tip=1.86).at(y=y+.015,z=z+.005);o.add(lid)
 for e in(-1,1):o.add(bar([(e*x*.6,y-.03,z+.012),(e*x*.6,y+.02,z+.02),(e*x*.6,y-.03,z+.11)],.028,.005,(0,1,0),cell='flat',tint=(.16,.07,.03),c=.001))
 n=5 if far else 16;R=np.random.default_rng(3);gx=np.linspace(-1,1,n);G=[]
 for a in gx:
  r=[]
  for c in gx:e=max(abs(a),abs(c));r.append([c*(x-.02)*(1+.10*max(0,e-.86)/.14),a*(y-.02)*(1+.10*max(0,e-.86)/.14),z-.055+.075*max(0,(e-.55)/.45)**1.5-.09*max(0,(e-.93)/.07)+.018*math.sin(c*9+a*4)*(1-e*.6)+.012*math.sin(a*13-c*5)])
  G.append(r)
 o.add(skin(G,[[(.2+.12*c,.3+.16*a) for c in gx] for a in gx],'gingham',cloth=1));w=bottle(far).at(tip=1.25,turn=.6);o.add(w.at(-.17,-.02,z-.03));o.add(bottle(far,'alsace','label2',(.10,.12,.03)).at(tip=1.32,turn=.35).at(-.05,-.05,z-.03));c=scan('croissant',40 if far else 300,'croissant')
 for i,(u,v,a) in enumerate(((.14,-.07,.4),(.17,.05,1.3),(.07,.07,2.6))):o.add(c.at(u,v,z-.04,a,.95))
 k,r=fruits('apples',far,60 if far else 180);[o.add(k[0].at(u,v,z-.015,a,tip=.4)) for u,v,a in((.02,.10,1),(.09,-.02,2),(-.12,.11,3))];return o
def shut(far):
 # The same hamper with its lid down, two straps with their buckles, a handle: goods for a stack, so its weave is a picture with relief.
 o=M();x,y,h,e=.325,.235,.355,.030
 def ring(f,z,c=.03):
  a,b=x*f,y*f;return [(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c),(-a,-b+c),(-a+c,-b)],z
 # Each side for itself: the picture begins anew at every corner.
 def sides(rows,v):
  g=ring(1,0)[0]
  for i in range(8):
   n=2 if far or i%2 else 5;G=[];U=[]
   for (f,z),w in zip(rows,v):
    a,b=np.array(ring(f,z)[0][i]),np.array(ring(f,z)[0][i+1]);L=np.linalg.norm(b-a);G.append([[*(a+(b-a)*t),z+(.004*math.sin(t*9+i+z*30))] for t in np.linspace(0,1,n)]);U.append([(.02+.13*i%.3+t*L/.60*.98 if L<.4 else t*.98+.01,w) for t in np.linspace(0,1,n)])
   o.add(fix2(skin(G,U,'weave')))
 def fix2(m):
  c=m.P.mean(0);d=(m.N*np.array([c[0],c[1],0])).sum()
  if d<0:m.N=-m.N
  return m
 z=h*.70;sides([(.90,0),(.955,z*.5),(.985,z)],[.02,.22,.43]);sides([(1.02,z+.004),(1.03,h-e*.6),(1.0,h-.004)],[.50,.66,.72])
 g=lambda n,a:np.linspace(-a,a,n);G=[[(a,b,h+.006-(.012*((a/x)**4+(b/y)**4))) for a in g(3 if far else 7,x*.995)] for b in g(3 if far else 5,y*.995)];m=skin(G,[[(.01+.98*(a/x*.5+.5),.10+.72*(b/y*.5+.5)) for a in g(len(G[0]),x)] for b in g(len(G),y)],'weave');m.N*=np.sign(m.N[:,2:3]);o.add(m)
 if far:return o
 brown=(.155,.100,.058)
 for f,zz,q in((1.0,z-.002,.0095),(1.035,z+.012,.0085),(1.02,h-.003,.011),(.915,.008,.010)):
  l=ring(f,zz,.035)[0];o.add(tube([(p[0],p[1],zz+.002*math.sin(i*3)) for i,p in enumerate(l)],q,5,'boards',(.62,.70),(0,.9),tint=brown))
 for e_ in(-.55,.55):
  o.add(bar([(e_*x,-y*.98-.006,h*.30),(e_*x,-y*1.02-.010,h*.66),(e_*x,-y*1.04-.012,h-.02),(e_*x,-y+.02,h+.012),(e_*x,-y+.17,h+.010)],.030,.006,(0,-.3,1),cell='flat',tint=(.17,.075,.030),c=.0015))
  o.add(tube([(e_*x+.022*math.cos(t),-y*1.02-.016,h*.56+.018*math.sin(t)) for t in np.linspace(0,tau,8)],.0035,4,'flat',iron,(.2,.4),tint=(.66,.52,.25)))
 o.add(tube([(.09*math.cos(t),-y-.004-.042*math.sin(t),h*.50-.03*math.sin(t)) for t in np.linspace(0,math.pi,8)],.008,5,'boards',(.62,.68),tint=brown));return o
def stump_axe(far):
 s=scan('tree_stump_01',220 if far else 1900,'stump');return s.at(size=.62)
def simple(name,near,far_,cell,only=None,**k):return lambda far:scan(name,far_ if far else near,cell,only).at(**k)
def goods(far):return scan('wooden_lantern_01',180 if far else 1700,lambda m:('flat',dict(cell='flat',tint=(.05,.055,.055))) if 'glass' in m else 'lantern')
things={
 'table':lambda far:scan('wooden_picnic_table',300 if far else 2600,lambda m:'table' if m.endswith('_table_table') else 'table2'),
 'stool':simple('folding_wooden_stool',850,150,'stool'),'cask':lambda far:(coopered if far else headed)(scan('wine_barrel_01',2000,'cask')),'cask-lying':lambda far:(coopered if far else headed)(scan('wine_barrel_01',2000,'cask')).at(z=-.4355).at(tip=math.pi/2,turn=math.pi/2),
 'churn':turned_far('metal_jug',1300,'churn',n=12,k=11,size=2.1),'pail':turned_far('wooden_bucket_01',1300,'pail',k=4,deep=.7),'tub':turned_far('wooden_bucket_02',1500,'tub',n=12,k=5,deep=.7),'chest':simple('wooden_crate_01',1300,140,'chest','_01_lid|_01_latch|wooden_crate_01'),
 'can':simple('watering_can_metal_01',1200,170,'can',size=1.5),'pannier':simple('wicker_basket_02',2200,320,'pannier',size=2.),'basket':lambda far:basket(far).at(scale=(1.25,1.25,1.75)),'lantern':goods,'steps':simple('wooden_ladder',1700,220,'ladder'),
 'stump':stump_axe,'axe':simple('wooden_axe',900,80,'axe',size=1.25),'fallen':simple('dead_tree_trunk_02',2800,320,'fallen'),'boulder':simple('boulder_01',1900,220,'boulder'),'pot':turned_far('planter_pot_clay',700,'pot',k=6,deep=.3,size=1.6),'vase':turned_far('antique_ceramic_vase_01',1100,'vase',k=9,deep=.1),
 'crate':lambda far:crate(.58,.38,.26,1,far),'crate-apples':lambda far:crated('apples',2,40,far),'crate-lemons':lambda far:crated('lemons',3,58,far),'crate-pears':lambda far:crated('pears',4,44,far),'crate-pomegranates':lambda far:crated('pomegranates',5,26,far),
 'basket-apples':lambda far:basketed('apples',6,24,far),'basket-lemons':lambda far:basketed('lemons',7,36,far),'basket-pears':lambda far:basketed('pears',8,26,far),'basket-pomegranates':lambda far:basketed('pomegranates',9,17,far),
 'parasol':parasol,'cloth':tablecloth,'rug':rug,'hamper':hamper,'hamper-shut':shut,'plate':lambda far:plate(far).at(size=1.35),'cup':lambda far:join(plate(far,'saucer_circular_04',150),scan('tea_set_01',40 if far else 400,'tea','cup_small_01').at(z=.012)),'teapot':lambda far:(lambda m:turnery(m,9,7) if far else m)(scan('tea_set_01',900,'tea','teapot')),'rolls':rolls,
 'jug':turned_far('jug_01',700,'jug',n=8,k=7,deep=.2,size=1.15),'bottle':bottle,'bottle-white':lambda far:bottle(far,'alsace','label2',(.13,.15,.035)),'goblet':turned_far('brass_goblets',420,'goblet','goblet_01',n=7,k=7,deep=.2,dull=np.array([.50,.40,.24]),size=.72),
 'apple':single('food_apple_01','apple',240,size=.86),'lemon':lambda far:single('lemon','lemon',220,size=.95,roll=1.45)(far).ground(),'bananas':lambda far:scan('bananas',220 if far else 1100,'banana','bunch').at(roll=1.4).ground()}
# —— Out ——
def write():
 J={};B=[];I=[];nv=ni=0
 for name,f in things.items():
  if ONLY and name not in ONLY:continue
  both=[];size=0
  for far in(False,True):
   m=f(far)
   if m is None:continue
   lo=m.P[:,2].min();reach=float(np.clip(np.linalg.norm(m.P.max(0)-m.P.min(0))*.45,.06,.7));shade(m,reach);k=m.A[m.F].max(1)>.06;m.F=m.F[k] if k.any() else m.F;both.append(m);size=max(size,np.abs(m.P).max())
  row=[]
  for m in both:
   n=len(m.P);a=np.zeros(n,dtype=[('p','<i2',3),('n','i1',3),('k','u1'),('u','<u2',2),('c','u1',4)]);P=m.P[:,[0,2,1]]*[1,1,-1]/size;N=m.N[:,[0,2,1]]*[1,1,-1]
   a['p'][:,:3]=np.clip(np.round(P*32767),-32767,32767);a['n'][:,:3]=np.round(np.clip(N,-1,1)*127);a['u']=np.round(np.clip(m.U,0,1)*65535);a['c'][:,:3]=np.clip(np.round(np.sqrt(np.clip(m.C,0,4)/4)*255),0,255);a['c'][:,3]=np.round(np.clip(m.A,0,1)*255);a['k']=m.L+16*(m.D>.5)+32*(m.H>.5)
   # Corners that say the same are one corner.
   q,inv=np.unique(a,return_inverse=True);F=inv.reshape(-1)[m.F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];B.append(q.tobytes());I.append(F.astype('<u2').tobytes());row.append([nv,len(q),ni,F.size]);nv+=len(q);ni+=F.size
  P=both[0].P;J[name]=dict(size=round(float(size),5),box=[[round(float(v),3) for v in (P[:,0].min(),P[:,2].min(),-P[:,1].max())],[round(float(v),3) for v in (P[:,0].max(),P[:,2].max(),-P[:,1].min())]],near=row[0],far=row[1]);print(name,row[0][3]//3,row[1][3]//3,row[0][1],J[name]['box'],flush=True)
 os.makedirs(OUT,exist_ok=True);blob=b''.join(B)
 open(OUT+'/shapes.bin','wb').write(blob+b''.join(I));json.dump(dict(corners=nv,things=J),open(OUT+'/shapes.json','w'),separators=(',',':'))
def pictures():
 sheets();W=np.zeros((S*((LAYERS+3)//4),S*4,4),np.float32)
 for f,a in(('sheet',colour),('sheet-n',relief)):
  for i in range(LAYERS):W[i//4*S:i//4*S+S,i%4*S:i%4*S+S]=a[i]
  im=Image.fromarray(np.uint8(np.clip(W,0,1)*255+.5))
  # The scans are of 1024 a side, their relief says the same at half of it.
  if f=='sheet-n':im=Image.merge('RGBA',[c.resize((im.width//2,im.height//2),Image.BOX) for c in im.split()])
  im.save(f'{OUT}/{f}.webp',quality=82 if f=='sheet' else 90,alpha_quality=80,method=4,exact=True);print(f,os.path.getsize(f'{OUT}/{f}.webp'))
pictures()
write()
