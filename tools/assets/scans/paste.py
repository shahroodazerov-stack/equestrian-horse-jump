"""Lays the pictures of scanned plants (shoot.mjs) on the leaf sheet.

  python3 -I tools/assets/scans/paste.py PICTURES [CELL ...]

The sheet keeps its cells, their order and the circles of the heads (web/arena/planters-leaves.ts), so
whatever is built from it takes the new pictures without a change. Petals go on grey, as bright in the
mean as those they replace: the shader dyes them. Leaves keep their own hue, brought to a measured mean."""
import sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy import ndimage as nd
root=Path(__file__).resolve().parents[3]
names='box olive geranium rose trail lavender fir pine fern bamboo strap grass dune reed broad croton jungle oleander citrus boston pad holly rhodo grape moss ivy vine cypress feather plume frond geraniums hydrangeas roses daisies cornflowers bracts oleanders lavenders foxgloves agapanthus marigolds dahlias hibiscus paws heliconia lotus thrift edelweiss gentians lantana rhodos parsley lilacs poppies floretA floretB floretC bigleaf oldleaf hosta petunias cyclamen heather'.split()
twigs='oliveT oliveS limeT limeS birchT birchS bayT roseT firT firS pineT padT cypressT bambooT boxT boxS'.split()
# Heads: picture, middle and reach in the cell, a turn in degrees. Later ones lie on top.
heads={
 'hydrangeas':[('hyd.top',.30,.335,.232,0),('hyd.blue',.735,.385,.232,40),('hyd.side',.43,.765,.225,-15)],
 'roses':[('rose.half3',.165,.74,.165,10),('rose.open',.25,.27,.225,0),('rose.open2',.70,.27,.225,-25),('rose.half2',.82,.66,.175,20),('rose.open',.44,.58,.225,140)],
 'geraniums':[('geranium.top',.156,.66,.11,70),('geranium.side',.84,.67,.11,-60),('geranium.top',.29,.295,.20,0),('geranium.side',.71,.285,.205,0),('geranium.top',.475,.665,.205,200)],
 'marigolds':[('mum.pink2',.22,.215,.195,90),('mum.pink3',.635,.19,.19,20),('mum.pink',.81,.535,.18,60),('mum.pink3',.17,.68,.165,200),('mum.pink2',.615,.82,.18,-40),('mum.pink',.485,.515,.20,0)],
 'dahlias':[('mum.yellow',.29,.33,.275,0),('mum.white',.755,.41,.232,30),('mum.white2',.44,.77,.225,0)],
 # A head of a rhododendron is a dozen flowers close together: three pictures of three each, one over the other.
 'rhodos':[(p,x+r*.36*np.cos(t),y+r*.36*np.sin(t),r*.80,a) for x,y,r,o in ((.26,.29,.25,0),(.72,.36,.24,1),(.45,.74,.225,2)) for p,t,a in (('azalea.violet',o+.4,90*o),('azalea.top',o+2.5,120+70*o),('azalea.side',o+4.6,40*o),('azalea.top',o+5.2,250+40*o))],
 'hibiscus':[('hibiscus.front',.27,.32,.26,0),('hibiscus.top',.73,.42,.23,40),('hibiscus.front',.37,.78,.21,150)],
 'floretA':[('hyd.side',.5,.5,.50,0)],'floretB':[('hyd.blue2',.5,.5,.50,0)],'floretC':[('hyd.front',.5,.5,.50,0)],
}
# Leaves and twigs: picture, the mean colour of a leaf in the shade of nothing, how the picture lies.
leaves={
 'geranium':('leaf.geranium',0x5b7d39,'round'),'rose':('leaf.rose0',0x3f5f30,'round'),'bigleaf':('leaf.hyd',0x4d7030,'single'),'daisies':('mum.spray',None,'foot'),
 'fern':('fern.frond',0x4f7236,'fill'),'rhodo':('leaf.azalea',0x44602f,'round'),'ivy':('ivy.top',0x3c5a30,'round'),
}
# Sprigs that spring from one foot: picture, how far it leans in degrees, its length, where its foot stands.
fans={
 'olive':(0x7f8a63,[('olive.one',-44,.70,-.02,.03),('olive.other',40,.74,.02,.02),('olive.other',-19,.90,-.01,0),('olive.one',20,.92,.01,0),('olive.one',-1,1,0,0)]),
 'oliveT':(0x7f8a63,[('olive.one',-55,.52,-.03,.12),('olive.other',52,.55,.03,.15),('olive.other',-36,.70,-.02,.04),('olive.one',34,.70,.02,.05),('olive.one',-19,.86,0,.02),('olive.other',15,.88,0,0),('olive.other',-3,1,0,0)]),
 'oliveS':(0x7f8a63,[('olive.other',-17,.78,0,.02),('olive.one',15,.82,0,.04),('olive.one',-1,1,0,0)]),
 'cypress':(0x35492b,[('cypress.back',-34,.62,-.06,.02),('cypress.spray',33,.64,.06,0),('cypress.spray',-14,.86,-.03,0),('cypress.back',13,.90,.03,0)]),
 'cypressT':(0x35492b,[('cypress.spray',-30,.60,-.16,.04),('cypress.back',28,.62,.17,.02),('cypress.back',-12,.86,-.07,0),('cypress.spray',12,.88,.08,0),('cypress.back',0,1,0,0)]),
}
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,0)**(1/2.4)-.055)
def place(name):
 if name in names:i=names.index(name);return i%8*256,i//8*256,256
 i=twigs.index(name);return i%4*512,2048+i//4*512,512
