import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from where import WORK,SOURCES
import cv2,numpy as np
for n,o,g in (('worn_rock_natural_01','worn',1.),('rubble','rubble',1.)):
    a=cv2.imread(SOURCES+f'tex/{n}-Diffuse.jpg')[...,::-1].astype('f4')/255;ao=cv2.imread(SOURCES+f'tex/{n}-AO.jpg',0).astype('f4')/255;nn=cv2.imread(SOURCES+f'tex/{n}-nor_gl.jpg')[...,::-1]
    L=(a**2.2)@np.array([.3,.6,.1],'f4')*(.5+.5*ao);L=L/cv2.GaussianBlur(np.tile(L,(3,3)),(0,0),200)[1024:2048,1024:2048];L=np.clip(L*.42,0,1)**(1/2.2)
    cv2.imwrite(WORK+f'{o}.png',np.dstack([nn[...,1],nn[...,0],np.uint8(L*255)]));print(o,L.mean())
