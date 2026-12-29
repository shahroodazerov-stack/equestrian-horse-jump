"""More of a town on a slope: the houses behind the square of the survey that one sees from the ring over the roofs before them.

    python3 upslope.py monaco FAR.osm TERRAIN public/places/monaco.json

survey.py keeps of the far town only what stands higher than all before it, villas left out. Under the slope of Port Hercule that left dark wood
where every photograph is full of houses. Footprints and heights are data of OpenStreetMap (ODbL), the lie of the land is the same as for the
ground of the place; a house without a height gets one from the size of its plan. Adds rows to `far`; what is there already stays.
"""
import sys,math,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from sites import SITES
import survey as S
from shapely.geometry import Polygon,Point
name,osm,tiles,P=sys.argv[1:5];lat,lon,b=SITES[name]['at']
up=S.land(tiles,lat,lon,b,16,1750*1.5);foot=float(up(np.array([0.]),np.array([20.]))[0])
d=json.load(open(P));have=[(np.mean(q['p'][::2]),np.mean(q['p'][1::2])) for q in d['far']+d['buildings']];H=np.array(have)
A=S.load(osm,lat,lon,b)[2];out=[]
for p,t in A:
    if not (t.get('building') or t.get('building:part')):continue
    for q in ([p] if p.geom_type=='Polygon' else list(getattr(p,'geoms',[]))):
        if q.geom_type!='Polygon' or q.area<80:continue
        c=q.centroid;D=math.hypot(c.x,c.y)
        if max(abs(c.x),abs(c.y))<S.HALF-15 or D>1650:continue
        if np.hypot(H[:,0]-c.x,H[:,1]-c.y).min()<6:continue
        h=S.number(t.get('height')) or (S.number(t.get('building:levels')) or 0)*3.4;u=(c.x*7.31+c.y*3.17)%1
        if not h:h=(5.5+3.5*u) if q.area<300 else 8+8*u if q.area<700 else 11+12*u
        y=float(up(np.array([c.x]),np.array([c.y]))[0])-foot
        if y>SITES[name].get('crest',1e4):continue      # up there it would stand above the ridge in the painted horizon, as in survey.py
        r=list(q.simplify(2.2).exterior.coords)[:-1]
        if len(r)<3:continue
        if Polygon(r).exterior.is_ccw:r=r[::-1]
        out.append(dict(k=1 if h>9 else 0,h=round(h+6,1),b=0,y=round(y-6,1),r=0,c='',rc='',m='',n='',p=[round(v,1) for e in r for v in e]))
# seen from the ring: what stands before hides what is lower. Eyes at 2.5 and 9 m, from five places.
def seen(all_,ext):
    vis=set()
    for ex,ez,ey in ((0,0,2.5),(-6,-9,2.3),(-20,40,9),(20,30,9),(0,-60,3)):
        rows=[]
        for i,q in enumerate(all_):
            p=np.array(q['p']).reshape(-1,2)-[ex,ez];a=np.degrees(np.unwrap(np.arctan2(p[:,0],-p[:,1])))*6;D=np.hypot(*p.mean(0));rows.append((D,i,a.min(),a.max(),math.atan2(q['h']+q['y']-ey,D),math.atan2(q['y']+6-ey,D)))
        rows.sort();top=np.full(2160,-1.)
        for D,i,a0,a1,e,f in rows:
            j=np.arange(int(a0),int(a1)+1)%2160
            if (e>top[j]+.0022).mean()>.25:vis.add(i)
            top[j]=np.maximum(top[j],e)
    return vis
all_=d['buildings']+d['far']+out;n0=len(d['buildings'])+len(d['far']);v=seen(all_,None);new=[all_[i] for i in sorted(v) if i>=n0]
print('houses added',len(new))
d['far']+=new;json.dump(d,open(P,'w'),separators=(',',':'),ensure_ascii=False)