def load(folder,name,small=.04):
 a=np.asarray(Image.open(folder/f'{name}.png').convert('RGBA')).astype(np.float32)/255
 # Crumbs of the scan go; what hangs together stays.
 m=a[...,3]>.5;l,n=nd.label(nd.binary_dilation(m,iterations=2));
 if n>1:
  s=nd.sum(m,l,range(1,n+1));keep=np.isin(l,1+np.flatnonzero(s>=small*s.max()));a[...,3]*=keep
 return a
def fill(a):
 # Pinholes between petals take the shade that lies round them.
 m=a[...,3]>.5;hole=nd.binary_fill_holes(nd.binary_closing(m,iterations=2))&~m;l,n=nd.label(hole)
 if n:
  s=nd.sum(hole,l,range(1,n+1));small=np.isin(l,1+np.flatnonzero(s<.012*m.sum()));i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True)
  for c in range(3):a[...,c][small]=(a[...,c][i[0],i[1]]*.62)[small]
  a[...,3][small]=1
 return a
def grey(a,mean,soft=1,eyes=True):
 rgb,m=a[...,:3],a[...,3]>.5;hi,lo=rgb.max(2),rgb.min(2);sat=(hi-lo)/np.maximum(hi,.02);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
 leaf=(g>r*1.04)&(g>b*1.12)&(sat>.25);eye=(b<.55*np.minimum(r,g))&(np.abs(r-g)<.35*hi)&(sat>.45)&~leaf&eyes
 # The channel the dye swallows shows the veins and the folds, the brightest one the light.
 petal=m&~leaf&~eye
 if petal.sum()<80:petal=m
 mid=np.median(rgb[petal],0);weak=int(np.argmin(mid));w=rgb[...,weak];t=.55*hi/np.percentile(hi[petal],92)+.45*w/max(.05,np.percentile(w[petal],92));t=np.clip(t,0,1.08)
 v=lin(np.clip(t*.93,0,1))**soft;k=mean/v[petal].mean();v=v*k;v=np.where(v>.8,.8+.2*np.tanh((v-.8)/.2),v);v=srgb(v)
 out=np.stack([v,v*.985,v*.965],2);keep=nd.gaussian_filter((leaf|eye).astype(np.float32),1)[...,None]
 # A yellow eye stays yellow; the big one of a yellow flower is petals too.
 a[...,:3]=np.clip(out*(1-keep)+rgb*np.where(leaf[...,None],1.25,1)*keep,0,1);return a
def tone(a,hue,lift):
 # The shader lifts leaves by 1.3 and twigs by 1.45.
 rgb,m=lin(a[...,:3]),a[...,3]>.5;want=lin(np.array([hue>>16,hue>>8&255,hue&255])/255.)/lift;lum=rgb@[.21,.72,.07];have=lum[m].mean();green=want@[.21,.72,.07]
 # Half of its own hue is kept: old leaves, stalks and young tips differ.
 own=rgb*(green/have);ratio=want/own[m].mean(0);a[...,:3]=np.clip(srgb(own*(1+(ratio-1)*.8)),0,1);return a
