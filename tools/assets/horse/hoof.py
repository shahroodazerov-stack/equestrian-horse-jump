"""python3 hoof.py BODY.glb OUT.glb [LITE.glb LITE-OUT.glb]          after flesh.py, before deep.py
python3 hoof.py irons BODY.glb TACK.glb OUT.glb                  once, for the irons in tack.glb
Four hooves after photographs (bay-profile-b, dark-bay-forelegs, chestnut hoof, black hooves with irons).

The sculpt had one bell from the fetlock down to the ground: 16 cm long, 13.7 broad, the toe a point, the heel upright,
no edge where the hair ends. At the canter that is a claw. A living forefoot is as long as it is broad, a cut cone: the wall
of the toe is one straight line of 9 cm at 52 degrees (behind 54) and the pastern goes on in it, the heel leans forward as the toe does, so
that its bulbs hang back over the end of the iron, and a soft ring of skin stands over the edge of the horn.

SIDE says where toe and heel are at every height on the standing horse, HALF how far the foot reaches to either side.
Below the hairline each point of the wall goes to the clean cone, above it the leg keeps its own form between new borders.
Heights stay, and so do the toe on the ground (web/hoof.ts turns about it), the order of the points, weights and texture."""
import json,os,struct,sys,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bound
from bound import unit
ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(v,float)-a)/(b-a),0,1))
FLOOR=.0085
# Where the hair ends, the same line as in web/hide.ts, web/horse/coat-fur.ts and rig-bend.ts.
CENTRE=(-.710,.699)
hairline=lambda x,fore:.0725+.40*(x-CENTRE[fore])
# Height, toe, heel; and at which height it all goes over into the leg as it was.
SIDE=[
 [(.0085,-.6290,-.7760),(.0200,-.6365,-.7810),(.0350,-.6475,-.7895),(.0480,-.6568,-.7930),(.0600,-.6654,-.7900),(.0720,-.6740,-.7848),(.0840,-.6812,-.7822),(.0950,-.6885,-.7850),(.1070,-.6985,-.7950),(.1200,-.7085,-.8150),(.1300,-.7150,-.8330),(.1380,-.7190,-.8450),(.1500,-.7220,-.8492),(.1650,-.7248,-.8475)],
 [(.0085,.7745,.6350),(.0200,.7665,.6285),(.0350,.7550,.6180),(.0480,.7450,.6130),(.0600,.7358,.6150),(.0720,.7266,.6215),(.0820,.7200,.6250),(.0910,.7145,.6240),(.1050,.7035,.6150),(.1200,.6912,.6010),(.1350,.6785,.5815),(.1450,.6712,.5665),(.1550,.6672,.5565),(.1650,.6655,.5552)]]
# Height, middle across, half the breadth. Behind only as far as the bulbs.
HALF=[[(.0085,.1715,.0655),(.0350,.1725,.0600),(.0600,.1740,.0555),(.0800,.1746,.0510),(.0950,.1690,.0465),(.1100,.1600,.0463)],
      [(.0085,.1662,.0670),(.0350,.1668,.0615),(.0600,.1676,.0567),(.0800,.1680,.0527),(.0900,.1678,.0478),(.1050,.1672,.0402),(.1200,.1668,.0352),(.1350,.1666,.0336),(.1450,.1662,.0342),(.1550,.1657,.0362)]]
# Between bone and tendon runs a groove, from under knee and hock to the fetlock: a cannon is a bone and a cord behind it, no sleeve.
# From and to which height, where between heel and toe side, how much of the breadth it takes, how wide it is; and the bone a little leaner.
CANNON=[((.225,.275,.480,.560),.350,.25,.150,.06),((.225,.265,.455,.520),.335,.28,.150,.10)]
def line(rows,k):
    from scipy.interpolate import PchipInterpolator
    a=np.array(rows);f=PchipInterpolator(a[:,0],a[:,k]);lo,hi=a[0,0],a[-1,0];return lambda y:f(np.clip(y,lo,hi))
