import re,numpy as np
TICK=46186158000
def load(path):
    t=open(path,'rb').read().decode('latin1');body,takes=t.split('\nTakes:',1)
    names=[];T={};R={};P={};props={}
    parts=re.split(r'\n\tModel: "Model::',body)
    for p in parts[1:]:
        m=re.match(r'([^"]+)", "([^"]+)"',p)
        if m.group(2)!='Limb':continue
        n=m.group(1);names.append(n)
        def g(k):
            q=re.search(r'Property: "%s", "[^"]*", "[^"]*",\s*([-\d.e, ]+)'%k,p);return np.array([float(x) for x in q.group(1).split(',')]) if q else None
        T[n]=g('Lcl Translation');R[n]=g('Lcl Rotation');P[n]=(g('PreRotation'),g('RotationOrder'),g('Lcl Scaling'))
    par={a:b for a,b in re.findall(r'Connect: "OO", "Model::([^"]+)", "Model::([^"]+)"',body)}
    A={}
    for p in re.split(r'\n\t\tModel: "Model::',takes)[1:]:
        n=p[:p.index('"')]
        if n not in T:continue
        for ch in 'TR':
            i=p.find('Channel: "%s" {'%ch)
            if i<0:continue
            q=p[i:];cs=[]
            for a in 'XYZ':
                j=q.index('Channel: "%s" {'%a);r=q[j:];e=r.index('}');r=r[:e];k=r.find('Key: ')
                d=float(re.search(r'Default: ([-\d.e]+)',r).group(1))
                v=[(int(x),float(y)) for x,y in re.findall(r'(-?\d+),([-\d.e]+),L',r[k:])] if k>=0 else []
                cs.append((d,v))
            A[n,ch]=cs
    return names,par,T,R,P,A
def euler(e):
    e=np.radians(e);cx,cy,cz=np.cos(e).T;sx,sy,sz=np.sin(e).T
    M=np.empty(e.shape[:-1]+(3,3))
    M[...,0,0]=cy*cz;M[...,0,1]=sx*sy*cz-cx*sz;M[...,0,2]=cx*sy*cz+sx*sz
    M[...,1,0]=cy*sz;M[...,1,1]=sx*sy*sz+cx*cz;M[...,1,2]=cx*sy*sz-sx*cz
    M[...,2,0]=-sy;M[...,2,1]=sx*cy;M[...,2,2]=cx*cy
    return M
def world(path):
    names,par,T,R,P,A=load(path);times=sorted({x for cs in A.values() for _,v in cs for x,_ in v})or[0];ts=np.array(times)
    def track(n,ch):
        cs=A.get((n,ch));base=(T if ch=='T' else R)[n]
        if cs is None:return np.tile(base,(len(ts),1))
        return np.stack([np.interp(ts,[a for a,_ in v],[b for _,b in v]) if v else np.full(len(ts),d) for d,v in cs],1)
    W={};pos=[];
    order=[n for n in names]
    def solve(n):
        if n in W:return W[n]
        t=track(n,'T');r=euler(track(n,'R'))
        if P[n][0] is not None and np.abs(P[n][0]).max()>1e-6:r=euler(P[n][0])@r
        p=par.get(n)
        if p in T:
            M,o=solve(p);W[n]=(M@r,o+np.einsum('fij,fj->fi',M,t))
        else:W[n]=(r,t)
        return W[n]
    for n in names:solve(n)
    return names,{n:par.get(n) for n in names},ts/TICK,W
if __name__=='__main__':
    import sys
    names,par,ts,W=world(sys.argv[1]);print(len(ts),ts[-1]);
    for n in names[:14]+names[-8:]:print(n,par[n],W[n][1][0].round(1))
