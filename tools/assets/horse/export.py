"""python3 export.py WORK OUT
Unwrap the fitted half, lay the hair, mirror it and write the skinned GLB.
The two sides share one set of texture coordinates."""
import json,struct,sys,os,numpy as np,xatlas,pymeshlab
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from mend import mend
import body
from body import NAMES,ease,SRC
work,out=sys.argv[1:3]
JOINTS=['Spine','Loin','Pelvis','NeckRoot','Neck','Nape','Poll']
LEG=dict(H=['Hip','Upper','Stifle','Lower','Hock','Cannon','Fetlock','Foot'],F=['Blade','Upper','Elbow','Lower','Carpus','Cannon','Fetlock','Foot'])
for s in 'LR':
    for l in 'HF':JOINTS+=[s+l+k for k in LEG[l]]
JOINTS+=['Jaw','LEar','REar','LNostril','RNostril','LLid','RLid','LRibs','RRibs']
J={k:i for i,k in enumerate(JOINTS)}
def unit(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def normals(p,f):
    a,b,c=p[f[:,0]],p[f[:,1]],p[f[:,2]];n=np.zeros_like(p)
    fn=np.cross(b-a,c-a)
    for k,(u,v,w) in enumerate(((a,b,c),(b,c,a),(c,a,b))):
        ang=np.arccos(np.clip((unit(v-u)*unit(w-u)).sum(1),-1,1));np.add.at(n,f[:,k],unit(fn)*ang[:,None])
    return unit(n)
def split(W):
    """Pull the overlap of every pair of neighbours into a half joint."""
    n=len(W);R=np.zeros((n,len(JOINTS)));w={k:W[:,i].copy() for i,k in enumerate(NAMES)}
    def pair(a,b,name):
        m=w[a]+w[b];t=np.divide(w[b],m,out=np.zeros(n),where=m>1e-6);lo=ease(0,.5,t);hi=ease(.5,1,t)
        w[a]=m*(1-lo);w[b]=m*hi;R[:,J[name]]+=m*(lo-hi)
    pair('Spine','Pelvis','Loin');pair('Spine','Neck','NeckRoot');pair('Neck','Poll','Nape')
    pair('Pelvis','HUpper','LHHip');pair('HUpper','HLower','LHStifle');pair('HLower','HCannon','LHHock');pair('HCannon','HFoot','LHFetlock')
    pair('FUpper','FLower','LFElbow');pair('FLower','FCannon','LFCarpus');pair('FCannon','FFoot','LFFetlock')
    for k,v in w.items():R[:,J[k if k in J else 'LFBlade' if k=='Blade' else 'L'+k]]+=v
    return R
def local(p,R):
    """Small parts that move on their own: ears, lids, nostrils, chin, ribs."""
    x,y,z=p.T
    def take(name,k,frm):
        for f in frm:
            m=R[:,J[f]]*k;R[:,J[f]]-=m;R[:,J[name]]+=m
    b=np.array([2.372,2.212,-.094]);a=unit(np.array([.075,.140,-.032]));s=(p-b)@a;r=np.linalg.norm(p-b-s[:,None]*a,axis=1)
    take('LEar',ease(-.012,.034,s)*ease(.095,.070,r)*(z<-.02),['Poll','Nape'])
    # below the line of the lips
    c=np.array([2.640,1.700]);d=unit(np.array([.095,-.058]));u=(x-c[0])*d[0]+(y-c[1])*d[1];v=-(x-c[0])*d[1]+(y-c[1])*d[0]
    take('Jaw',ease(.002,-.012,v)*ease(-.30,-.02,u)*(x>2.3)*(y<1.95),['Poll'])
    s_,v,u=body.lids(p);take('LLid',ease(-.0165,-.004,s_)*(s_<.0006)*ease(-.002,.004,v)*(np.linalg.norm(p-body.EYE['at'],axis=1)<.05),['Poll'])
    d=np.linalg.norm((p-np.array([2.764,1.726,-.062]))/[.036,.042,.04],axis=1);take('LNostril',.9*ease(1.25,.35,d),['Poll'])
    d=np.sqrt(((x-1.15)/.42)**2+((y-1.30)/.27)**2);take('LRibs',.95*ease(1.15,.15,d)*ease(.03,.2,-z),['Spine'])
    return R
GUIDE=np.array([ # source position, direction the coat lies
 [2.55,2.06,-.02, .45,-.9,0],[2.66,1.90,-.02,.5,-.86,0],[2.76,1.75,-.02,.5,-.86,0],[2.48,2.16,-.02,-.55,.75,0],[2.38,2.23,-.02,-.95,.2,0],
 [2.45,2.08,-.13,-.7,-.7,0],[2.38,1.95,-.12,-.55,-.83,0],[2.52,1.86,-.09,.1,-1,0],[2.62,1.75,-.06,.35,-.93,0],[2.32,2.05,-.11,-.7,-.7,0],
 [2.41,2.26,-.12,.45,.88,-.1],[2.45,2.33,-.12,.45,.88,-.1],
 [2.15,2.12,-.05,-.55,-.8,-.2],[2.1,1.95,-.11,-.52,-.85,0],[2.0,1.75,-.13,-.5,-.86,0],[1.9,2.0,-.05,-.55,-.8,-.2],[1.75,1.85,-.08,-.6,-.78,-.1],[2.1,1.65,-.05,-.3,-.95,0],
 [1.9,1.45,-.25,-.42,-.9,0],[1.75,1.6,-.24,-.55,-.83,0],[1.98,1.25,-.15,-.1,-.98,-.1],[2.02,1.3,-.03,.1,-.95,-.3],[1.75,1.2,-.26,-.35,-.93,0],[1.9,1.08,-.08,-.3,-.95,0],
 [1.5,1.75,-.05,-.93,-.2,-.3],[1.2,1.71,-.04,-.97,-.1,-.2],[.8,1.75,-.04,-.97,0,-.2],[.45,1.72,-.05,-.9,-.35,-.2],
 [1.45,1.45,-.26,-.75,-.65,0],[1.2,1.4,-.33,-.82,-.57,0],[1.0,1.25,-.34,-.8,-.6,0],[1.3,1.1,-.25,-.93,-.35,.1],[1.1,1.0,-.12,-.95,-.05,.3],[1.45,1.0,-.1,-.95,-.05,.2],
 [.85,1.4,-.31,-.45,-.85,0],[.8,1.22,-.25,.1,-.95,0],[.65,1.55,-.28,-.65,-.75,0],[.45,1.5,-.27,-.55,-.83,0],[.27,1.4,-.17,-.2,-.98,0],[.55,1.25,-.3,-.25,-.96,0],[.4,1.1,-.25,-.1,-.99,0],[.6,1.05,-.22,-.3,-.95,0],
 [.47,.85,-.2,-.2,-.98,0],[.42,.6,-.17,.05,-1,0],[.45,.4,-.15,.15,-.98,0],[.5,.2,-.15,.3,-.95,0],[.57,.1,-.14,.4,-.9,0],
 [1.7,.95,-.22,-.15,-.98,0],[1.65,.75,-.2,-.12,-.99,0],[1.61,.55,-.18,-.1,-.99,0],[1.55,.35,-.15,-.1,-.99,0],[1.52,.2,-.15,.1,-.98,0],[1.57,.1,-.14,.4,-.9,0]])
def lay(p,n):
    g=GUIDE;d2=((p[:,None]-g[None,:,:3])**2).sum(2);w=1/(d2+.0025)**1.6;v=(w[...,None]*unit(g[:,3:])).sum(1)
    x,y,z=p.T
    # the whorl of the flank turns hair forward and up
    c=np.array([.80,1.27]);r=np.stack([x-c[0],y-c[1]],1);k=np.exp(-(r**2).sum(1)/.075**2)*(z<-.1);v[:,0]+=k*(.8*r[:,0]/.05-.7*r[:,1]/.05)*w.sum(1)*.7;v[:,1]+=k*(.8*r[:,1]/.05+.7*r[:,0]/.05)*w.sum(1)*.7
    # and the one between the eyes
    c=np.array([2.515,2.115]);s=(x-c[0])*.55-(y-c[1])*.83;k=np.exp(-((x-c[0])**2+(y-c[1])**2+z*z)/.06**2);v+=(k*w.sum(1))[:,None]*np.stack([.55*s/.03,-.83*s/.03,np.sign(z)*np.minimum(abs(z)/.02,1)*.8],1)
    v-=n*(v*n).sum(1)[:,None];return unit(v)
def save(path,at,idx):
    data=bytearray();views=[];acc=[]
    def put(a,typ,norm=False,target=34962):
        ct={'float32':5126,'uint8':5121,'uint16':5123,'int16':5122,'int8':5120,'uint32':5125}[str(a.dtype)];w=a.shape[1] if a.ndim>1 else 1
        assert w*a.dtype.itemsize%4==0 or target==34963
        raw=a.tobytes();views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(raw),target=target));data.extend(raw);data.extend(b'\0'*(-len(raw)%4))
        e=dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=typ)
        if norm:e['normalized']=True
        if typ=='VEC3' and len(acc)==0:e.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        acc.append(e);return len(acc)-1
    attrs={k:put(*v) for k,v in at.items()};i=put(idx,'SCALAR',False,34963)
    n=len(JOINTS)
    g=dict(extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],asset=dict(version='2.0',generator='Showjumper body fit'),scene=0,scenes=[dict(nodes=[0,1])],nodes=[dict(name='Thalia',mesh=0,skin=0),dict(name='Rig',children=list(range(2,n+2)))]+[dict(name=s) for s in JOINTS],
     skins=[dict(joints=list(range(2,n+2)),skeleton=1)],meshes=[dict(primitives=[dict(attributes=attrs,indices=i)])],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=acc)
    doc=json.dumps(g,separators=(',',':')).encode();doc+=b' '*(-len(doc)%4)
    open(path,'wb').write(struct.pack('<4s4I',b'glTF',2,len(doc)+len(data)+28,len(doc),0x4E4F534A)+doc+struct.pack('<II',len(data),0x004E4942)+bytes(data))
    print(path,at['POSITION'][0].shape[0],'vertices',len(idx)//3,'triangles',(len(doc)+len(data))//1024,'KB')
def pack(path,res):
    """One primitive for every material of the tack, on the same joints."""
    data=bytearray();views=[];acc=[];prims=[]
    def put(a,typ,norm=False,target=34962,span=False):
        ct={'float32':5126,'uint8':5121,'uint16':5123,'int16':5122,'int8':5120,'uint32':5125}[str(a.dtype)];raw=a.tobytes();views.append(dict(buffer=0,byteOffset=len(data),byteLength=len(raw),target=target));data.extend(raw);data.extend(b'\0'*(-len(raw)%4))
        e=dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=typ)
        if norm:e['normalized']=True
        if span:e.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        acc.append(e);return len(acc)-1
    for i,(k,d) in enumerate(res.items()):
        j=np.argsort(-d['w'],1)[:,:4];w=np.take_along_axis(d['w'],j,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1);j=np.where(w==0,0,j)
        at=dict(POSITION=put(d['p'].astype('f4'),'VEC3',span=True),NORMAL=put(np.c_[np.round(unit(d['n'])*127),np.zeros(len(d['n']))].astype('i1'),'VEC4',True),TEXCOORD_0=put(d['uv'].astype('f4'),'VEC2'),COLOR_0=put(np.round(np.clip(d['c'],0,1)*255).astype('u1'),'VEC4',True),JOINTS_0=put(j.astype('u1'),'VEC4'),WEIGHTS_0=put(w.astype('u1'),'VEC4',True))
        # Quarters of a metre along the edge, for the stitches, and 1 for elastic.
        if k=='leather':at['TEXCOORD_1']=put(np.round(np.clip(d['run']*[.25,1],0,1)*65535).astype('u2'),'VEC2',True)
        idx=d['f'].ravel();prims.append(dict(attributes=at,indices=put(idx.astype('u4' if len(d['p'])>65535 else 'u2'),'SCALAR',False,34963),material=i,extras=dict(part=k,base=int(d['base']),**({'pieces':d['pieces']} if any(r[0] for r in d.get('pieces',[])) else {}))))
    n=len(JOINTS);g=dict(extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],asset=dict(version='2.0',generator='Showjumper tack fit'),scene=0,scenes=[dict(nodes=[0,1])],nodes=[dict(name='Tack',mesh=0,skin=0),dict(name='TackRig',children=list(range(2,n+2)))]+[dict(name=s) for s in JOINTS],skins=[dict(joints=list(range(2,n+2)),skeleton=1)],materials=[dict(name=k) for k in res],meshes=[dict(primitives=prims)],buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=acc)
    # A four-wide normal is not a valid accessor. Store three bytes at a stride of four.
    for q in prims:
        a=acc[q['attributes']['NORMAL']];a['type']='VEC3';views[a['bufferView']]['byteStride']=4
    doc=json.dumps(g,separators=(',',':')).encode();doc+=b' '*(-len(doc)%4)
    open(path,'wb').write(struct.pack('<4s4I',b'glTF',2,len(doc)+len(data)+28,len(doc),0x4E4F534A)+doc+struct.pack('<II',len(data),0x004E4942)+bytes(data));print(path,(len(doc)+len(data))//1024,'KB')
def join(P,R):
    """Let both sides carry the midline alike, or the breast parts when one
    foreleg swings. The share fades out over a hand's width of the seam."""
    other=np.array([J[('R' if k[0]=='L' else 'L')+k[1:]] if k[0] in 'LR' and ('R' if k[0]=='L' else 'L')+k[1:] in J else i for i,k in enumerate(JOINTS)])
    x,y,z=P.T;z=abs(z);near=1-ease(0,1,z/np.where(x>0,.075,.035))
    near=np.where(z<2e-4,1,near*ease(.96,1.02,y))[:,None]
    return R*(1-.5*near)+R[:,other]*.5*near
def write(path,p,q,f,uv,W):
    """p source, q bind. Mirror, optimise the order, quantise."""
    n=normals(q,f);t0=lay(p,normals(p,f))
    # carry the lay through the fit by finite difference of the map
    e=.004;t=unit(body.place(p+t0*e,W)-body.place(p-t0*e,W));t=unit(t-n*(t*n).sum(1)[:,None])
    rim=abs(q[:,2])<1e-6;n[rim,2]=0;n=unit(n);t[rim,2]=0;t=unit(t-n*(t*n).sum(1)[:,None])
    R=local(p,split(W));M=np.array([1,1,-1.])
    R2=np.zeros_like(R)
    for k,i in J.items():R2[:,J['R'+k[1:]] if k[0]=='L' and 'R'+k[1:] in J else i]+=R[:,i]
    P=np.vstack([q,q*M]);N=np.vstack([n,n*M]);T=np.vstack([np.c_[t,np.ones(len(t))],np.c_[t*M,-np.ones(len(t))]]);UV=np.vstack([uv,uv]);RR=join(P,np.vstack([R,R2]));F=np.vstack([f,f[:,::-1]+len(q)])
    j=np.argsort(-RR,1)[:,:4];w=np.take_along_axis(RR,j,1);print('lost weight %.4f'%(1-w.sum(1)/RR.sum(1)).max());w/=w.sum(1,keepdims=True)
    w=np.round(w*65535).astype(int);w[:,0]+=65535-w.sum(1);j=np.where(w==0,0,j)
    import trimesh
    idx=F.astype(np.uint32).ravel() if len(P)>65535 else F.astype(np.uint16).ravel()
    save(path,dict(POSITION=(P.astype('f4'),'VEC3'),NORMAL=(np.c_[np.round(N*32767),np.zeros(len(N))].astype('i2')[:,:4],'VEC3',True) if False else (N.astype('f4'),'VEC3'),TANGENT=(np.round(T*32767).astype('i2'),'VEC4',True),
     TEXCOORD_0=(np.round(UV*65535).astype('u2'),'VEC2',True),JOINTS_0=(j.astype('u1'),'VEC4'),WEIGHTS_0=(w.astype('u2'),'VEC4',True)),idx)
if __name__=='__main__':
    os.chdir(work);d=np.load('body.npz');p,f,W,q=d['p'],d['f'],d['W'],d['q']
    if not os.path.exists('atlas.npz') or '--unwrap' in sys.argv:
        a=xatlas.Atlas();a.add_mesh(q.astype('f4'),f.astype('u4'));c=xatlas.ChartOptions();c.max_cost=8;c.max_iterations=4;c.normal_deviation_weight=1.2;c.roundness_weight=.02;c.straightness_weight=3;c.normal_seam_weight=1
        o=xatlas.PackOptions();o.resolution=2048;o.padding=6;o.bilinear=True;o.create_image=False;a.generate(c,o);m,i,uv=a[0];print('charts',a.chart_count,'fill',a.utilization,'verts',len(m),a.width,a.height)
        np.savez('atlas.npz',m=m,i=i.astype('i4'),uv=uv)
    d=np.load('atlas.npz');m,i,uv=d['m'],d['i'],d['uv']
    write(out+'/body.glb',p[m],q[m],i,uv,W[m])
    ms=pymeshlab.MeshSet();ms.add_mesh(pymeshlab.Mesh(vertex_matrix=q[m],face_matrix=i,v_tex_coords_matrix=uv))
    ms.compute_texcoord_transfer_vertex_to_wedge();ms.meshing_decimation_quadric_edge_collapse_with_texture(targetfacenum=10000,qualitythr=.4,extratcoordw=1.5,preserveboundary=True,boundaryweight=3,preservenormal=True,optimalplacement=True)
    ms.compute_texcoord_transfer_wedge_to_vertex();c=ms.current_mesh();r=c.vertex_matrix();g=c.face_matrix();u=c.vertex_tex_coord_matrix()
    from scipy.spatial import cKDTree
    k=cKDTree(q).query(r)[1];ql=r.copy();ql[abs(ql[:,2])<2e-3,2]=0
    write(out+'/body-lite.glb',p[k],ql,g,u,W[k]);mend(out+'/body-lite.glb')
    # Anchors that the game needs in the bind frame.
    T=body.transforms();head=lambda v:(np.array(v)@T['Poll'][0].T+T['Poll'][1])
    s=q[abs(p[:,2])<1e-6];r=p[abs(p[:,2])<1e-6];up=normals(q,f)[abs(p[:,2])<1e-6,1]>.2
    k=(r[:,0]>1.45)&(r[:,0]<2.36)&up;o=np.argsort(r[k,0]);cr=s[k][o];cx=np.linspace(cr[:,0].min(),cr[:,0].max(),16)
    k2=(r[:,0]>.36)&(r[:,0]<1.6)&up;o2=np.argsort(r[k2,0]);bk=s[k2][o2];bx=np.linspace(bk[:,0].min(),bk[:,0].max(),18)
    fit=dict(ear=head([2.385,2.205,-.095]),eye=head(body.EYE['at']-body.EYE['out']*(body.EYE['r']-.0004)),lid=head(np.r_[body.EYE['back'],-.12])-head(np.r_[body.EYE['front'],-.12]),gaze=body.EYE['out']@T['Poll'][0].T,globe=np.array(body.EYE['r']*.935),jaw=head([2.40,2.0,0]),nostril=head([2.764,1.726,-.062]),mouth=head([2.655,1.692,-.045]),bit=np.array([1.306,1.512,-.075]),dock=body.trunk(np.array([[.395,1.715,0.]]))[0],
     crest=np.c_[cx,np.interp(cx,cr[:,0],cr[:,1])],back=np.c_[bx,np.interp(bx,bk[:,0],bk[:,1])])
    ts='// Written by tools/assets/horse/export.py from the fitted body.\nexport const fit='+json.dumps({k:np.round(v,4).tolist() for k,v in fit.items()})+'\n'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../web/fit.ts'),'w').write(ts);print(ts)
