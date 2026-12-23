"""python3 tools/assets/yard/surfaces.py SCANS OUT
Worn boards from Poly Haven's CC0 scan `wood_planks_dirt` (diff, nor_gl and
rough as JPG in SCANS), and a tile of loose straw drawn here stalk by stalk."""
import sys,numpy as np,cv2
src,out=sys.argv[1:3];S=2048
d=cv2.imread(src+'/wpd_diff.jpg');n=cv2.imread(src+'/wpd_nor_gl.jpg');r=cv2.imread(src+'/wpd_rough.jpg',0)
cv2.imwrite(out+'/boards.webp',d,[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(out+'/boards-n.webp',np.dstack([r,n[...,1],n[...,2]]),[cv2.IMWRITE_WEBP_QUALITY,86])
# Straw: 1.2 metres to the tile, drawn from the bottom up with its own shadow.
N=1024;rng=np.random.default_rng(4);col=np.zeros((N,N,3),np.float32);col[:]=(.05,.09,.13);h=np.zeros((N,N),np.float32);ppm=N/1.2
for i in range(5200):
    q=i/5200;L=rng.uniform(.05,.26)*ppm;a=rng.uniform(0,np.pi);w=rng.uniform(.0020,.0046)*ppm;c=rng.uniform(0,N,2);b=rng.normal(0,.12);t=np.linspace(-.5,.5,7);x=c[0]+L*t*np.cos(a)-b*L*t*t*np.sin(a);y=c[1]+L*t*np.sin(a)+b*L*t*t*np.cos(a)
    gold=np.array([.20,.47,.66])*rng.uniform(.55,1.25)+rng.normal(0,.02,3);old=np.array([.16,.27,.36])*rng.uniform(.6,1.1);tone=(gold if rng.random()<.72 else old)*(.35+.65*q)
    for ox in (-N,0,N):
        for oy in (-N,0,N):
            P=np.stack([x+ox,y+oy],1)
            if P[:,0].max()<-9 or P[:,0].min()>N+9 or P[:,1].max()<-9 or P[:,1].min()>N+9:continue
            I=np.round(P*16).astype(np.int32).reshape(-1,1,2);sh=I+np.array([[[28,36]]])
            cv2.polylines(col,[sh],False,tuple(float(v)*.32 for v in tone),max(1,int(w*1.15)),cv2.LINE_AA,4);cv2.polylines(col,[I],False,tuple(float(v)*.72 for v in tone),max(1,int(round(w))),cv2.LINE_AA,4);cv2.polylines(col,[I-np.array([[[6,6]]])],False,tuple(float(v) for v in tone),max(1,int(w*.55)),cv2.LINE_AA,4);cv2.polylines(h,[I],False,float(.2+.8*q),max(1,int(round(w))),cv2.LINE_AA,4)
g=cv2.GaussianBlur(h,(0,0),.9);gx=np.roll(g,-1,1)-np.roll(g,1,1);gy=np.roll(g,-1,0)-np.roll(g,1,0);nx,ny=-gx*3.2,gy*3.2;l=np.sqrt(nx*nx+ny*ny+1);cav=np.clip(1+(g-cv2.GaussianBlur(g,(0,0),9))*1.5,.3,1.1)
srgb=lambda v:np.clip(np.where(v<.0031308,v*12.92,1.055*np.maximum(v,1e-6)**(1/2.4)-.055),0,1)
cv2.imwrite(out+'/straw.webp',(srgb(col*cav[...,None]**.6)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(out+'/straw-n.webp',np.dstack([np.clip(cav/1.1,0,1)*255,(ny/l*.5+.5)*255,(nx/l*.5+.5)*255]).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,84])