class Hoof:
    """One left foot: measures what is there, and says where any point near it goes."""
    def __init__(s,b,fore):
        import trimesh
        s.fore=fore;h=b.half;s.ray=trimesh.ray.ray_pyembree.RayMeshIntersector(trimesh.Trimesh(b.p[:h],b.left,process=False))
        s.toe,s.heel=(line(SIDE[fore],k) for k in (1,2));s.mid,s.half=(line(HALF[fore],k) for k in (1,2));s.top=SIDE[fore][-1][0];s.wide=HALF[fore][-1][0]
        t=b.p[b.left];t=t[((t[:,:,0]>-.1)==bool(fore)).all(1)&(t[:,:,1].min(1)<.22)];r=np.random.default_rng(5).dirichlet((1,1,1),48);q=np.einsum('kc,ncj->nkj',r,t).reshape(-1,3);q=np.vstack([q,t.reshape(-1,3)])
        t=b.p[b.left];t=t[((t[:,:,0]>-.1)==bool(fore)).all(1)&(t[:,:,1].min(1)>.19)&(t[:,:,1].max(1)<.60)&(np.abs(t[:,:,2]).min(1)>.03)];g=np.einsum('kc,ncj->nkj',r,t).reshape(-1,3);s.Y=np.arange(.20,.575,.005)
        s.E=np.array([[c(g[np.abs(g[:,1]-y)<.004][:,k]) for c,k in ((np.max,0),(np.min,0),(np.min,2),(np.max,2))] for y in s.Y])
        s.y=np.arange(.0085,.186,.002);e=np.array([[f(q[np.abs(q[:,1]-y)<.0016][:,c]) for f,c in ((np.max,0),(np.min,0),(np.min,2),(np.max,2))] for y in s.y])
        from scipy.ndimage import gaussian_filter1d
        s.e=gaussian_filter1d(e,1.2,axis=0,mode='nearest');s.E=gaussian_filter1d(s.E,1.5,axis=0,mode='nearest')
    def cannon(s,p):
        (a,b,c,d),u0,deep,wide,lean=CANNON[s.fore];q=p.copy();y=p[:,1];on=ease(a,b,y)*ease(d,c,y)*(np.abs(p[:,0]-(.61 if s.fore else -.83))<.11)*(p[:,2]<-.03);f,r,o,i=(np.interp(y,s.Y,s.E[:,k]) for k in range(4))
        u=(p[:,0]-r)/(f-r);m=(o+i)/2;q[:,2]=m+(p[:,2]-m)*(1-on*(deep*np.exp(-((u-u0)/wide)**2)+lean*ease(.35,.6,u)));return q
    def __call__(s,p):
        x,y,z=p.T;at=lambda k:np.interp(y,s.y,s.e[:,k]);f0,b0,o0,i0=(at(k) for k in range(4))
        # Above the horn: the same place between toe and heel, inside and outside. The change dies out into the leg.
        q=p.copy();die=ease(s.top+.012,s.top-.004,y);f1,b1=s.toe(y),s.heel(y);u=(x-b0)/(f0-b0);q[:,0]+=(b1+u*(f1-b1)-x)*die
        m0,h0=(o0+i0)/2,(i0-o0)/2;w=ease(s.wide+.006,s.wide-.022,y);q[:,2]+=((z-m0)/h0*s.half(y)-s.mid(y)-z)*w
        # The horn: a cone with a round toe and square heels about its own middle. What lies on the wall goes to it, the sole keeps its share.
        cx=b1+.44*(f1-b1);cz=-s.mid(y);old=b0+.44*(f0-b0);d=np.c_[x-old,np.zeros(len(x)),z-m0];r=np.linalg.norm(d,axis=1);d=np.where((r>1e-5)[:,None],d/np.maximum(r,1e-5)[:,None],(1.,0,0))
        o=np.c_[old,np.maximum(y,FLOOR+.0006),m0];hit,ray,_=s.ray.intersects_location(o,d,multiple_hits=True);far=np.linalg.norm(hit-o[ray],axis=1);r0=np.zeros(len(x));ok=far<.12;np.maximum.at(r0,ray[ok],far[ok]) # the outermost skin: the hollow of the sole comes before it
        r0=np.where(r0>1e-3,r0,np.maximum(r,1e-3))
        share=np.where(r>1e-5,np.minimum(r/r0,1),0);share=np.where(share>.955,1,share);c,sn=d[:,0],d[:,2];long=np.where(c>0,f1-cx,cx-b1);n=np.where(c>0,2.12,2.35);R=((np.abs(c)/long)**n+(np.abs(sn)/s.half(y))**n)**(-1/n)
        # Two bulbs and the cleft between them, over the frog.
        a=sn*R;R=R-.0090*np.exp(-(a/.0075)**2)*ease(-.55,-.9,c)*ease(.010,.030,y)*ease(.092,.060,y)
        cone=np.c_[cx+c*R*share,y,cz+sn*R*share];hair=y-hairline(cone[:,0],s.fore);k=ease(.020,-.001,hair)[:,None];o=q*(1-k)+cone*k
        # Its lowest edge is even, or it is ragged above the iron.
        rim=(share==1)&(y<.0155);o[rim,1]=np.where(y[rim]<.0118,FLOOR,y[rim])
        # The ring of skin over the horn, a finger wide and soft, thicker over the heels.
        h=o[:,1]-hairline(o[:,0],s.fore);ring=.0024*np.exp(-((h-.0100)/.0105)**2)*ease(-.005,.005,h)*(y<.13);way=np.c_[o[:,0]-cx,np.zeros(len(x)),o[:,2]-cz];o+=unit(way)*ring[:,None]
        return o,share,h