def crop(a):
 y,x=np.nonzero(a[...,3]>.5);return x.min(),y.min(),x.max()+1,y.max()+1
def image(a):return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA')
def small(im,size):
 # Through premultiplied colour, so that no dark rim comes in.
 a=np.asarray(im).astype(np.float32)/255;p=a.copy();p[...,:3]*=p[...,3:];o=np.stack([np.asarray(Image.fromarray(p[...,c]).resize(size,Image.LANCZOS)) for c in range(4)],2);o=np.clip(o,0,1);o[...,:3]/=np.maximum(o[...,3:],1e-3);return np.clip(o,0,1)
def over(cell,a,x,y):
 h,w=a.shape[:2];H,W=cell.shape[:2];x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h);s=a[y0-y:y1-y,x0-x:x1-x];d=cell[y0:y1,x0:x1];k=s[...,3:];o=k+d[...,3:]*(1-k);d[...,:3]=(s[...,:3]*k+d[...,:3]*d[...,3:]*(1-k))/np.maximum(o,1e-3);d[...,3:]=o
def bleed(cell):
 # Under the clear parts lies the colour of the nearest leaf: smaller copies of the sheet stay clean.
 m=cell[...,3]>=.35;d,i=nd.distance_transform_edt(~m,return_indices=True);mean=cell[m][:,:3].mean(0);k=np.clip((d-6)/18,0,1)[...,None];cell[...,:3]=cell[...,:3][i[0],i[1]]*(1-k)+mean*k;return cell
