"""The land across the harbour of New York for web/arena/newyork-shore.ts: the edge of the water, the slopes behind it, the houses one can
see and the container pier.

    python3 shore.py OSM.json TILES OUT.json

OSM.json is an answer of the Overpass API for 40.600,-74.150 to 40.715,-74.030 with every way that has building and height or
man_made=storage_tank (out geom tags). TILES holds the tiles 12/1203..1205/1539..1542 of the open elevation tiles (terrarium) as x_y.png.
Houses and ground are data of OpenStreetMap (ODbL) and of the elevation tiles. The berth, the ten and more cranes and the rows of boxes were
measured on a picture from above and are written down here as numbers. No picture is read."""
import sys,json,math
import numpy as np
from PIL import Image
OSM,TILES,OUT=sys.argv[1:4]
z=12;n=2**z
T={}
for x in range(1203,1206):
  for y in range(1539,1543):
    a=np.asarray(Image.open(f'{TILES}/{x}_{y}.png').convert('RGB')).astype(float);T[x,y]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def ele(la,lo):
  X=(lo+180)/360*n;Y=(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
  t=T.get((int(X),int(Y)))
  if t is None:return -99
  return t[min(255,int((Y%1)*256)),min(255,int((X%1)*256))]
K=math.cos(math.radians(40.6878));th=-52.4*math.pi/180;cs,sn=math.cos(th),math.sin(th)
def P(la,lo):
  E=(lo+74.0221)*111320*K;N=(la-40.6878)*111132;x,zz=E,-N;return x*cs-zz*sn,x*sn+zz*cs
def L(x,zz):
  a=x*cs+zz*sn;b=-x*sn+zz*cs;return 40.6878-b/111132,-74.0221+a/(111320*K)
drop=lambda d:d*d/(2*6371000*7/6)
C=(0,30)  # the middle everything is seen from
bands=((2050,3500),(3500,5500),(5500,8500),(8500,15000))
A0,A1,ST=140,288,.5
def at(az,d):a=math.radians(az);return d*math.sin(a),-d*math.cos(a)+30
cols=[]
for i in range(int((A1-A0)/ST)+1):
  az=A0+i*ST;row=[]
  for a,b in bands:
    first=None;best=None;land=0
    for d in range(a,b,40):
      e=max(ele(*L(*at(az+o,d))) for o in (0,));
      if e<.9:continue
      land+=1
      if first is None:first=d
      w=(e+9-2-drop(d))/d
      if best is None or w>best[0]:best=(w,d,e)
    row+= [round(first/10),round(best[1]/10),round((best[2]-drop(best[1]))*2)] if first and land>2 else [0,0,0]
  cols.append(row)
# houses
D=json.load(open(OSM))['elements'];B=[]
def num(s):
  try:return float(str(s).split()[0].replace("'",""))
  except:return 0
for e in D:
  t=e.get('tags',{})
  if e['type']!='way':continue
  if 'building' in t:h=num(t.get('height'))
  elif t.get('man_made')=='storage_tank':h=num(t.get('height')) or 13
  else:continue
  if h<4:continue
  p=np.array([P(q['lat'],q['lon']) for q in e['geometry']][:-1]);
  if len(p)<3:continue
  c=p.mean(0);v=np.array([c[0]-C[0],c[1]-C[1]]);d=np.hypot(*v);az=math.degrees(math.atan2(v[0],-v[1]))%360
  if not(A0<az<A1) or d<2050:continue
  # box along its longest side
  best=None
  for a,b in zip(p,np.roll(p,-1,0)):
    q=b-a;l=np.hypot(*q)
    if l<1:continue
    u=q/l;w=np.array([-u[1],u[0]]);s=(p@u);r=(p@w);ar=np.ptp(s)*np.ptp(r)
    if best is None or ar<best[0]:best=(ar,u,(s.min()+s.max())/2*u+(r.min()+r.max())/2*w,np.ptp(s),np.ptp(r))
  if not best:continue
  _,u,m,w,dd=best;g=ele(*L(*c));tank=t.get('man_made')=='storage_tank'
  B.append(dict(x=m[0],z=m[1],w=w,d=dd,yaw=math.atan2(u[1],u[0]),h=h,g=max(1,g)-drop(d),r=d,az=az,tank=tank,top=(max(1,g)+h-2-drop(d))/d,name=t.get('name')))
print('houses',len(B))
# what stands in front hides what is behind: bins of a fiftieth of a degree
N=int((A1-A0)*50);sky=np.zeros(N)-1
kept=[]
for b in sorted(B,key=lambda b:b['r']):
  half=math.degrees((abs(b['w']*math.cos(b['yaw']-math.radians(b['az'])))+abs(b['d']*math.sin(b['yaw']-math.radians(b['az']))))/2/b['r'])
  i0=int((b['az']-half-A0)*50);i1=int((b['az']+half-A0)*50)+1;i0=max(0,i0);i1=min(N,i1)
  if i1<=i0:continue
  # the canopy between here and there
  seen=(b['top']-sky[i0:i1]).clip(0).sum()*57.3/50
  can=(b['g']+8-2)/b['r'];over=(b['top']-can)*57.3
  sky[i0:i1]=np.maximum(sky[i0:i1],b['top'])
  b['seen']=seen;b['over']=over
  if over>.02 and seen>.0008:kept.append(b)
kept.sort(key=lambda b:-b['seen']);print('seen',len(kept),[round(b['seen'],4) for b in kept[::100]])
kept=kept[:900]
rows=[[round(b['x']),round(b['z']),round(b['w']),round(b['d']),round(math.degrees(b['yaw'])),round(b['h']*2),round(b['g']*2),1 if b['tank'] else 0] for b in kept]
json.dump(dict(step=ST,first=A0,land=cols,houses=rows),open(OUT,'w'),separators=(',',':'))
# the container pier, read off the picture from above
K=math.cos(math.radians(40.6878));E0,N0=(-74.0740+74.0221)*111320*K,(40.6680-40.6878)*111132
def Q(px,py):
  E=E0+(px-717.5)*1.8118;N=N0-(py-717.5)*1.8118;return P(40.6878+N/111132,-74.0221+E/(111320*K))
a,b=Q(235,385),Q(772,685);yaw=math.atan2(b[1]-a[1],b[0]-a[0])
cr=[[*map(round,Q(*q)),up] for q,up in (((228,378),1),((245,388),1),((300,425),1),((358,452),0),((372,460),1),((398,475),1),((420,492),0),((437,502),1),((548,560),1),((566,572),1),((645,612),0),((710,652),1),((772,685),1))]
st=[]
for i in range(11):
  u=i/10;x0,y0=560+u*235,512+u*122;x1,y1=670+u*215,478+u*122
  p,q=Q(x0,y0),Q(x1,y1);st.append([round((p[0]+q[0])/2),round((p[1]+q[1])/2),round(math.hypot(q[0]-p[0],q[1]-p[1])),24,round(math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])))])
for q in ((330,330,150,30),(350,370,190,26),(470,440,170,26),(1000,690,120,60),(905,690,90,34),(265,205,40,30),(540,430,60,40)):
  p=Q(q[0],q[1]);st.append([round(p[0]),round(p[1]),round(q[2]*1.8118*.9),q[3],round(math.degrees(yaw))])
o=json.load(open(OUT));o['pier']=round(math.degrees(yaw),1);o['cranes']=cr;o['stacks']=st
json.dump(o,open(OUT,'w'),separators=(',',':'))
