import sys,math;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../terrain')
from where import WORK,SOURCES
from frame import *
from panorama import mosaic
LA,LO=26.667+395.9/110790,37.99759-1.5/99600
print(LA,LO)
for z,reach in ((14,3000),(13,6000)):
    H,(c,r,k,g)=mosaic(SOURCES+'tiles','dem',z,LA,LO,reach)
    X,Y=grid(-620,460,-760,900,12);E,N=en(X,Y);Z=map_coordinates(H,[r-N*k,c+E*k],order=1)
    z0=map_coordinates(H,[[r],[c]],order=1)[0];Z-=z0;print(z,z0,Z.min(),Z.max())
    np.save(WORK+f'dem{z}.npy',Z)
    im=Image.fromarray(np.uint8(np.clip((Z+20)/170*255,0,255)).T[::-1]).resize((721,1108));im.save(WORK+f'dem{z}.png')
def at(x,y,Z=np.load(WORK+'dem14.npy')):return Z[int(round((x+620)/12)),int(round((y+760)/12))]
for n,x,y in (('ring',0,0),('T1',-215,-15),('A2',-252,-60),('Amid',-350,-200),('S1',-174,94),('Bnw',-335,370),('Bmid',-450,300),('finger',90,-360),('C',-80,-560),('D',290,-390),('W',-300,700),('gapAB',-330,130),('gate',0,-60),('west',0,60),('N',200,0),('dune',-450,100),('farw',0,600)):print(n,round(at(x,y),1))