def main():
 folder=Path(sys.argv[1]);only=sys.argv[2:];path=root/'public/arena/greens.webp';sheet=np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)/255
 for name,row in heads.items():
  if only and name not in only:continue
  X,Y,S=place(name);old=sheet[Y:Y+S,X:X+S];m=(old[...,3]>.6)&((old[...,:3].max(2)-old[...,:3].min(2))<.2*old[...,:3].max(2));mean=float(lin(old[...,:3].max(2))[m].mean());mean=min(.70,max(.42,mean))
  cell=np.zeros((S,S,4),np.float32)
  for pic,cx,cy,r,turn in row:
   a=grey(fill(load(folder,pic,.25)),mean,.55 if 'geranium' in pic else .8 if 'blue2' in pic else 2.1 if 'rose' in pic else 1,pic!='mum.yellow');x0,y0,x1,y1=crop(a);side=max(x1-x0,y1-y0);mx,my=(x0+x1)/2,(y0+y1)/2;R=(x1-x0+y1-y0)/4;h=int(side*.75)
   im=image(a).crop((int(mx-h),int(my-h),int(mx+h),int(my+h)));im=im.rotate(turn,Image.BICUBIC) if turn else im;px=max(4,round(2*h*r*S/R));over(cell,small(im,(px,px)),round(cx*S-px/2),round(cy*S-px/2))
  sheet[Y:Y+S,X:X+S]=bleed(cell);print(name,'mean %.2f'%mean)
 for name,(pic,hue,lie) in leaves.items():
  if only and name not in only:continue
  X,Y,S=place(name);a=load(folder,pic,.02);twig=name in twigs
  if lie=='single':
   # The large leaf hangs below the stalk: cut off there and stood on its foot.
   H,W=a.shape[:2];a=a[int(.415*H):,int(.30*W):int(.74*W)][::-1,::-1].copy();l,n=nd.label(a[...,3]>.5);s_=nd.sum(a[...,3]>.5,l,range(1,n+1));a[...,3]*=l==1+int(np.argmax(s_));lie='foot'
  # Yellow crumbs of the flowers over the leaves.
  if pic=='leaf.geranium':a[...,3]*=~((a[...,0]>.72*a[...,1])&(a[...,1]>.42)&(a[...,2]<.5*a[...,1]))
  a=tone(a,hue,1.45 if twig else 1.3) if hue is not None else grey(a,.62)
  nor=np.asarray(Image.open(folder/f'{pic}-n.png').convert('RGB')).astype(np.float32)/255 if twig else None
  H,W=a.shape[:2]
  if lie=='round':
   # A tuft has no straight side: the wall of leaves ends in a ragged round.
   yy,xx=np.mgrid[0:H,0:W];x0,y0,x1,y1=crop(a);cx,cy=(x0+x1)/2,(y0+y1)/2;R=min(x1-x0,y1-y0)/2;n=nd.gaussian_filter(np.random.default_rng(5).normal(size=(H,W)).astype(np.float32),W/46);n/=n.std();d=np.hypot(xx-cx,yy-cy)/R+.075*n;a[...,3]*=d<.97;box=(int(cx-R),int(cy-R),int(cx+R),int(cy+R))
  else:
   x0,y0,x1,y1=crop(a);w,h=x1-x0,y1-y0;s=max(w,h);cx=(x0+x1)//2
   box=(cx-s//2,y1-s,cx-s//2+s,y1) if lie=='foot' else (cx-s//2,y0,cx-s//2+s,y0+s)
  if lie=='fill':
   # One frond, spread to the width of the cell: a card gives it its true width again.
   b_=image(a).crop((x0,y0,x1,y1));cell=np.zeros((S,S,4),np.float32);over(cell,small(b_,(S-10,S-3)),5,3);sheet[Y:Y+S,X:X+S]=bleed(cell);print(name);continue
  p=3 if lie=='round' else 2;px=S-2*p;cell=np.zeros((S,S,4),np.float32);over(cell,small(image(a).crop(box),(px,px)),p,S-px if lie=='foot' else 0 if lie=='top' else p);sheet[Y:Y+S,X:X+S]=bleed(cell)
  if twig:
   h=S//2;n4=np.concatenate([nor,a[...,3:]],2);q=np.zeros((h,h,4),np.float32);pp=p//2;s_=h-2*pp;over(q,small(image(n4).crop(box),(s_,s_)),pp,h-s_ if lie=='foot' else pp);q=bleed(q);x,y=X//2,4096+(Y-2048)//2;sheet[y:y+h,x:x+h,:3]=q[...,:3];sheet[y:y+h,x:x+h,3]=1
  print(name)
 for name,(hue,row) in fans.items():
  if only and name not in only:continue
  # On a wider cloth first: then the whole fan is brought into the cell with its foot in the middle of the lower edge.
  X,Y,S=place(name);twig=name in twigs;C=2*S;big=np.zeros((C,2*C,4),np.float32);turned=np.zeros((C,2*C,4),np.float32)
  for pic,lean,long,fx,fy in row:
   a=tone(load(folder,pic,.02),hue,1.45 if twig else 1.3);x0,y0,x1,y1=crop(a);h=y1-y0;foot=np.nonzero(a[y1-max(3,h//60):y1,:,3]>.5)[1].mean();yy,xx=np.nonzero(a[...,3]>.5);own=np.degrees(np.arctan2(xx.mean()-foot,y1-yy.mean()));turn=own-lean
   R=int(1.2*h);box=(int(foot-R),y1-R,int(foot+R),y1+R);px=round(2*R/h*long*S*1.3)
   def lay(into,b):
    im=image(b).crop(box).rotate(turn,Image.BICUBIC);over(into,small(im,(px,px)),round(C+fx*S*1.3-px/2),round(C-3-fy*S*1.3-px/2))
   shade=a.copy();shade[...,:3]*=1-.14*abs(lean)/60;lay(big,shade)
   if twig:
    n=np.asarray(Image.open(folder/f'{pic}-n.png').convert('RGB')).astype(np.float32)/255;nx,ny=n[...,0]*2-1,n[...,1]*2-1;t=np.radians(turn);b=np.stack([(nx*np.cos(t)-ny*np.sin(t))*.5+.5,(nx*np.sin(t)+ny*np.cos(t))*.5+.5,n[...,2],a[...,3]],2);lay(turned,b)
  x0,y0,x1,y1=crop(big);s=max(y1-y0,2*max(C-x0,x1-C));box=(C-s//2,y1-s,C-s//2+s,y1);cell=np.zeros((S,S,4),np.float32);over(cell,small(image(big).crop(box),(S-4,S-4)),2,4)
  sheet[Y:Y+S,X:X+S]=bleed(cell);q=np.zeros((S,S,4),np.float32);over(q,small(image(turned).crop(box),(S-4,S-4)),2,4)
  if twig:h=S//2;q=bleed(small(image(q),(h,h)));x,y=X//2,4096+(Y-2048)//2;sheet[y:y+h,x:x+h,:3]=q[...,:3];sheet[y:y+h,x:x+h,3]=1
  print(name)
 image(sheet).save(path,quality=92,method=5,exact=True)
if __name__=='__main__':main()
