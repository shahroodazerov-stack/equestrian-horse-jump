import sys,time,importlib
from land import preview,save
name=sys.argv[1];look='--look' in sys.argv;m=importlib.import_module(name.split('-')[0]);t=time.time()
views=m.main(name,2 if look else 1);print(round(time.time()-t,1),'s')
preview(name,views,m.SUNS,getattr(m,'HAZE',(.52,.62,.74)),getattr(m,'AIR',4.5),power=getattr(m,'POWER',(1.45,.42)))
if '--both' in sys.argv:preview(name+'-evening',views,m.SUNS,(.60,.52,.46),getattr(m,'AIR',4.5),which=1)
if not look:save(name,views,m.SUNS,m.MESH,getattr(m,'press',lambda d:d))