def faces(p,f,n):
    a,b,c=(p[f[:,k]] for k in range(3));w=np.cross(b-a,c-a);key,of=np.unique(np.round(p,6),axis=0,return_inverse=True);of=of.ravel();o=np.zeros((len(key),3))
    for k in range(3):np.add.at(o,of[f[:,k]],w)
    return unit(o)[of]
def even(q,p,f,H,where=None,most=14):
    """What the two ways of moving leave between them, a crease behind the pastern, is evened out."""
    import scipy.sparse as sp
    key,of=np.unique(np.round(p,6),axis=0,return_inverse=True);of=of.ravel();o=np.zeros((len(key),3));o[of]=q;F=of[f];i=F[:,[0,1,2,1,2,0]].ravel();j=F[:,[1,2,0,0,1,2]].ravel();A=sp.csr_matrix((np.ones(len(i)),(i,j)),(len(key),)*2);A.data[:]=1;W=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    m=np.zeros(len(key));wide=[]
    for h in H:
        on=(key[:,1]<.18)&(np.abs(key[:,0]-CENTRE[h.fore])<.17);d=o[:,1]-hairline(o[:,0],h.fore);m=np.where(on,ease(.010,.020,d)*ease(.150,.115,o[:,1]),m)
    if where is not None:m=where(key)
    e=(m[i]>.3)&(m[j]>.3);wide=np.median(np.linalg.norm(o[i[e]]-o[j[e]],axis=1))
    for _ in range(int(np.clip(most*(.0075/wide)**2,2,most))):
        for l in (.55,-.565):o=o+(l*m)[:,None]*(W@o-o)
    return o[of]
def feet(b):return Hoof(b,0),Hoof(b,1)
def shaped(H,p,n,f):
    """New places and normals for points of either half. The wall leans as its cone does, right down to the iron."""
    q=p.copy();side=np.where(p[:,2]>0,-1.,1.);wall=np.zeros(len(p),bool)
    for h in H:
        on=(p[:,1]<.178)&(np.abs(p[:,0]-CENTRE[h.fore])<.17);l=p[on]*np.c_[np.ones(on.sum()),np.ones(on.sum()),side[on]];o,share,_=h(l);q[on]=o*np.c_[np.ones(on.sum()),np.ones(on.sum()),side[on]];i=np.where(on)[0];wall[i[(share==1)&(l[:,1]<.0155)]]=1
    q=even(q,p,f,H)
    for h in H:
        flip=np.c_[np.ones(len(q)),np.ones(len(q)),side];q=h.cannon(q*flip)*flip
    # The sculpt is rough down the back of the tendons, and a groove two points wide has teeth.
    q=even(q,p,f,H,lambda k:ease(.215,.250,k[:,1])*ease(.545,.500,k[:,1])*(np.abs(k[:,2])>.03),10)
    before,after=faces(p,f,n),faces(q,f,n);m=unit(n+after-before);low=ease(.110,.080,p[:,1])[:,None]*(np.abs(q-p).max(1)>1e-7)[:,None];m=unit(m*(1-low)+after*low)
    # On the lowest edge wall and sole share their points. There the light must take the wall.
    for h in H:
        j=np.where(wall&((p[:,0]>-.1)==bool(h.fore)))[0]
        if not len(j):continue
        l=q[j]*np.c_[np.ones(len(j)),np.ones(len(j)),side[j]];cx=h.heel(l[:,1])+.44*(h.toe(l[:,1])-h.heel(l[:,1]));cz=-h.mid(l[:,1]);d=l-np.c_[cx,l[:,1],cz];long=np.where(d[:,0]>0,h.toe(l[:,1])-cx,cx-h.heel(l[:,1]));g=np.c_[d[:,0]/long**2,np.zeros(len(j)),d[:,2]/h.half(l[:,1])**2];g=unit(g);g[:,1]=.20+np.where(g[:,0]>0,.50,.72)*g[:,0]*np.abs(g[:,0]);m[j]=unit(g)*np.c_[np.ones(len(j)),np.ones(len(j)),side[j]]
    return q,m
def main(src,out,H):
    raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(raw[20:20+size]);data=bytearray(raw[28+size:])
    if doc.get('extras',{}).get('hoof'):raise SystemExit('This body has its hooves already. Take the one before them.')
    q=doc['meshes'][0]['primitives'][0];at=q['attributes']
    def view(i,kind,c):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];assert not v.get('byteStride') or v['byteStride']==c*np.dtype(kind).itemsize;return a,np.ndarray((a['count'],c),kind,data,v.get('byteOffset',0)+a.get('byteOffset',0))
    of_=lambda k:{5126:'<f4',5122:'<i2'}[doc['accessors'][at[k]]['componentType']]
    pa,P=view(at['POSITION'],'<f4',3);_,N=view(at['NORMAL'],of_('NORMAL'),3);_,T=view(at['TANGENT'],of_('TANGENT'),4);_,I=view(q['indices'],{5125:'<u4',5123:'<u2'}[doc['accessors'][q['indices']]['componentType']],1)
    p=P.astype(float);n=unit(N.astype(float));new,M=shaped(H,p,n,I.astype(np.int64).reshape(-1,3));on=(np.linalg.norm(new-p,axis=1)>1e-6)|(np.abs(M-n).max(1)>1e-3)
    t=unit(T[:,:3].astype(float));t=unit(t-M*(t*M).sum(1)[:,None]);P[on]=new[on];N[on]=np.round(M[on]*32767) if N.dtype.kind=='i' else M[on];T[on,:3]=np.round(t[on]*32767) if T.dtype.kind=='i' else t[on]
    pa['min'],pa['max']=P.min(0).tolist(),P.max(0).tolist();doc.setdefault('extras',{})['hoof']=1
    print(os.path.basename(out),'points of the feet moved',int(on.sum()),'at most',round(1e3*np.linalg.norm(new-p,axis=1).max(),1),'mm')
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(data))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(data),0x4E4942)+bytes(data))
def irons(src,out,H):
    """The irons of tack.glb go with the feet: as long and as broad as the new ground, and each end of a nail on the new wall."""
    from scipy.sparse import csr_matrix
    from scipy.sparse.csgraph import connected_components
    raw=bytearray(open(src,'rb').read());size=struct.unpack('<I',raw[12:16])[0];doc=json.loads(bytes(raw[20:20+size]));start=28+size;done=0
    def view(i):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];k,full=bound.KIND[a['componentType']];c=bound.WIDE[a['type']];step=v.get('byteStride') or np.dtype(k).itemsize*c
        return np.ndarray((a['count'],c),k,raw,start+v.get('byteOffset',0)+a.get('byteOffset',0),(step,np.dtype(k).itemsize)),(full if a.get('normalized') else 1.)
    for node in doc['nodes']:
        if 'mesh' not in node:continue
        s,t=np.array(node.get('scale',[1,1,1])),np.array(node.get('translation',[0,0,0]))
        for q in doc['meshes'][node['mesh']]['primitives']:
            if doc['materials'][q['material']].get('name')!='metal':continue
            P,full=view(q['attributes']['POSITION']);p=P/full*s+t;I=view(q['indices'])[0].reshape(-1,3).astype(int);_,of=np.unique(np.round(p,5),axis=0,return_inverse=True);of=of.ravel();F=of[I];k=of.max()+1
            _,part=connected_components(csr_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(k,k)),False);part=part[of]
            for h in H:
                for side in (-1,1):
                    on=(p[:,1]<.05)&((p[:,0]>0)==bool(h.fore))&(p[:,2]*side>0);l=p[on]*[1,1,-side];o=l.copy();flat=l[:,1]<.0098;x0,x1=l[flat,0].min(),l[flat,0].max();z0,z1=l[flat,2].min(),l[flat,2].max()
                    # The toe of the iron stands 3 mm inside the wall, as web/hoof.ts has it. The heel end stands 3 mm behind the horn, the branches a hair inside of it.
                    b1,b2,half,mid=float(h.heel(FLOOR))-.0030,float(h.toe(FLOOR))-.0032,float(h.half(FLOOR))-.0006,-float(h.mid(FLOOR));name=part[on]
                    for c in np.unique(name):
                        m=name==c
                        if l[m,1].mean()<.014:o[m,0]=b1+(l[m,0]-x0)/(x1-x0)*(b2-b1);o[m,2]=mid+(l[m,2]-(z0+z1)/2)*half/((z1-z0)/2)
                        else:
                            a=l[m].mean(0);cx=float(h.heel(a[1])+.44*(h.toe(a[1])-h.heel(a[1])));u=(a[0]-x0)/(x1-x0);X=b1+u*(b2-b1);w=np.sign(a[2]-(z0+z1)/2);c_=(X-cx)/(float(h.toe(a[1]))-cx if X>cx else cx-float(h.heel(a[1])));Z=-float(h.mid(a[1]))+w*(float(h.half(a[1]))*max(0,1-abs(c_)**2.12)**(1/2.12)+.0004);o[m]=l[m]-a+[X,a[1],Z]
                    p[on]=o*[1,1,-side];done+=1
            P[:]=np.round((p-t)/s*full).astype(P.dtype) if P.dtype.kind!='f' else (p-t)/s
    print(done,'irons');open(out,'wb').write(raw)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='irons':irons(a[2],a[3],feet(bound.load(a[1])));sys.exit()
    H=feet(bound.load(a[0]));main(a[0],a[1],H)
    if len(a)>3:main(a[2],a[3],H)
